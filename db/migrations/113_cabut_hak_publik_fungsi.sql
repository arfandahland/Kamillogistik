-- 113: Cabut hak panggil PUBLIK/anon dari fungsi internal yang tersisa dari CREATE OR REPLACE tanpa REVOKE.
-- manifest_depart sudah memeriksa peran di dalamnya (anonim hanya mendapat galat), tetapi hak panggil publik tidak perlu ada.
DO $$
DECLARE f record;
BEGIN
  FOR f IN
    SELECT p.oid::regprocedure AS sig FROM pg_proc p
     WHERE p.pronamespace = 'public'::regnamespace AND p.prosecdef
       AND has_function_privilege('anon', p.oid, 'EXECUTE')
       AND p.proname !~ '^(absen_|public_|login_guard_|vendor_link_)' AND p.proname <> 'jadwal_kapal_publik'
  LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon', f.sig);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated', f.sig);
  END LOOP;
END $$;
