-- Tahap 2b alur depo (arahan pemilik, 19 Des 2026): kontainer penuh, resi yang tidak muat pindah ke kapal curah.
-- PIC Kontainer yang memegang manifest (sebelum kunci dan sebelum Berlayar) memindahkan satu resi utuh keluar dari manifest kontainer.
-- Resi kembali ke stok siap muat cabang asal dengan jenis kapal CURAH, jadi Kasir tinggal memasukkannya ke manifest curah
-- (manifest otomatis atau manual) tanpa mengubah alur manifest, tracking, atau tagihan. Satu resi tetap utuh di satu manifest (semua koli ikut).
CREATE OR REPLACE FUNCTION public.pic_pindah_curah(p_id uuid, p_resi text, p_alasan text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; s public.shipments; c text := upper(regexp_replace(trim(coalesce(p_resi, '')), '[\s_./\\]+', '-', 'g')); a text := nullif(trim(coalesce(p_alasan, '')), ''); n int; sisa int;
BEGIN
  PERFORM public.require_role(ARRAY['DEPO']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.pic_user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Manifest ini tidak diserahkan kepada Anda.'; END IF;
  IF m.status <> 'SEALED' OR m.pic_diterima_at IS NULL THEN RAISE EXCEPTION 'Terima manifest dari Driver dulu. Pemindahan hanya bisa sebelum berlayar.'; END IF;
  IF m.mode <> 'LAUT' OR m.sj_tujuan IS DISTINCT FROM 'KONTAINER' THEN RAISE EXCEPTION 'Pemindahan ke kapal curah hanya untuk manifest kapal kontainer.'; END IF;
  IF coalesce(m.moda_detail->>'kunciAt', '') <> '' THEN RAISE EXCEPTION 'Kontainer sudah dikunci. Buka kunci dulu bila isinya perlu dikoreksi.'; END IF;
  IF c = '' THEN RAISE EXCEPTION 'Isi kode resi yang akan dipindah.'; END IF;
  SELECT * INTO s FROM public.shipments WHERE resi_no = c AND manifest_id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Resi % tidak ada di manifest ini.', c; END IF;
  SELECT count(DISTINCT i.shipment_id) INTO sisa FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id
    WHERE mi.manifest_id = p_id AND i.shipment_id <> s.id;
  IF sisa = 0 THEN RAISE EXCEPTION 'Ini satu-satunya resi di manifest. Minta Kasir atau Kepala Operasional membatalkan manifest, bukan memindahkannya.'; END IF;
  DELETE FROM public.manifest_items WHERE manifest_id = p_id AND shipment_item_id IN (SELECT id FROM public.shipment_items WHERE shipment_id = s.id);
  GET DIAGNOSTICS n = ROW_COUNT;
  UPDATE public.shipments SET manifest_id = NULL,
    extra = coalesce(extra, '{}'::jsonb) || jsonb_build_object('jenisKapal', 'CURAH', 'dipindahDariKontainer', m.code)
  WHERE id = s.id;
  PERFORM public.manifest_log(s.id, s.status, NULL, 'Kontainer penuh: dipindah ke kapal curah dari manifest ' || m.code || coalesce(' · ' || a, ''));
  PERFORM public.log_audit('pic_pindah_curah', 'manifests', p_id, NULL, jsonb_build_object('resi', s.resi_no, 'koli', n, 'alasan', coalesce(a, 'Kontainer penuh')));
  RETURN jsonb_build_object('resiNo', s.resi_no, 'koli', n, 'sisaResi', sisa);
END $$;
REVOKE ALL ON FUNCTION public.pic_pindah_curah(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pic_pindah_curah(uuid, text, text) TO authenticated;
