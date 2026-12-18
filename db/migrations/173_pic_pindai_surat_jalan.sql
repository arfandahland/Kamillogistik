-- Tahap 1 alur depo (arahan pemilik, 18 Des 2026): PIC depo memindai QR surat jalan dari driver.
-- (manifest_find sudah mengizinkan PIC depo, jadi pindai QR surat jalan langsung bisa.)
-- "Semua sesuai" pada sortir PIC wajib disertai alasan tertulis (min. 10 huruf) dan dicatat di audit; pindai per barang tetap jalur utama.
DROP FUNCTION IF EXISTS public.pic_sortir_semua(uuid);
CREATE OR REPLACE FUNCTION public.pic_sortir_semua(p_id uuid, p_alasan text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; n int; sisa int; al text := btrim(coalesce(p_alasan, ''));
BEGIN
  PERFORM public.require_role(ARRAY['DEPO']);
  IF length(al) < 10 THEN RAISE EXCEPTION 'Tulis alasan singkat (minimal 10 huruf) mengapa barang tidak dipindai satu per satu.'; END IF;
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.pic_user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Manifest ini tidak diserahkan kepada Anda.'; END IF;
  IF m.status <> 'SEALED' OR m.pic_diterima_at IS NULL THEN RAISE EXCEPTION 'Terima manifest dari Driver dulu, dan sortir hanya sebelum berlayar.'; END IF;
  SELECT count(*) INTO sisa FROM public.manifest_items WHERE manifest_id = p_id AND sort_scanned_at IS NULL;
  UPDATE public.manifest_items SET sort_scanned_at = coalesce(sort_scanned_at, now()) WHERE manifest_id = p_id;
  GET DIAGNOSTICS n = ROW_COUNT;
  PERFORM public.log_audit('pic_sortir_semua', 'manifests', p_id, NULL, jsonb_build_object('barang', n, 'tanpaPindai', sisa, 'alasan', al));
  RETURN jsonb_build_object('disortir', n, 'total', n);
END $$;
REVOKE ALL ON FUNCTION public.pic_sortir_semua(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pic_sortir_semua(uuid, text) TO authenticated;
