-- 200 (permintaan Kasir, 22 Des 2026): Kasir menambah atau mengurangi jumlah koli resi yang salah cetak, wajib dengan catatan.
-- Hanya resi cabang sendiri yang belum masuk manifest dan belum ditimbang/ditagih final. Koli baru bernomor lanjutan
-- (…-04, …-05); pengurangan menghapus koli bernomor paling besar (label koli itu dibuang). Tercatat di riwayat perubahan resi.
CREATE OR REPLACE FUNCTION public.shipment_koli_ubah(p_id uuid, p_jumlah int, p_reason text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; lama int; nomor int; i int; why text := nullif(btrim(coalesce(p_reason, '')), '');
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR s.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Resi tidak ditemukan atau bukan dari cabang Anda.'; END IF;
  IF s.status NOT IN ('CREATED','PICKED_UP','AT_ORIGIN_HUB') OR s.manifest_id IS NOT NULL THEN
    RAISE EXCEPTION 'Jumlah koli hanya bisa diubah sebelum resi ditimbang dan masuk manifest. Bila sudah lewat, minta Kepala Gudang menimbang ulang atau batalkan resi dan buat baru.'; END IF;
  IF why IS NULL OR length(why) < 3 THEN RAISE EXCEPTION 'Isi catatan alasan mengubah jumlah koli.'; END IF;
  IF length(why) > 300 THEN RAISE EXCEPTION 'Catatan terlalu panjang.'; END IF;
  IF p_jumlah IS NULL OR p_jumlah < 1 OR p_jumlah > 1000 THEN RAISE EXCEPTION 'Jumlah koli harus 1 sampai 1000.'; END IF;
  IF EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = p_id AND v.status = 'PAID') THEN
    RAISE EXCEPTION 'Tagihan resi ini sudah dibayar. Batalkan resi dan buat yang baru.'; END IF;
  SELECT count(*), coalesce(max(nullif(regexp_replace(barcode, '^.*-', ''), '')::int), 0) INTO lama, nomor FROM public.shipment_items WHERE shipment_id = p_id;
  IF p_jumlah = lama THEN RAISE EXCEPTION 'Jumlah koli sudah % (tidak berubah).', lama; END IF;
  IF p_jumlah > lama THEN
    FOR i IN 1 .. (p_jumlah - lama) LOOP
      nomor := nomor + 1;
      INSERT INTO public.shipment_items(shipment_id, barcode) VALUES (p_id, s.resi_no || '-' || lpad(nomor::text, greatest(2, length(nomor::text)), '0'));
    END LOOP;
  ELSE
    BEGIN
      DELETE FROM public.shipment_items WHERE id IN (
        SELECT id FROM public.shipment_items WHERE shipment_id = p_id ORDER BY nullif(regexp_replace(barcode, '^.*-', ''), '')::int DESC LIMIT (lama - p_jumlah));
    EXCEPTION WHEN foreign_key_violation THEN
      RAISE EXCEPTION 'Koli yang akan dikurangi sudah tercatat di dokumen lain (barang asing atau manifest). Batalkan resi dan buat yang baru.';
    END;
  END IF;
  INSERT INTO public.shipment_revisions(shipment_id, kind, changes, reason, by_user)
  VALUES (p_id, 'UBAH', jsonb_build_object('koli', jsonb_build_object('dari', lama::text, 'ke', p_jumlah::text)), why, auth.uid());
  PERFORM public.manifest_log(p_id, s.status, NULL, 'Jumlah koli diubah Kasir: ' || lama || ' → ' || p_jumlah || ' · ' || why);
  PERFORM public.log_audit('shipment_koli_ubah', 'shipments', p_id, NULL, jsonb_build_object('resi', s.resi_no, 'dari', lama, 'ke', p_jumlah, 'alasan', why));
  RETURN jsonb_build_object('ok', true, 'dari', lama, 'ke', p_jumlah);
END $$;
REVOKE ALL ON FUNCTION public.shipment_koli_ubah(uuid, int, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.shipment_koli_ubah(uuid, int, text) TO authenticated;
