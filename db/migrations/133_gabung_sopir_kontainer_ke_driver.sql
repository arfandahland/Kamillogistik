-- Arahan pemilik (Des 2026): peran Sopir Kontainer digabung ke Driver (satu tipe, banyak akun per cabang).
-- 1) Setiap fungsi yang mengizinkan CONTAINER_DRIVER kini juga mengizinkan DRIVER.
-- 2) Akun CONTAINER_DRIVER yang ada diubah menjadi DRIVER. Nilai CONTAINER_DRIVER tetap sah di CHECK (riwayat lama).
DO $$
DECLARE r record; d text;
BEGIN
  FOR r IN SELECT p.oid, p.proname FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.prokind = 'f'
           AND pg_get_functiondef(p.oid) LIKE '%''CONTAINER_DRIVER''%' AND pg_get_functiondef(p.oid) NOT LIKE '%Akun Sopir tidak dibuat lagi%' LOOP
    d := pg_get_functiondef(r.oid);
    d := replace(d, '<> ''CONTAINER_DRIVER''', 'NOT IN (@@CD@@)');
    d := replace(d, '= ''CONTAINER_DRIVER''', 'IN (@@CD@@)');
    d := replace(d, '''CONTAINER_DRIVER''', '''CONTAINER_DRIVER'',''DRIVER''');
    d := replace(d, '@@CD@@', '''CONTAINER_DRIVER'',''DRIVER''');
    EXECUTE d;
  END LOOP;
END $$;

UPDATE public.employee_profiles SET role = 'DRIVER' WHERE role = 'CONTAINER_DRIVER';
UPDATE public.staff_invites SET role = 'DRIVER' WHERE role = 'CONTAINER_DRIVER';
