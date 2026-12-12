-- Sortir PIC per resi (arahan pemilik, 12 Des 2026): PIC asal menyortir barang terhadap surat jalan/manifest
-- (pindai resi atau barcode barang, atau "Semua sesuai") sebelum menekan Berlayar. PIC tujuan harus sejenis (Kontainer/Curah).
ALTER TABLE public.manifest_items ADD COLUMN IF NOT EXISTS sort_scanned_at timestamptz;

CREATE OR REPLACE FUNCTION pg_temp.ganti(p_name text, p_dari text, p_ke text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE n int; d text; o oid;
BEGIN
  SELECT count(*), min(p.oid) INTO n, o FROM pg_proc p WHERE p.proname = p_name AND p.pronamespace = 'public'::regnamespace;
  IF n <> 1 THEN RAISE EXCEPTION 'Fungsi % ditemukan % kali (harus 1).', p_name, n; END IF;
  d := pg_get_functiondef(o);
  IF position(p_ke IN d) > 0 AND position(p_dari IN d) = 0 THEN RETURN; END IF;
  IF position(p_dari IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', p_name, p_dari; END IF;
  EXECUTE replace(d, p_dari, p_ke);
END $$;


CREATE OR REPLACE FUNCTION public.pic_sortir_scan(p_id uuid, p_code text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; c text := upper(regexp_replace(trim(coalesce(p_code, '')), '[\s_./\\]+', '-', 'g')); sid uuid; hit int; total int; scanned int;
BEGIN
  PERFORM public.require_role(ARRAY['DEPO']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.pic_user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Manifest ini tidak diserahkan kepada Anda.'; END IF;
  IF m.status <> 'SEALED' OR m.pic_diterima_at IS NULL THEN RAISE EXCEPTION 'Terima manifest dari Driver dulu, dan sortir hanya sebelum berlayar.'; END IF;
  SELECT s.id INTO sid FROM public.shipments s WHERE s.resi_no = c AND s.manifest_id = p_id;
  IF sid IS NOT NULL THEN
    UPDATE public.manifest_items SET sort_scanned_at = coalesce(sort_scanned_at, now()) WHERE manifest_id = p_id AND shipment_item_id IN (SELECT id FROM public.shipment_items WHERE shipment_id = sid);
  ELSE
    UPDATE public.manifest_items mi SET sort_scanned_at = coalesce(mi.sort_scanned_at, now())
    FROM public.shipment_items i WHERE mi.manifest_id = p_id AND mi.shipment_item_id = i.id AND i.barcode = c;
    GET DIAGNOSTICS hit = ROW_COUNT;
    IF hit = 0 THEN RAISE EXCEPTION 'Barang ini TIDAK ada di manifest ini. Pisahkan dan laporkan ke Kepala Operasional.'; END IF;
  END IF;
  SELECT count(*), count(sort_scanned_at) INTO total, scanned FROM public.manifest_items WHERE manifest_id = p_id;
  RETURN jsonb_build_object('disortir', scanned, 'total', total);
END $$;
REVOKE ALL ON FUNCTION public.pic_sortir_scan(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pic_sortir_scan(uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.pic_sortir_semua(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; n int;
BEGIN
  PERFORM public.require_role(ARRAY['DEPO']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.pic_user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Manifest ini tidak diserahkan kepada Anda.'; END IF;
  IF m.status <> 'SEALED' OR m.pic_diterima_at IS NULL THEN RAISE EXCEPTION 'Terima manifest dari Driver dulu, dan sortir hanya sebelum berlayar.'; END IF;
  UPDATE public.manifest_items SET sort_scanned_at = coalesce(sort_scanned_at, now()) WHERE manifest_id = p_id;
  GET DIAGNOSTICS n = ROW_COUNT;
  PERFORM public.log_audit('pic_sortir_semua', 'manifests', p_id, NULL, jsonb_build_object('barang', n));
  RETURN jsonb_build_object('disortir', n, 'total', n);
END $$;
REVOKE ALL ON FUNCTION public.pic_sortir_semua(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pic_sortir_semua(uuid) TO authenticated;

-- Hitung sortir untuk halaman manifest dan daftar PIC
CREATE OR REPLACE FUNCTION public.pic_sortir_status(p_id uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object('disortir', count(sort_scanned_at), 'total', count(*))
  FROM public.manifest_items mi WHERE mi.manifest_id = p_id AND public.manifest_visible(p_id);
$$;
REVOKE ALL ON FUNCTION public.pic_sortir_status(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pic_sortir_status(uuid) TO authenticated;

-- Berlayar oleh PIC wajib setelah semua barang disortir
SELECT pg_temp.ganti('manifest_depart',
  E'  IF m.pending_to_user IS NOT NULL THEN RAISE EXCEPTION ''Manifest masih menunggu konfirmasi terima dari',
  E'  IF r = ''DEPO'' AND EXISTS (SELECT 1 FROM public.manifest_items WHERE manifest_id = p_id AND sort_scanned_at IS NULL) THEN RAISE EXCEPTION ''Sortir dulu semua barang sesuai surat jalan (pindai atau tekan Semua sesuai), baru Berlayar.''; END IF;\n  IF m.pending_to_user IS NOT NULL THEN RAISE EXCEPTION ''Manifest masih menunggu konfirmasi terima dari');

-- PIC tujuan harus sejenis dengan surat jalan (Kontainer/Curah)
SELECT pg_temp.ganti('manifest_arrive',
  E'  IF r = ''DEPO'' AND m.dest_id IS DISTINCT FROM public.my_branch() THEN',
  E'  IF r = ''DEPO'' AND m.sj_tujuan IS NOT NULL AND EXISTS (SELECT 1 FROM public.employee_profiles ep WHERE ep.user_id = auth.uid() AND ep.depo_jenis IS NOT NULL AND ep.depo_jenis <> m.sj_tujuan) THEN RAISE EXCEPTION ''Manifest ini untuk PIC %, bukan jenis depo Anda.'', m.sj_tujuan; END IF;\n  IF r = ''DEPO'' AND m.dest_id IS DISTINCT FROM public.my_branch() THEN');
