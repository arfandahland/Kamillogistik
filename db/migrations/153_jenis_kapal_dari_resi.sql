-- 153: Jenis kapal (kontainer/curah) dipilih sekali saat resi dibuat; manifest dan PIC mengikuti otomatis.
-- Resi laut tanpa pilihan: kendaraan/alat berat = CURAH, lainnya = KONTAINER.
CREATE OR REPLACE FUNCTION public.resi_jenis_kapal(s public.shipments) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT coalesce(nullif(s.extra->>'jenisKapal', ''), CASE WHEN s.vehicle->>'kategori' IN ('KENDARAAN','ALAT_BERAT') THEN 'CURAH' ELSE 'KONTAINER' END)
$$;
GRANT EXECUTE ON FUNCTION public.resi_jenis_kapal(public.shipments) TO authenticated;

DO $$
DECLARE d text; n text;
BEGIN
  -- isian resi: jenisKapal ikut disimpan
  d := pg_get_functiondef('public._clean_extra'::regproc);
  n := replace(d, '''suratJalanKembali'', sj, ''rincian''', '''jenisKapal'', CASE WHEN e->>''jenisKapal'' IN (''KONTAINER'',''CURAH'') THEN e->>''jenisKapal'' END, ''suratJalanKembali'', sj, ''rincian''');
  IF n = d THEN RAISE EXCEPTION 'pola _clean_extra tidak ditemukan'; END IF;
  EXECUTE n;

  -- manifest_add: jenis manifest mengikuti resi pertama; resi berjenis lain ditolak
  d := pg_get_functiondef('public.manifest_add'::regproc);
  n := replace(d, 'lower(s.mode), lower(m.mode); END IF;',
    'lower(s.mode), lower(m.mode); END IF;
  IF m.mode = ''LAUT'' THEN
    IF m.sj_tujuan IS NULL THEN UPDATE public.manifests SET sj_tujuan = public.resi_jenis_kapal(s), seal_no = CASE WHEN public.resi_jenis_kapal(s) = ''CURAH'' THEN NULL ELSE seal_no END WHERE id = m.id; m.sj_tujuan := public.resi_jenis_kapal(s);
    ELSIF m.sj_tujuan <> public.resi_jenis_kapal(s) THEN
      RAISE EXCEPTION ''Resi ini untuk kapal %, sedangkan manifest ini untuk kapal %. Buat manifest terpisah.'', lower(public.resi_jenis_kapal(s)), lower(m.sj_tujuan); END IF;
  END IF;');
  IF n = d THEN RAISE EXCEPTION 'pola manifest_add tidak ditemukan'; END IF;
  EXECUTE n;

  -- daftar calon: hanya resi sejenis kapal dengan manifest
  d := pg_get_functiondef('public.manifest_candidates'::regproc);
  n := replace(d, 'AND coalesce(s.leg_from_id, s.origin_id) = m.origin_id AND s.dest_id = m.dest_id',
    'AND coalesce(s.leg_from_id, s.origin_id) = m.origin_id AND s.dest_id = m.dest_id AND (m.mode <> ''LAUT'' OR m.sj_tujuan IS NULL OR public.resi_jenis_kapal(s) = m.sj_tujuan)');
  IF n = d THEN RAISE EXCEPTION 'pola manifest_candidates tidak ditemukan'; END IF;
  EXECUTE n;

  -- jenis manifest tidak bisa diubah menjadi berbeda dari resi di dalamnya
  d := pg_get_functiondef('public.manifest_set_sj_tujuan'::regproc);
  n := replace(d, 'UPDATE public.manifests SET sj_tujuan = p_tujuan,',
    'IF m.mode = ''LAUT'' AND EXISTS (SELECT 1 FROM public.shipments s WHERE s.manifest_id = p_id AND public.resi_jenis_kapal(s) <> p_tujuan) THEN RAISE EXCEPTION ''Jenis kapal ditentukan dari resi di dalam manifest dan tidak bisa diubah.''; END IF;
  UPDATE public.manifests SET sj_tujuan = p_tujuan,');
  IF n = d THEN RAISE EXCEPTION 'pola set_sj_tujuan tidak ditemukan'; END IF;
  EXECUTE n;
END $$;

-- Manifest otomatis: satu manifest per jenis kapal (kontainer dan curah dipisah).
CREATE OR REPLACE FUNCTION public.manifest_otomatis(p_dest text, p_mode text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid := public.my_branch(); did uuid; mid uuid; kode text; r record; j record; ok int := 0; lewat int := 0; res jsonb; pid uuid; pkode text; jml int := 0;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS']);
  SELECT id INTO did FROM public.branches_partners WHERE code = upper(trim(coalesce(p_dest, ''))) AND status = 'ACTIVE';
  IF did IS NULL THEN RAISE EXCEPTION 'Kota tujuan tidak ditemukan.'; END IF;
  FOR j IN SELECT DISTINCT CASE WHEN s.mode = 'LAUT' THEN public.resi_jenis_kapal(s) END AS jenis FROM public.shipments s
    WHERE s.status = 'SORTED_INVOICED' AND s.manifest_id IS NULL AND (s.origin_qc_status = 'LOLOS' OR s.leg_from_id IS NOT NULL)
      AND s.dest_id = did AND s.mode = p_mode AND coalesce(s.leg_from_id, s.origin_id) = b
      AND NOT EXISTS (SELECT 1 FROM public.shipment_issues x WHERE x.shipment_id = s.id AND x.status = 'OPEN') ORDER BY 1 LOOP
    mid := NULL;
    SELECT m.id, m.code INTO mid, kode FROM public.manifests m
      WHERE m.origin_id = b AND m.dest_id = did AND m.mode = p_mode AND m.status = 'OPEN'
        AND (j.jenis IS NULL OR m.sj_tujuan = j.jenis OR (m.sj_tujuan IS NULL AND NOT EXISTS (SELECT 1 FROM public.shipments x WHERE x.manifest_id = m.id)))
      ORDER BY (m.sj_tujuan IS NOT DISTINCT FROM j.jenis) DESC, m.created_at DESC LIMIT 1;
    IF mid IS NULL THEN
      res := public.manifest_create(p_dest, p_mode);
      mid := (res->>'id')::uuid; kode := res->>'code';
    END IF;
    jml := jml + 1;
    IF pid IS NULL THEN pid := mid; pkode := kode; END IF;
    FOR r IN SELECT s.resi_no FROM public.shipments s
      WHERE s.status = 'SORTED_INVOICED' AND s.manifest_id IS NULL AND (s.origin_qc_status = 'LOLOS' OR s.leg_from_id IS NOT NULL) AND s.dest_id = did AND s.mode = p_mode
        AND coalesce(s.leg_from_id, s.origin_id) = b
        AND (j.jenis IS NULL OR public.resi_jenis_kapal(s) = j.jenis)
        AND NOT EXISTS (SELECT 1 FROM public.shipment_issues x WHERE x.shipment_id = s.id AND x.status = 'OPEN')
      ORDER BY s.created_at LOOP
      BEGIN
        PERFORM public.manifest_add(mid, r.resi_no);
        ok := ok + 1;
      EXCEPTION WHEN OTHERS THEN
        lewat := lewat + 1;
      END;
    END LOOP;
  END LOOP;
  IF pid IS NULL THEN RAISE EXCEPTION 'Belum ada resi siap muat untuk tujuan dan jalur ini.'; END IF;
  RETURN jsonb_build_object('id', pid, 'code', pkode, 'ditambah', ok, 'dilewati', lewat, 'jumlahManifest', jml);
END $$;
REVOKE ALL ON FUNCTION public.manifest_otomatis(text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.manifest_otomatis(text,text) TO authenticated;

-- Manifest laut yang masih terbuka dan sudah berisi resi: jenis ikut resi.
UPDATE public.manifests m SET sj_tujuan = (SELECT public.resi_jenis_kapal(s) FROM public.shipments s WHERE s.manifest_id = m.id ORDER BY s.created_at LIMIT 1)
WHERE m.mode = 'LAUT' AND m.status = 'OPEN' AND m.sj_tujuan IS NULL AND EXISTS (SELECT 1 FROM public.shipments s WHERE s.manifest_id = m.id);
