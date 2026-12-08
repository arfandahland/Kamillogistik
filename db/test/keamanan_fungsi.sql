\set ON_ERROR_STOP on
-- Penjaga keamanan fungsi: semua fungsi SECURITY DEFINER di skema public wajib mengunci search_path
-- dan tidak boleh dapat dipanggil anonim kecuali yang memang publik (daftar putih di bawah).
RESET ROLE;
DO $$
DECLARE tanpa text; anon text;
BEGIN
  SELECT string_agg(p.proname, ', ' ORDER BY p.proname) INTO tanpa
    FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.prosecdef
     AND NOT EXISTS (SELECT 1 FROM unnest(coalesce(p.proconfig, '{}')) c WHERE c LIKE 'search_path=%');
  IF tanpa IS NOT NULL THEN RAISE EXCEPTION 'Fungsi SECURITY DEFINER tanpa search_path terkunci: %', tanpa; END IF;

  SELECT string_agg(p.proname, ', ' ORDER BY p.proname) INTO anon
    FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.prosecdef
     AND has_function_privilege('anon', p.oid, 'EXECUTE')
     AND p.proname !~ '^(absen_|public_|login_guard_|vendor_link_)' AND p.proname <> 'jadwal_kapal_publik';
  IF anon IS NOT NULL THEN RAISE EXCEPTION 'Fungsi SECURITY DEFINER dapat dipanggil anonim padahal bukan fungsi publik: %', anon; END IF;
END $$;
