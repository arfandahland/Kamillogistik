-- 194 (arahan pemilik, 21 Des 2026): perbaikan temuan ketidaksinkronan alur depo (docs/panduan/TEMUAN-KETIDAKSINKRONAN.md).
--  1. Manifest yang sudah diserahkan ke PIC hanya boleh diberangkatkan PIC (Kepala Operasional dan MV tidak lagi melewati sortir dan kunci).
--  2. Curah: nama kapal dan tonase wajib sebelum Berlayar (jalur PIC).
--  3. Bongkar "Semua lengkap" di tujuan wajib alasan bila ada barang yang belum dipindai.
--  4. Nomor kontainer yang sudah dikunci PIC tidak bisa diubah Kasir.
--  6. Jenis PIC (Kontainer atau Curah) diperiksa juga saat bongkar; daftar Masuk disaring menurut jenis.
-- 10. PIC otomatis: yang paling sedikit memegang manifest aktif, bukan selalu urutan abjad pertama.
CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS text LANGUAGE plpgsql AS $$
BEGIN
  IF position(a in n) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan: %', left(a, 80); END IF;
  RETURN replace(n, a, b);
END $$;

DO $$
DECLARE d text; n text;
  jenis text := $j$  IF r = 'DEPO' AND m.sj_tujuan IS NOT NULL AND EXISTS (SELECT 1 FROM public.employee_profiles ep WHERE ep.user_id = auth.uid() AND ep.depo_jenis IS NOT NULL AND ep.depo_jenis <> m.sj_tujuan) THEN RAISE EXCEPTION 'Manifest ini untuk PIC %, bukan jenis depo Anda.', m.sj_tujuan; END IF;
$j$;
BEGIN
  -- 1 dan 2: berangkat
  d := pg_get_functiondef('public.manifest_depart'::regproc);
  n := pg_temp._ganti(d, E'  IF m.mode = ''UDARA'' THEN',
    E'  IF r <> ''DEPO'' AND m.pic_user_id IS NOT NULL THEN RAISE EXCEPTION ''Manifest ini sudah diserahkan ke PIC. Hanya PIC yang menekan Berlayar, setelah menerima dan menyortir.''; END IF;\n'
    || E'  IF m.mode = ''UDARA'' THEN');
  n := pg_temp._ganti(n, E'  IF m.pending_to_user IS NOT NULL THEN RAISE EXCEPTION ''Manifest masih menunggu',
    E'  IF m.mode = ''LAUT'' AND m.sj_tujuan = ''CURAH'' AND m.pic_user_id IS NOT NULL AND (coalesce(m.moda_detail->>''tonase'', '''') = '''' OR coalesce(m.moda_detail->>''kapalCurah'', '''') = '''') THEN RAISE EXCEPTION ''Isi nama kapal dan tonase curah dulu, baru Berlayar.''; END IF;\n'
    || E'  IF m.pending_to_user IS NOT NULL THEN RAISE EXCEPTION ''Manifest masih menunggu');
  EXECUTE n;

  -- 4: kunci kontainer vs data pengangkutan Kasir
  d := pg_get_functiondef('public.manifest_update'::regproc);
  n := pg_temp._ganti(d, E'  UPDATE public.manifests SET container_no = nullif(trim(p_container), ''''),',
    E'  IF coalesce(m.moda_detail->>''kunciAt'', '''') <> '''' AND coalesce(trim(p_container), '''') IS DISTINCT FROM coalesce(m.container_no, '''') THEN\n'
    || E'    RAISE EXCEPTION ''Kontainer sudah dikunci PIC, nomornya tidak bisa diubah. Minta PIC membuka kunci dulu (wajib alasan).''; END IF;\n'
    || E'  UPDATE public.manifests SET container_no = nullif(trim(p_container), ''''),');
  EXECUTE n;

  -- 6: jenis PIC saat bongkar selesai
  d := pg_get_functiondef('public.manifest_finish_unload'::regproc);
  n := pg_temp._ganti(d, E'  IF m.status <> ''ARRIVED'' THEN', jenis || E'  IF m.status <> ''ARRIVED'' THEN');
  EXECUTE n;

  -- 6: daftar Masuk menurut jenis PIC
  d := pg_get_functiondef('public.depo_inbound'::regproc);
  n := pg_temp._ganti(d, E'AND (r IN (''SUPER_ADMIN'',''OWNER'') OR m.dest_id = b)',
    E'AND (r IN (''SUPER_ADMIN'',''OWNER'') OR (m.dest_id = b AND (m.sj_tujuan IS NULL OR NOT EXISTS (SELECT 1 FROM public.employee_profiles ep WHERE ep.user_id = auth.uid() AND ep.depo_jenis IS NOT NULL AND ep.depo_jenis <> m.sj_tujuan))))');
  EXECUTE n;

  -- 10: PIC paling sedikit beban
  d := pg_get_functiondef('public.ops_serah_manifest'::regproc);
  n := pg_temp._ganti(d, 'ORDER BY u.full_name LIMIT 1', 'ORDER BY (SELECT count(*) FROM public.manifests mm WHERE mm.pic_user_id = u.id AND mm.status IN (''SEALED'',''IN_TRANSIT'')), u.full_name LIMIT 1');
  EXECUTE n;
  d := pg_get_functiondef('public.ops_tugaskan_driver'::regproc);
  n := pg_temp._ganti(d, 'ORDER BY u.full_name LIMIT 1', 'ORDER BY (SELECT count(*) FROM public.manifests mm WHERE mm.pic_user_id = u.id AND mm.status IN (''SEALED'',''IN_TRANSIT'')), u.full_name LIMIT 1');
  EXECUTE n;
END $$;

-- 3: "Semua lengkap" di tujuan wajib alasan bila masih ada barang yang belum dipindai.
DROP FUNCTION IF EXISTS public.manifest_accept_all(uuid);
CREATE OR REPLACE FUNCTION public.manifest_accept_all(p_id uuid, p_alasan text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; m public.manifests; total int; belum int;
BEGIN
  r := public.require_role(ARRAY['HUB_MANAGER','WAREHOUSE','DEPO']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.dest_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Manifest tidak ditemukan atau bukan untuk gudang Anda.'; END IF;
  IF m.status <> 'ARRIVED' THEN RAISE EXCEPTION 'Manifest belum tiba atau sudah selesai dibongkar.'; END IF;
  IF r = 'DEPO' AND m.sj_tujuan IS NOT NULL AND EXISTS (SELECT 1 FROM public.employee_profiles ep WHERE ep.user_id = auth.uid() AND ep.depo_jenis IS NOT NULL AND ep.depo_jenis <> m.sj_tujuan) THEN RAISE EXCEPTION 'Manifest ini untuk PIC %, bukan jenis depo Anda.', m.sj_tujuan; END IF;
  IF m.pending_to_user IS NOT NULL THEN
    RAISE EXCEPTION 'Manifest sedang dalam proses serah terima. Terima dulu serah terimanya.'; END IF;
  SELECT count(*), count(*) FILTER (WHERE unload_scanned_at IS NULL) INTO total, belum FROM public.manifest_items WHERE manifest_id = p_id;
  IF belum > 0 AND length(btrim(coalesce(p_alasan, ''))) < 10 THEN
    RAISE EXCEPTION 'Ada % barang yang belum dipindai. Isi alasan (minimal 10 huruf) bila memang semua sudah diperiksa langsung, atau pindai barangnya satu per satu.', belum;
  END IF;
  UPDATE public.manifest_items SET unload_scanned_at = coalesce(unload_scanned_at, now()) WHERE manifest_id = p_id;
  UPDATE public.manifests SET unload_method = 'ALL' WHERE id = p_id;
  PERFORM public.log_audit('manifest_accept_all', 'manifests', p_id, NULL, jsonb_build_object('items', total, 'belumDipindai', belum, 'alasan', nullif(btrim(coalesce(p_alasan, '')), '')));
  RETURN jsonb_build_object('scanned', total, 'expected', total);
END $$;
REVOKE ALL ON FUNCTION public.manifest_accept_all(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manifest_accept_all(uuid, text) TO authenticated;

-- 13 dan 1: detail manifest memuat nama PIC supaya layar menampilkan pemegang yang benar dan menyembunyikan Berangkat bagi Ops/MV.
DO $$ DECLARE d text; n text; BEGIN
  d := pg_get_functiondef('public.manifest_get'::regproc);
  n := pg_temp._ganti(d, '''holder'', (SELECT full_name FROM public.users WHERE id = m.holder_user_id),', '''picNama'', (SELECT full_name FROM public.users WHERE id = m.pic_user_id), ''picAda'', m.pic_user_id IS NOT NULL, ''holder'', (SELECT full_name FROM public.users WHERE id = m.holder_user_id),');
  EXECUTE n;
END $$;
