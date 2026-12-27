-- 227: pindai Resi Induk tidak lagi otomatis menandai SEMUA koli (sortir PIC, bongkar, terima gudang). Jumlahnya harus dihitung.
CREATE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $p$
DECLARE d text; o regprocedure;
BEGIN
  SELECT p.oid::regprocedure INTO o FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = n;
  d := pg_get_functiondef(o);
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', n, a; END IF;
  EXECUTE replace(d, a, b);
END $p$;

-- Sortir PIC: resi berisi banyak koli yang belum lengkap mengembalikan permintaan hitung, tidak menandai apa pun.
SELECT pg_temp._ganti('pic_sortir_scan', $a$IF sid IS NOT NULL THEN
    UPDATE$a$, $b$IF sid IS NOT NULL THEN
    SELECT count(*), count(mi.sort_scanned_at) INTO total, scanned FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id WHERE mi.manifest_id = p_id AND i.shipment_id = sid;
    IF total > 1 AND scanned < total THEN RETURN jsonb_build_object('perluHitung', true, 'resi', c, 'koli', total, 'sudah', scanned); END IF;
    UPDATE$b$);

-- Bongkar: pindai resi banyak koli ditolak; jumlahnya diisi lewat manifest_unload_resi.
SELECT pg_temp._ganti('manifest_scan_unload', $a$IF sid IS NOT NULL THEN
    UPDATE$a$, $b$IF sid IS NOT NULL THEN
    SELECT count(*), count(mi.unload_scanned_at) INTO total, scanned FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id WHERE mi.manifest_id = p_id AND i.shipment_id = sid;
    IF total > 1 AND scanned < total THEN RAISE EXCEPTION 'Resi % berisi % koli. Isi jumlah koli yang turun.', c, total; END IF;
    UPDATE$b$);

-- PIC Depo juga membongkar di kota tujuan, jadi boleh menghitung koli (sebelumnya ditolak).
SELECT pg_temp._ganti('manifest_unload_resi', $a$ARRAY['HUB_MANAGER','WAREHOUSE','MITRA_POS']$a$, $b$ARRAY['HUB_MANAGER','WAREHOUSE','MITRA_POS','DEPO']$b$);

SELECT pg_temp._ganti('manifest_gudang_scan', $a$IF sid IS NOT NULL THEN
    UPDATE$a$, $b$IF sid IS NOT NULL THEN
    SELECT count(*), count(mi.gudang_scanned_at) INTO total, scanned FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id WHERE mi.manifest_id = p_id AND i.shipment_id = sid AND mi.unload_scanned_at IS NOT NULL;
    IF total > 1 AND scanned < total THEN RAISE EXCEPTION 'Resi % berisi % koli. Isi jumlah koli yang diterima gudang.', c, total; END IF;
    UPDATE$b$);

-- Sortir PIC: tetapkan berapa koli resi ini yang sudah dihitung (aman diulang).
CREATE FUNCTION public.pic_sortir_hitung(p_id uuid, p_resi text, p_qty int) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; c text := upper(regexp_replace(trim(coalesce(p_resi, '')), '[\s_./\\]+', '-', 'g')); sid uuid; koli int; total int; scanned int;
BEGIN
  PERFORM public.require_role(ARRAY['DEPO']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.pic_user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Manifest ini tidak diserahkan kepada Anda.'; END IF;
  IF m.status <> 'SEALED' OR m.pic_diterima_at IS NULL THEN RAISE EXCEPTION 'Terima manifest dari Driver dulu, dan sortir hanya sebelum berlayar.'; END IF;
  SELECT s.id INTO sid FROM public.shipments s WHERE s.resi_no = c AND s.manifest_id = p_id;
  IF sid IS NULL THEN RAISE EXCEPTION 'Resi % tidak ada di manifest ini.', c; END IF;
  SELECT count(*) INTO koli FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id WHERE mi.manifest_id = p_id AND i.shipment_id = sid;
  IF p_qty IS NULL OR p_qty < 0 OR p_qty > koli THEN RAISE EXCEPTION 'Jumlah koli harus antara 0 dan %.', koli; END IF;
  UPDATE public.manifest_items mi SET sort_scanned_at = CASE WHEN x.rn <= p_qty THEN coalesce(mi.sort_scanned_at, now()) ELSE NULL END
  FROM (SELECT mi2.shipment_item_id, row_number() OVER (ORDER BY (mi2.sort_scanned_at IS NULL), i2.barcode) rn FROM public.manifest_items mi2 JOIN public.shipment_items i2 ON i2.id = mi2.shipment_item_id WHERE mi2.manifest_id = p_id AND i2.shipment_id = sid) x
  WHERE mi.manifest_id = p_id AND mi.shipment_item_id = x.shipment_item_id;
  PERFORM public.log_audit('pic_sortir_hitung', 'manifests', p_id, NULL, jsonb_build_object('resi', c, 'jumlah', p_qty, 'dari', koli));
  SELECT count(*), count(sort_scanned_at) INTO total, scanned FROM public.manifest_items WHERE manifest_id = p_id;
  RETURN jsonb_build_object('resi', c, 'jumlah', p_qty, 'koli', koli, 'disortir', scanned, 'total', total);
END $$;

-- Terima gudang: tetapkan berapa koli resi ini yang masuk gudang (hanya dari yang sudah dibongkar).
CREATE FUNCTION public.manifest_gudang_hitung(p_id uuid, p_resi text, p_qty int) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; c text := upper(regexp_replace(trim(coalesce(p_resi, '')), '[\s_./\\]+', '-', 'g')); sid uuid; koli int; total int; scanned int;
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER','WAREHOUSE','MITRA_POS']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.dest_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Manifest tidak ditemukan atau bukan untuk gudang Anda.'; END IF;
  IF m.status <> 'UNLOADED' OR NOT m.perlu_gudang OR m.gudang_terima_at IS NOT NULL THEN RAISE EXCEPTION 'Manifest ini tidak sedang menunggu pemindaian gudang.'; END IF;
  SELECT s.id INTO sid FROM public.shipments s WHERE s.resi_no = c AND s.manifest_id = p_id;
  IF sid IS NULL THEN RAISE EXCEPTION 'Resi % tidak ada di manifest ini.', c; END IF;
  SELECT count(*) INTO koli FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id WHERE mi.manifest_id = p_id AND i.shipment_id = sid AND mi.unload_scanned_at IS NOT NULL;
  IF p_qty IS NULL OR p_qty < 0 OR p_qty > koli THEN RAISE EXCEPTION 'Jumlah koli harus antara 0 dan %.', koli; END IF;
  UPDATE public.manifest_items mi SET gudang_scanned_at = CASE WHEN x.rn <= p_qty THEN coalesce(mi.gudang_scanned_at, now()) ELSE NULL END
  FROM (SELECT mi2.shipment_item_id, row_number() OVER (ORDER BY (mi2.gudang_scanned_at IS NULL), i2.barcode) rn FROM public.manifest_items mi2 JOIN public.shipment_items i2 ON i2.id = mi2.shipment_item_id WHERE mi2.manifest_id = p_id AND i2.shipment_id = sid AND mi2.unload_scanned_at IS NOT NULL) x
  WHERE mi.manifest_id = p_id AND mi.shipment_item_id = x.shipment_item_id;
  PERFORM public.log_audit('manifest_gudang_hitung', 'manifests', p_id, NULL, jsonb_build_object('resi', c, 'jumlah', p_qty, 'dari', koli));
  SELECT count(*) FILTER (WHERE unload_scanned_at IS NOT NULL), count(gudang_scanned_at) INTO total, scanned FROM public.manifest_items WHERE manifest_id = p_id;
  RETURN jsonb_build_object('resi', c, 'jumlah', p_qty, 'koli', koli, 'scanned', scanned, 'expected', total);
END $$;

REVOKE ALL ON FUNCTION public.pic_sortir_hitung(uuid, text, int), public.manifest_gudang_hitung(uuid, text, int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.pic_sortir_hitung(uuid, text, int), public.manifest_gudang_hitung(uuid, text, int) TO authenticated;
