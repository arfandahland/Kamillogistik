-- 221 (arahan pemilik, 24 Des 2026): kendaraan dan alat berat ditagih per UNIT. Tanpa timbang, tanpa ukuran, tanpa hitung volume.
-- Kasir mengisi harga per unit; jumlah unit = jumlah barang (koli) pada resi. Finance menerbitkan invoice dengan satuan UNIT.
CREATE OR REPLACE FUNCTION public.resi_set_tagihan_unit(p_id uuid, p_harga bigint, p_lines jsonb DEFAULT '[]'::jsonb, p_ppn boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; e jsonb; units int; sc jsonb; lines jsonb := '[]'::jsonb; sc_total bigint := 0; freight bigint; ppn bigint := 0; total bigint;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS','SUPER_ADMIN']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Resi tidak ditemukan.'; END IF;
  IF public.my_role() = 'MITRA_POS' AND s.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Resi bukan dari cabang Anda.'; END IF;
  IF s.status NOT IN ('AT_ORIGIN_HUB','SORTED_INVOICED') THEN RAISE EXCEPTION 'Terima barang di gudang asal dulu. Tagihan per unit ditetapkan setelah barang tiba di gudang asal dan sebelum masuk manifest.'; END IF;
  IF s.manifest_id IS NOT NULL THEN RAISE EXCEPTION 'Resi sudah masuk manifest, tagihan tidak bisa diubah.'; END IF;
  IF EXISTS (SELECT 1 FROM public.payment_allocations pa JOIN public.invoices i ON i.id = pa.invoice_id WHERE i.shipment_id = p_id AND i.status <> 'VOID') THEN
    RAISE EXCEPTION 'Resi ini sudah ada pembayarannya, tagihan tidak bisa diubah.'; END IF;
  IF p_harga IS NULL OR p_harga <= 0 OR p_harga > 100000000000 THEN RAISE EXCEPTION 'Isi harga per unit dengan benar.'; END IF;
  IF jsonb_typeof(coalesce(p_lines, '[]'::jsonb)) <> 'array' OR jsonb_array_length(coalesce(p_lines, '[]'::jsonb)) > 10 THEN RAISE EXCEPTION 'Biaya lain paling banyak 10 baris.'; END IF;
  SELECT count(*) INTO units FROM public.shipment_items WHERE shipment_id = p_id;
  IF units < 1 THEN RAISE EXCEPTION 'Resi ini belum punya barang.'; END IF;
  FOR sc IN SELECT * FROM jsonb_array_elements(coalesce(p_lines, '[]'::jsonb)) LOOP
    IF length(btrim(coalesce(sc->>'label', ''))) < 2 OR length(sc->>'label') > 80 THEN RAISE EXCEPTION 'Tiap biaya lain perlu nama (2 sampai 80 huruf).'; END IF;
    IF coalesce((sc->>'amount')::numeric, 0) <= 0 OR (sc->>'amount')::numeric > 100000000000 THEN RAISE EXCEPTION 'Jumlah biaya lain harus lebih dari nol.'; END IF;
    sc_total := sc_total + round((sc->>'amount')::numeric)::bigint;
    lines := lines || jsonb_build_object('label', btrim(sc->>'label'), 'amount', round((sc->>'amount')::numeric)::bigint);
  END LOOP;
  freight := units::bigint * p_harga;
  IF coalesce(p_ppn, false) THEN ppn := round((freight + sc_total) * 0.011)::bigint; END IF;
  total := freight + sc_total + ppn;
  -- Tanpa timbang: tiap barang diberi berat 0 sebagai penanda "sudah diproses" agar tidak menunggu Kepala Gudang.
  UPDATE public.shipment_items SET weight_kg = 0 WHERE shipment_id = p_id AND weight_kg IS NULL;
  IF s.status = 'AT_ORIGIN_HUB' THEN
    UPDATE public.shipments SET status = 'SORTED_INVOICED' WHERE id = p_id;
    INSERT INTO public.tracking_logs(shipment_id, status, location, user_id) VALUES (p_id, 'SORTED_INVOICED', (SELECT name FROM public.branches_partners WHERE id = s.origin_id), auth.uid());
  END IF;
  e := coalesce(s.extra, '{}'::jsonb);
  UPDATE public.shipments SET berat_min_kg = 0, berat_tagih_kg = 0,
    extra = e || jsonb_build_object('jenisBarang', 'UNIT', 'tagihanKasir', jsonb_build_object('satuan', 'UNIT', 'dasar', 'UNIT', 'qty', units, 'tarif', p_harga, 'beratManual', false,
      'lines', lines, 'ppn', ppn, 'ppnAktif', coalesce(p_ppn, false), 'total', total, 'at', now(), 'oleh', auth.uid())) WHERE id = p_id;
  PERFORM public.log_audit('resi_set_tagihan_unit', 'shipments', p_id, e->'tagihanKasir', jsonb_build_object('resi', s.resi_no, 'unit', units, 'harga', p_harga, 'total', total, 'ppn', ppn));
  RETURN jsonb_build_object('ok', true, 'total', total, 'qty', units, 'ppn', ppn);
END $$;
REVOKE ALL ON FUNCTION public.resi_set_tagihan_unit(uuid, bigint, jsonb, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.resi_set_tagihan_unit(uuid, bigint, jsonb, boolean) TO authenticated;

-- Invoice Finance mendukung satuan UNIT: jumlah = jumlah barang pada resi, harga per unit.
CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE p.proname = n AND p.pronamespace = 'public'::regnamespace;
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan di % : %', n, left(a, 70); END IF;
  EXECUTE replace(d, a, b);
END $$;
SELECT pg_temp._ganti('invoice_issue', $a$IF p_basis NOT IN ('KG','M3','BORONGAN') THEN RAISE EXCEPTION 'Pilih satuan harga: per kg, per m3, atau borongan.'; END IF;$a$,
  $b$IF p_basis NOT IN ('KG','M3','BORONGAN','UNIT') THEN RAISE EXCEPTION 'Pilih satuan harga: per kg, per m3, per unit, atau borongan.'; END IF;$b$);
SELECT pg_temp._ganti('invoice_issue', $a$IF s.company_id IS NOT NULL AND p_basis <> 'BORONGAN' THEN$a$, $b$IF s.company_id IS NOT NULL AND p_basis NOT IN ('BORONGAN','UNIT') THEN$b$);
SELECT pg_temp._ganti('invoice_issue', $a$IF p_basis = 'BORONGAN' THEN p_qty := 1; END IF; IF p_basis = 'KG' THEN$a$,
  $b$IF p_basis = 'BORONGAN' THEN p_qty := 1; END IF; IF p_basis = 'UNIT' THEN p_qty := (SELECT count(*) FROM public.shipment_items WHERE shipment_id = p_shipment); END IF; IF p_basis = 'KG' THEN$b$);
SELECT pg_temp._ganti('invoice_issue', $a$WHEN 'M3' THEN 'm3' ELSE 'borongan' END;$a$, $b$WHEN 'M3' THEN 'm3' WHEN 'UNIT' THEN 'unit' ELSE 'borongan' END;$b$);
