-- Kategori kiriman: kendaraan dan alat berat dipisah dari barang umum.
-- Disimpan di kolom shipments.vehicle (jsonb) sebagai kunci "kategori"; barang umum tidak punya data kendaraan.
CREATE OR REPLACE FUNCTION public._clean_vehicle(p_v jsonb) RETURNS jsonb LANGUAGE plpgsql IMMUTABLE SET search_path = '' AS $$
DECLARE k text; out jsonb := '{}'::jsonb; v text;
BEGIN
  IF p_v IS NULL OR jsonb_typeof(p_v) <> 'object' THEN RETURN NULL; END IF;
  FOREACH k IN ARRAY ARRAY['jenis','merek','nopol','rangka','mesin','stnk','bpkb','catatan'] LOOP
    v := btrim(coalesce(p_v->>k, ''));
    IF length(v) > 80 THEN RAISE EXCEPTION 'Isian data kendaraan terlalu panjang (maksimal 80 huruf).'; END IF;
    IF v <> '' THEN out := out || jsonb_build_object(k, v); END IF;
  END LOOP;
  v := btrim(coalesce(p_v->>'kategori', ''));
  IF v IN ('KENDARAAN','ALAT_BERAT') THEN out := out || jsonb_build_object('kategori', v); END IF;
  RETURN CASE WHEN out - 'kategori' = '{}'::jsonb THEN NULL ELSE out END;
END $$;
REVOKE ALL ON FUNCTION public._clean_vehicle(jsonb) FROM PUBLIC, anon, authenticated;
