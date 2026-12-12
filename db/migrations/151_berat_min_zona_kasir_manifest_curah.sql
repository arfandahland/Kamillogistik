-- 151: (1) Hanya Kasir yang mengatur manifest; (2) berat tagih minimal 50 kg (dekat) / 100 kg (pelosok) otomatis saat Kepala Gudang menimbang;
--      (3) kapal curah tidak memakai segel.

-- ===== 1. Kepala Gudang tidak lagi mengubah manifest =====
DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.manifest_set_sj_tujuan'::regproc);
  n := replace(d, 'ARRAY[''MITRA_POS'',''HUB_MANAGER'']', 'ARRAY[''MITRA_POS'']');
  IF n = d THEN RAISE EXCEPTION 'pola peran tidak ditemukan di manifest_set_sj_tujuan'; END IF;
  EXECUTE n;
END $$;

-- ===== 2. Berat minimal per zona =====
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS berat_min_kg int, ADD COLUMN IF NOT EXISTS berat_tagih_kg numeric;

CREATE TABLE IF NOT EXISTS public.zona_berat_minimum (
  id serial PRIMARY KEY,
  provinsi_like text NOT NULL,
  kabupaten_like text,
  min_kg int NOT NULL CHECK (min_kg BETWEEN 1 AND 1000),
  catatan text
);
ALTER TABLE public.zona_berat_minimum ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.zona_berat_minimum FROM PUBLIC, anon, authenticated;
-- Dasar: 50 kg. Tujuan jauh/pelosok (Papua, Maluku, NTT) 100 kg. Pemilik dapat menambah/mengubah lewat zona_berat_simpan.
INSERT INTO public.zona_berat_minimum(provinsi_like, kabupaten_like, min_kg, catatan)
SELECT * FROM (VALUES ('Papua%', NULL, 100, 'Pelosok'), ('Maluku%', NULL, 100, 'Pelosok'), ('Nusa Tenggara Timur%', NULL, 100, 'Pelosok')) v(a, b, c, d)
WHERE NOT EXISTS (SELECT 1 FROM public.zona_berat_minimum);

CREATE OR REPLACE FUNCTION public.berat_minimum(p_prov text, p_kab text) RETURNS int
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT greatest(50, coalesce((SELECT max(z.min_kg) FROM public.zona_berat_minimum z
    WHERE coalesce(p_prov, '') ILIKE z.provinsi_like AND (z.kabupaten_like IS NULL OR coalesce(p_kab, '') ILIKE z.kabupaten_like)), 50))
$$;
CREATE OR REPLACE FUNCTION public.berat_minimum_resi(s public.shipments) RETURNS int
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$ SELECT public.berat_minimum(s.dest_province, s.dest_regency) $$;
REVOKE ALL ON FUNCTION public.berat_minimum(text,text), public.berat_minimum_resi(public.shipments) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.resi_berat_min(p_id uuid) RETURNS int
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','FINANCE','FINANCE_CABANG','MITRA_POS','HUB_MANAGER']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id;
  IF NOT FOUND OR NOT public.can_see(p_id) THEN RAISE EXCEPTION 'Resi tidak ditemukan.'; END IF;
  RETURN public.berat_minimum_resi(s);
END $$;
REVOKE ALL ON FUNCTION public.resi_berat_min(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.resi_berat_min(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.zona_berat_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', id, 'provinsi', provinsi_like, 'kabupaten', kabupaten_like, 'minKg', min_kg, 'catatan', catatan) ORDER BY provinsi_like, kabupaten_like NULLS FIRST) FROM public.zona_berat_minimum), '[]'::jsonb);
END $$;
CREATE OR REPLACE FUNCTION public.zona_berat_simpan(p_provinsi text, p_kabupaten text, p_min int, p_catatan text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER']);
  IF length(trim(coalesce(p_provinsi, ''))) < 3 THEN RAISE EXCEPTION 'Isi nama provinsi (boleh memakai %% di akhir).'; END IF;
  IF p_min IS NULL OR p_min < 50 OR p_min > 1000 THEN RAISE EXCEPTION 'Berat minimal antara 50 dan 1000 kg.'; END IF;
  INSERT INTO public.zona_berat_minimum(provinsi_like, kabupaten_like, min_kg, catatan) VALUES (trim(p_provinsi), nullif(trim(coalesce(p_kabupaten, '')), ''), p_min, nullif(trim(coalesce(p_catatan, '')), ''));
  PERFORM public.log_audit('zona_berat_simpan', 'zona_berat_minimum', NULL, NULL, jsonb_build_object('provinsi', p_provinsi, 'kabupaten', p_kabupaten, 'min', p_min));
  RETURN jsonb_build_object('ok', true);
END $$;
CREATE OR REPLACE FUNCTION public.zona_berat_hapus(p_id int) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER']);
  DELETE FROM public.zona_berat_minimum WHERE id = p_id;
  PERFORM public.log_audit('zona_berat_hapus', 'zona_berat_minimum', NULL, NULL, jsonb_build_object('id', p_id));
  RETURN jsonb_build_object('ok', true);
END $$;
REVOKE ALL ON FUNCTION public.zona_berat_list(), public.zona_berat_simpan(text,text,int,text), public.zona_berat_hapus(int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.zona_berat_list(), public.zona_berat_simpan(text,text,int,text), public.zona_berat_hapus(int) TO authenticated;

-- Timbang (satuan dan massal): setelah semua barang ditimbang, berat tagih dibulatkan ke minimal zona tujuan.
DO $$
DECLARE d text; n text; f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['measure_item','measure_items_bulk'] LOOP
    d := pg_get_functiondef((SELECT p.oid FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = f));
    n := replace(d, 'PERFORM public.log_audit(''' || f || ''',',
      'IF done = total THEN UPDATE public.shipments SET berat_min_kg = public.berat_minimum_resi(s), berat_tagih_kg = greatest(tot_kg, round(tot_vol / div, 2), public.berat_minimum_resi(s)) WHERE id = s.id; END IF; PERFORM public.log_audit(''' || f || ''',');
    IF n = d THEN RAISE EXCEPTION 'pola log_audit tidak ditemukan di %', f; END IF;
    d := n;
    n := replace(d, '''totalKg'', tot_kg,', '''beratMinKg'', public.berat_minimum_resi(s), ''beratTagihKg'', greatest(tot_kg, round(tot_vol / div, 2), public.berat_minimum_resi(s)), ''dibulatkan'', (done = total AND greatest(tot_kg, round(tot_vol / div, 2)) < public.berat_minimum_resi(s)), ''totalKg'', tot_kg,');
    IF n = d THEN RAISE EXCEPTION 'pola totalKg tidak ditemukan di %', f; END IF;
    EXECUTE n;
  END LOOP;
END $$;

-- Invoice: berat tagih tidak boleh di bawah minimal zona (sebelumnya tetap 30 kg).
DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.invoice_issue'::regproc);
  n := replace(d, 'IF p_basis = ''KG'' AND p_qty < 30 THEN p_qty := 30; END IF;', 'IF p_basis = ''KG'' AND p_qty < public.berat_minimum_resi(s) THEN p_qty := public.berat_minimum_resi(s); END IF;');
  IF n = d THEN RAISE EXCEPTION 'pola minimal invoice tidak ditemukan'; END IF;
  EXECUTE n;
END $$;

-- ===== 3. Kapal curah tanpa segel =====
DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.manifest_seal'::regproc);
  n := replace(d, E'  IF coalesce(length(trim(p_seal)), 0) < 3 THEN p_seal := ''AUTO-'' || m.code; END IF;\n',
    E'  IF m.sj_tujuan = ''CURAH'' THEN p_seal := NULL; ELSIF coalesce(length(trim(p_seal)), 0) < 3 THEN p_seal := ''AUTO-'' || m.code; END IF;\n');
  IF n = d THEN RAISE EXCEPTION 'pola segel tidak ditemukan'; END IF;
  d := n;
  n := replace(d, '''Masuk manifest '' || m.code || '', segel '' || trim(p_seal)', '''Masuk manifest '' || m.code || CASE WHEN p_seal IS NULL THEN '''' ELSE '', segel '' || trim(p_seal) END');
  IF n = d THEN RAISE EXCEPTION 'pola log segel tidak ditemukan'; END IF;
  EXECUTE n;
  d := pg_get_functiondef('public.manifest_set_sj_tujuan'::regproc);
  n := replace(d, 'UPDATE public.manifests SET sj_tujuan = p_tujuan WHERE id = p_id;', 'UPDATE public.manifests SET sj_tujuan = p_tujuan, seal_no = CASE WHEN p_tujuan = ''CURAH'' THEN NULL ELSE seal_no END WHERE id = p_id;');
  IF n = d THEN RAISE EXCEPTION 'pola sj_tujuan tidak ditemukan'; END IF;
  EXECUTE n;
END $$;
