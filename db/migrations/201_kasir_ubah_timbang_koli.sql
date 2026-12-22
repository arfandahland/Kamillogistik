-- 201 (permintaan Kasir, 22 Des 2026): Kasir bisa memperbaiki berat dan ukuran per koli (selain Kepala Gudang), wajib dengan catatan.
-- Hanya resi cabang sendiri, sudah di gudang asal, belum masuk manifest, belum punya invoice aktif. Tercatat di riwayat perubahan resi.
CREATE OR REPLACE FUNCTION public.kasir_ubah_timbang_koli(p_id uuid, p_items jsonb, p_reason text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; e jsonb; it public.shipment_items; kg numeric; l numeric; w numeric; h numeric; why text := nullif(btrim(coalesce(p_reason, '')), '');
  m3 boolean; n int := 0; dari text := ''; ke text := ''; total int; done int; div int;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR s.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Resi tidak ditemukan atau bukan dari cabang Anda.'; END IF;
  IF s.status NOT IN ('AT_ORIGIN_HUB','SORTED_INVOICED') OR s.manifest_id IS NOT NULL THEN
    RAISE EXCEPTION 'Berat dan ukuran hanya bisa diperbaiki setelah tiba di gudang asal dan sebelum masuk manifest.'; END IF;
  IF EXISTS (SELECT 1 FROM public.invoices WHERE shipment_id = s.id AND status <> 'VOID') THEN
    RAISE EXCEPTION 'Resi ini sudah punya invoice. Minta Finance membatalkan invoice dulu.'; END IF;
  IF why IS NULL OR length(why) < 3 THEN RAISE EXCEPTION 'Isi catatan alasan perbaikan berat atau ukuran.'; END IF;
  IF length(why) > 300 THEN RAISE EXCEPTION 'Catatan terlalu panjang.'; END IF;
  IF jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN RAISE EXCEPTION 'Tidak ada koli yang diubah.'; END IF;
  m3 := coalesce((SELECT c.billing_basis FROM public.companies c WHERE c.id = s.company_id), '') = 'M3';
  FOR e IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    SELECT * INTO it FROM public.shipment_items WHERE shipment_id = s.id AND barcode = upper(btrim(coalesce(e->>'barcode', '')));
    IF NOT FOUND THEN RAISE EXCEPTION 'Koli % bukan bagian resi ini.', coalesce(e->>'barcode', ''); END IF;
    kg := nullif(e->>'kg', '')::numeric; l := nullif(e->>'l', '')::numeric; w := nullif(e->>'w', '')::numeric; h := nullif(e->>'h', '')::numeric;
    IF m3 THEN kg := 0; ELSIF coalesce(kg, 0) <= 0 OR kg > 50000 THEN RAISE EXCEPTION 'Berat koli % harus lebih dari 0 dan paling banyak 50.000 kg.', it.barcode; END IF;
    IF (l IS NOT NULL AND (l <= 0 OR l > 2000)) OR (w IS NOT NULL AND (w <= 0 OR w > 2000)) OR (h IS NOT NULL AND (h <= 0 OR h > 2000)) THEN
      RAISE EXCEPTION 'Ukuran koli % tidak wajar. Isi 1 sampai 2.000 cm tiap sisi, atau kosongkan.', it.barcode; END IF;
    IF (l IS NULL) <> (w IS NULL) OR (w IS NULL) <> (h IS NULL) THEN RAISE EXCEPTION 'Ukuran koli % diisi lengkap (P, L, T) atau dikosongkan semua.', it.barcode; END IF;
    IF m3 AND l IS NULL THEN RAISE EXCEPTION 'Akun ini ditagih per m3. Isi panjang, lebar, tinggi koli %.', it.barcode; END IF;
    IF it.weight_kg IS NOT DISTINCT FROM kg AND it.l_cm IS NOT DISTINCT FROM l AND it.w_cm IS NOT DISTINCT FROM w AND it.h_cm IS NOT DISTINCT FROM h THEN CONTINUE; END IF;
    dari := dari || CASE WHEN dari = '' THEN '' ELSE '; ' END || right(it.barcode, 3) || ' ' || coalesce(it.weight_kg::text, '-') || 'kg ' || coalesce(it.l_cm::text || 'x' || it.w_cm::text || 'x' || it.h_cm::text, '-');
    ke := ke || CASE WHEN ke = '' THEN '' ELSE '; ' END || right(it.barcode, 3) || ' ' || coalesce(kg::text, '-') || 'kg ' || coalesce(l::text || 'x' || w::text || 'x' || h::text, '-');
    UPDATE public.shipment_items SET weight_kg = kg, l_cm = l, w_cm = w, h_cm = h WHERE id = it.id;
    n := n + 1;
  END LOOP;
  IF n = 0 THEN RAISE EXCEPTION 'Tidak ada yang berubah dari data sebelumnya.'; END IF;
  SELECT count(*), count(weight_kg) INTO total, done FROM public.shipment_items WHERE shipment_id = s.id;
  div := CASE s.mode WHEN 'UDARA' THEN 6000 ELSE 4000 END;
  IF done = total THEN
    UPDATE public.shipments SET berat_min_kg = public.berat_minimum_resi(s),
      berat_tagih_kg = greatest(round(public.berat_tagih_barang(s.id, div), 2), public.berat_minimum_resi(s)) WHERE id = s.id;
    IF s.status = 'AT_ORIGIN_HUB' THEN
      UPDATE public.shipments SET status = 'SORTED_INVOICED' WHERE id = s.id;
      INSERT INTO public.tracking_logs(shipment_id, status, location, user_id) VALUES (s.id, 'SORTED_INVOICED', (SELECT name FROM public.branches_partners WHERE id = s.origin_id), auth.uid());
    END IF;
  END IF;
  INSERT INTO public.shipment_revisions(shipment_id, kind, changes, reason, by_user)
  VALUES (p_id, 'UBAH', jsonb_build_object('timbang', jsonb_build_object('dari', dari, 'ke', ke)), why, auth.uid());
  PERFORM public.log_audit('kasir_ubah_timbang_koli', 'shipments', p_id, NULL, jsonb_build_object('resi', s.resi_no, 'koli', n, 'alasan', why));
  RETURN jsonb_build_object('ok', true, 'koli', n);
END $$;
REVOKE ALL ON FUNCTION public.kasir_ubah_timbang_koli(uuid, jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.kasir_ubah_timbang_koli(uuid, jsonb, text) TO authenticated;
