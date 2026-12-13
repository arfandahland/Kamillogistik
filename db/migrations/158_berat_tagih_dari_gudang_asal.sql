-- 158: berat tagih (berat_tagih_kg) juga diisi lewat alur satu pindai gudang asal (gudang_asal_proses), tidak hanya timbang satuan/massal.
-- Temuan simulasi: resi sudah ditimbang semua barangnya tetapi berat_tagih_kg kosong.
CREATE OR REPLACE FUNCTION public._hitung_berat_tagih(p_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; tot_kg numeric; tot_vol numeric; div int; total int; done int;
BEGIN
  SELECT * INTO s FROM public.shipments WHERE id = p_id;
  IF NOT FOUND THEN RETURN; END IF;
  SELECT count(*), count(weight_kg), coalesce(sum(weight_kg), 0), coalesce(sum(l_cm * w_cm * h_cm), 0) INTO total, done, tot_kg, tot_vol
    FROM public.shipment_items WHERE shipment_id = p_id;
  IF total = 0 OR done < total THEN RETURN; END IF;
  div := CASE s.mode WHEN 'UDARA' THEN 6000 ELSE 4000 END;
  UPDATE public.shipments SET berat_min_kg = public.berat_minimum_resi(s),
    berat_tagih_kg = greatest(tot_kg, round(tot_vol / div, 2), public.berat_minimum_resi(s)) WHERE id = p_id;
END $$;
REVOKE ALL ON FUNCTION public._hitung_berat_tagih(uuid) FROM PUBLIC, anon, authenticated;

DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.gudang_asal_proses'::regproc);
  n := replace(d, 'SELECT coalesce(sum(weight_kg), 0) INTO kg FROM public.shipment_items WHERE shipment_id = s.id;',
    'SELECT coalesce(sum(weight_kg), 0) INTO kg FROM public.shipment_items WHERE shipment_id = s.id;' || E'\n  ' || 'PERFORM public._hitung_berat_tagih(s.id);');
  IF n = d THEN RAISE EXCEPTION 'pola kg tidak ditemukan di gudang_asal_proses'; END IF;
  EXECUTE n;
END $$;

-- Isi ulang resi yang sudah lengkap ditimbang tetapi berat tagihnya kosong.
SELECT public._hitung_berat_tagih(s.id) FROM public.shipments s
 WHERE s.berat_tagih_kg IS NULL AND s.status <> 'CANCELLED';
