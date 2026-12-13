-- Berat minimal zona + kapal curah tanpa segel + Kepala Gudang tidak mengubah manifest.
DO $$ BEGIN
  IF public.berat_minimum('Sulawesi Selatan', 'Kota Makassar') <> 50 THEN RAISE EXCEPTION 'Sulsel harus 50 kg'; END IF;
  IF public.berat_minimum('Papua Barat Daya', 'Kota Sorong') <> 100 THEN RAISE EXCEPTION 'Papua harus 100 kg'; END IF;
  IF public.berat_minimum('Maluku Utara', 'Kota Ternate') <> 100 THEN RAISE EXCEPTION 'Maluku harus 100 kg'; END IF;
  IF public.berat_minimum(NULL, NULL) <> 50 THEN RAISE EXCEPTION 'tanpa wilayah harus 50 kg'; END IF;
  IF (SELECT pg_get_functiondef('public.manifest_set_sj_tujuan'::regproc)) LIKE '%HUB_MANAGER%' THEN RAISE EXCEPTION 'Kepala Gudang masih boleh set sj tujuan'; END IF;
  IF (SELECT pg_get_functiondef('public.manifest_seal'::regproc)) NOT LIKE '%sj_tujuan = ''CURAH''%' THEN RAISE EXCEPTION 'segel curah belum diatur'; END IF;
END $$;
