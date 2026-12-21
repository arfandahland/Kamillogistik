-- 196 (arahan pemilik, 21 Des 2026): alur scan sesuai harapan.
--  A. Di asal: barang yang tidak terbawa Driver (belum disortir PIC) dianggap TERTUNDA. PIC menekan "Tunda yang belum tersortir": resi itu lepas dari
--     manifest, tercatat sebagai tertinggal (terlihat Kasir, Kepala Gudang, Kepala Ops, Owner), lalu dijadwalkan ulang ke manifest berikutnya setelah barangnya ada.
--  B. Di tujuan: setelah PIC membongkar, Kepala Gudang memindai tiap barang yang turun dari mobil (stok siap distribusi). Sisa yang tidak terpindai wajib alasan.
ALTER TABLE public.manifest_items ADD COLUMN IF NOT EXISTS gudang_scanned_at timestamptz;

CREATE OR REPLACE FUNCTION public.pic_tunda_belum_tersortir(p_id uuid, p_alasan text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; s record; al text := btrim(coalesce(p_alasan, '')); nres int := 0; nkoli int := 0; k int; sisa int;
BEGIN
  PERFORM public.require_role(ARRAY['DEPO']);
  IF length(al) < 10 THEN RAISE EXCEPTION 'Tulis alasan singkat (minimal 10 huruf), misalnya barang tidak ikut dibawa Driver.'; END IF;
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.pic_user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Manifest ini tidak diserahkan kepada Anda.'; END IF;
  IF m.status <> 'SEALED' OR m.pic_diterima_at IS NULL THEN RAISE EXCEPTION 'Terima manifest dari Driver dulu. Penundaan hanya bisa sebelum berlayar.'; END IF;
  IF coalesce(m.moda_detail->>'kunciAt', '') <> '' THEN RAISE EXCEPTION 'Kontainer sudah dikunci. Buka kunci dulu bila isinya perlu dikoreksi.'; END IF;
  SELECT count(DISTINCT i.shipment_id) INTO sisa FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id
    WHERE mi.manifest_id = p_id AND NOT EXISTS (SELECT 1 FROM public.manifest_items x JOIN public.shipment_items xi ON xi.id = x.shipment_item_id WHERE x.manifest_id = p_id AND xi.shipment_id = i.shipment_id AND x.sort_scanned_at IS NULL);
  IF sisa = 0 THEN RAISE EXCEPTION 'Belum ada resi yang tersortir lengkap. Sortir dulu, atau minta Kepala Operasional membatalkan manifest.'; END IF;
  FOR s IN SELECT sh.id, sh.resi_no, sh.origin_id FROM public.shipments sh WHERE sh.id IN (
             SELECT i.shipment_id FROM public.shipment_items i JOIN public.manifest_items mi ON mi.shipment_item_id = i.id WHERE mi.manifest_id = p_id AND mi.sort_scanned_at IS NULL) FOR UPDATE LOOP
    DELETE FROM public.manifest_items WHERE manifest_id = p_id AND shipment_item_id IN (SELECT id FROM public.shipment_items WHERE shipment_id = s.id);
    GET DIAGNOSTICS k = ROW_COUNT; nkoli := nkoli + k; nres := nres + 1;
    UPDATE public.shipments SET manifest_id = NULL, tertinggal_at = now(), tertinggal_note = 'Tertunda di PIC (belum terbawa Driver) · ' || al WHERE id = s.id;
    INSERT INTO public.tracking_logs(shipment_id, status, location, user_id) VALUES (s.id, 'EXCEPTION', 'Tertunda: tidak terbawa ke depo · manifest ' || m.code, auth.uid());
    INSERT INTO public.peringatan_prioritas(jenis, branch_id, shipment_id, ref_id, pesan)
    VALUES ('TERTINGGAL', s.origin_id, s.id, p_id, 'Barang tertunda di depo: resi ' || s.resi_no || ' tidak terbawa Driver. Jadwalkan ulang setelah barangnya ada.');
  END LOOP;
  PERFORM public.log_audit('pic_tunda_belum_tersortir', 'manifests', p_id, NULL, jsonb_build_object('resi', nres, 'koli', nkoli, 'alasan', al));
  RETURN jsonb_build_object('resiDitunda', nres, 'koliDitunda', nkoli, 'resiBerangkat', sisa);
END $$;
REVOKE ALL ON FUNCTION public.pic_tunda_belum_tersortir(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pic_tunda_belum_tersortir(uuid, text) TO authenticated;

-- Daftar tertinggal/tertunda terlihat juga oleh Kepala Operasional dan Owner (semua cabang untuk Owner dan Super Admin).
CREATE OR REPLACE FUNCTION public.tertinggal_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; b uuid := public.my_branch();
BEGIN
  r := public.require_role(ARRAY['MITRA_POS','HUB_MANAGER','SUPER_ADMIN','KEPALA_OPS','OWNER']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', s.id, 'resiNo', s.resi_no, 'receiver', s.receiver_name, 'note', s.tertinggal_note, 'at', s.tertinggal_at,
      'manifest', (SELECT m.code FROM public.manifests m WHERE m.id = s.manifest_id)) ORDER BY s.tertinggal_at DESC)
    FROM public.shipments s WHERE s.tertinggal_at IS NOT NULL AND (r IN ('OWNER','SUPER_ADMIN') OR s.origin_id = b)), '[]'::jsonb);
END $$;

-- B. Kepala Gudang tujuan memindai barang yang turun dari mobil setelah PIC selesai membongkar.
CREATE OR REPLACE FUNCTION public.manifest_gudang_scan(p_id uuid, p_code text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; c text := upper(regexp_replace(trim(coalesce(p_code, '')), '[\s_./\\]+', '-', 'g')); sid uuid; hit int; total int; scanned int;
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER','WAREHOUSE']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.dest_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Manifest tidak ditemukan atau bukan untuk gudang Anda.'; END IF;
  IF m.status <> 'UNLOADED' OR NOT m.perlu_gudang OR m.gudang_terima_at IS NOT NULL THEN RAISE EXCEPTION 'Manifest ini tidak sedang menunggu pemindaian gudang.'; END IF;
  SELECT s.id INTO sid FROM public.shipments s WHERE s.resi_no = c AND s.manifest_id = p_id;
  IF sid IS NOT NULL THEN
    UPDATE public.manifest_items SET gudang_scanned_at = coalesce(gudang_scanned_at, now()) WHERE manifest_id = p_id AND unload_scanned_at IS NOT NULL AND shipment_item_id IN (SELECT id FROM public.shipment_items WHERE shipment_id = sid);
  ELSE
    UPDATE public.manifest_items mi SET gudang_scanned_at = coalesce(mi.gudang_scanned_at, now())
    FROM public.shipment_items i WHERE mi.manifest_id = p_id AND mi.shipment_item_id = i.id AND i.barcode = c AND mi.unload_scanned_at IS NOT NULL;
    GET DIAGNOSTICS hit = ROW_COUNT;
    IF hit = 0 THEN RAISE EXCEPTION 'Barang ini tidak termasuk muatan yang dibongkar PIC dari manifest ini. Pisahkan dan laporkan.'; END IF;
  END IF;
  SELECT count(*) FILTER (WHERE unload_scanned_at IS NOT NULL), count(gudang_scanned_at) INTO total, scanned FROM public.manifest_items WHERE manifest_id = p_id;
  RETURN jsonb_build_object('scanned', scanned, 'expected', total);
END $$;
REVOKE ALL ON FUNCTION public.manifest_gudang_scan(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manifest_gudang_scan(uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.manifest_gudang_status(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests;
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER','WAREHOUSE']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id;
  IF NOT FOUND OR m.dest_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Manifest tidak ditemukan atau bukan untuk gudang Anda.'; END IF;
  RETURN (SELECT jsonb_build_object('scanned', count(gudang_scanned_at), 'expected', count(*) FILTER (WHERE unload_scanned_at IS NOT NULL)) FROM public.manifest_items WHERE manifest_id = p_id);
END $$;
REVOKE ALL ON FUNCTION public.manifest_gudang_status(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manifest_gudang_status(uuid) TO authenticated;

-- Menerima di gudang: bila ada barang yang belum terpindai, wajib alasan (minimal 10 huruf); tercatat di audit.
CREATE OR REPLACE FUNCTION public.manifest_gudang_terima(p_id uuid, p_catatan text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; c text := nullif(btrim(coalesce(p_catatan, '')), ''); total int; belum int;
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER','WAREHOUSE']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.dest_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Manifest tidak ditemukan atau bukan untuk gudang Anda.'; END IF;
  IF m.status <> 'UNLOADED' OR NOT m.perlu_gudang THEN RAISE EXCEPTION 'Manifest ini tidak menunggu diterima gudang.'; END IF;
  IF m.gudang_terima_at IS NOT NULL THEN RAISE EXCEPTION 'Sudah diterima gudang.'; END IF;
  SELECT count(*) FILTER (WHERE unload_scanned_at IS NOT NULL), count(*) FILTER (WHERE unload_scanned_at IS NOT NULL AND gudang_scanned_at IS NULL) INTO total, belum FROM public.manifest_items WHERE manifest_id = p_id;
  IF belum > 0 AND coalesce(length(c), 0) < 10 THEN
    RAISE EXCEPTION 'Ada % barang yang belum dipindai di gudang. Pindai semuanya, atau isi catatan (minimal 10 huruf) bila memang sudah diperiksa langsung.', belum; END IF;
  UPDATE public.manifests SET gudang_terima_at = now(), gudang_terima_oleh = auth.uid(), gudang_terima_note = c, updated_at = now() WHERE id = p_id;
  PERFORM public.log_audit('manifest_gudang_terima', 'manifests', p_id, NULL, jsonb_build_object('barang', total, 'belumDipindai', belum, 'catatan', c));
  RETURN jsonb_build_object('ok', true, 'barang', total, 'belumDipindai', belum);
END $$;
REVOKE ALL ON FUNCTION public.manifest_gudang_terima(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manifest_gudang_terima(uuid, text) TO authenticated;
