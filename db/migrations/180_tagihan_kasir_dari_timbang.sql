-- 180: Kasir cabang pengirim menetapkan tagihan resi dari data timbang Kepala Gudang (titik tumpu berat), lengkap dengan biaya lain dan PPN 1,1% opsional.
--      Disimpan di shipments.extra->'tagihanKasir'; Finance Pusat memakainya sebagai isian awal invoice. Angka dihitung ulang di server.
CREATE OR REPLACE FUNCTION public.resi_set_tagihan(p_id uuid, p_satuan text, p_dasar text, p_tarif bigint, p_lines jsonb DEFAULT '[]'::jsonb, p_ppn boolean DEFAULT false) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; e jsonb; akt numeric; vol_cm3 numeric; div int; vol_kg numeric; qty numeric; freight bigint; sc jsonb; lines jsonb := '[]'::jsonb; sc_total bigint := 0; ppn bigint := 0; total bigint; mn numeric;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS','SUPER_ADMIN']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Resi tidak ditemukan.'; END IF;
  IF public.my_role() = 'MITRA_POS' AND s.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Resi bukan dari cabang Anda.'; END IF;
  IF s.status IN ('CREATED','PICKED_UP','AT_ORIGIN_HUB') THEN RAISE EXCEPTION 'Tagihan ditetapkan setelah Kepala Gudang selesai menimbang semua barang.'; END IF;
  IF s.status IN ('CANCELLED','DELIVERED') THEN RAISE EXCEPTION 'Resi ini sudah selesai atau dibatalkan.'; END IF;
  IF EXISTS (SELECT 1 FROM public.payment_allocations pa JOIN public.invoices i ON i.id = pa.invoice_id WHERE i.shipment_id = p_id AND i.status <> 'VOID') THEN
    RAISE EXCEPTION 'Resi ini sudah ada pembayarannya, tagihan tidak bisa diubah.'; END IF;
  IF p_satuan NOT IN ('KG','M3') THEN RAISE EXCEPTION 'Pilih satuan harga: per kg atau per m3.'; END IF;
  IF s.mode = 'UDARA' AND p_satuan = 'M3' THEN RAISE EXCEPTION 'Pengiriman udara ditagih per kg.'; END IF;
  IF coalesce(p_dasar, '') NOT IN ('TERBESAR','AKTUAL','VOLUME') THEN RAISE EXCEPTION 'Pilih dasar berat tagih.'; END IF;
  IF p_tarif IS NULL OR p_tarif < 0 OR p_tarif > 100000000000 THEN RAISE EXCEPTION 'Isi harga satuan dengan benar.'; END IF;
  IF jsonb_typeof(coalesce(p_lines, '[]'::jsonb)) <> 'array' OR jsonb_array_length(coalesce(p_lines, '[]'::jsonb)) > 10 THEN RAISE EXCEPTION 'Biaya lain paling banyak 10 baris.'; END IF;
  SELECT coalesce(sum(weight_kg), 0), coalesce(sum(l_cm * w_cm * h_cm), 0) INTO akt, vol_cm3 FROM public.shipment_items WHERE shipment_id = p_id;
  IF akt = 0 AND vol_cm3 = 0 THEN RAISE EXCEPTION 'Data timbang belum ada.'; END IF;
  div := CASE s.mode WHEN 'UDARA' THEN 6000 ELSE 4000 END;
  vol_kg := vol_cm3 / div;
  IF p_satuan = 'KG' THEN
    mn := public.berat_minimum_resi(s);
    qty := greatest(CASE p_dasar WHEN 'AKTUAL' THEN akt WHEN 'VOLUME' THEN vol_kg ELSE greatest(akt, vol_kg) END, mn);
    qty := ceil(qty);
  ELSE
    qty := greatest(round(vol_cm3 / 1000000.0, 4), 0.01);
  END IF;
  FOR sc IN SELECT * FROM jsonb_array_elements(coalesce(p_lines, '[]'::jsonb)) LOOP
    IF length(btrim(coalesce(sc->>'label', ''))) < 2 OR length(sc->>'label') > 80 THEN RAISE EXCEPTION 'Tiap biaya lain perlu nama (2 sampai 80 huruf).'; END IF;
    IF coalesce((sc->>'amount')::numeric, 0) <= 0 OR (sc->>'amount')::numeric > 100000000000 THEN RAISE EXCEPTION 'Jumlah biaya lain harus lebih dari nol.'; END IF;
    sc_total := sc_total + round((sc->>'amount')::numeric)::bigint;
    lines := lines || jsonb_build_object('label', btrim(sc->>'label'), 'amount', round((sc->>'amount')::numeric)::bigint);
  END LOOP;
  freight := round(qty * p_tarif)::bigint;
  IF coalesce(p_ppn, false) THEN ppn := round((freight + sc_total) * 0.011)::bigint; END IF;
  total := freight + sc_total + ppn;
  IF total <= 0 THEN RAISE EXCEPTION 'Total tagihan harus lebih dari nol.'; END IF;
  e := coalesce(s.extra, '{}'::jsonb);
  UPDATE public.shipments SET extra = e || jsonb_build_object('tagihanKasir', jsonb_build_object('satuan', p_satuan, 'dasar', p_dasar, 'qty', qty, 'tarif', p_tarif, 'ongkos', freight,
    'lines', lines, 'ppn', ppn, 'ppnAktif', coalesce(p_ppn, false), 'total', total, 'aktualKg', akt, 'volumeKg', round(vol_kg, 2), 'at', now(), 'oleh', auth.uid())) WHERE id = p_id;
  PERFORM public.log_audit('resi_set_tagihan', 'shipments', p_id, e->'tagihanKasir', jsonb_build_object('resi', s.resi_no, 'total', total, 'tarif', p_tarif, 'qty', qty, 'ppn', ppn));
  RETURN jsonb_build_object('ok', true, 'total', total, 'qty', qty, 'ppn', ppn);
END $$;
REVOKE ALL ON FUNCTION public.resi_set_tagihan(uuid,text,text,bigint,jsonb,boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.resi_set_tagihan(uuid,text,text,bigint,jsonb,boolean) TO authenticated;
