-- Kategori kiriman (migrasi 098): kendaraan dan alat berat tersimpan, kategori liar dibuang, kategori saja tidak dianggap data kendaraan.
DO $$
DECLARE r jsonb;
BEGIN
  r := public._clean_vehicle('{"kategori":"ALAT_BERAT","jenis":"Excavator","merek":"Komatsu PC200"}'::jsonb);
  IF r->>'kategori' IS DISTINCT FROM 'ALAT_BERAT' OR r->>'jenis' IS DISTINCT FROM 'Excavator' THEN RAISE EXCEPTION 'kategori alat berat hilang: %', r; END IF;
  r := public._clean_vehicle('{"kategori":"KENDARAAN","jenis":"Motor"}'::jsonb);
  IF r->>'kategori' IS DISTINCT FROM 'KENDARAAN' THEN RAISE EXCEPTION 'kategori kendaraan hilang: %', r; END IF;
  r := public._clean_vehicle('{"kategori":"APA_SAJA","jenis":"Motor"}'::jsonb);
  IF r ? 'kategori' THEN RAISE EXCEPTION 'kategori tak dikenal lolos: %', r; END IF;
  IF public._clean_vehicle('{"kategori":"KENDARAAN"}'::jsonb) IS NOT NULL THEN RAISE EXCEPTION 'kategori saja dianggap data kendaraan'; END IF;
  IF public._clean_vehicle(NULL) IS NOT NULL THEN RAISE EXCEPTION 'null harus null'; END IF;
  RAISE NOTICE 'KATEGORI KIRIMAN LOLOS';
END $$;
