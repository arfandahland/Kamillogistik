-- Kasir mengikat manifest tanpa wajib nomor segel; kosong = otomatis dari kode manifest.
-- Setelah terikat (SEALED) manifest langsung tampil di "Siap berangkat" Kepala Operasional.
DO $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = 'manifest_seal';
  d := replace(d, E'  IF coalesce(length(trim(p_seal)), 0) < 3 THEN RAISE EXCEPTION ''Isi nomor segel (minimal 3 karakter) sebelum menyegel.''; END IF;\n',
                  E'  IF coalesce(length(trim(p_seal)), 0) < 3 THEN p_seal := ''AUTO-'' || m.code; END IF;\n');
  IF d NOT LIKE '%AUTO-%' THEN RAISE EXCEPTION 'pola manifest_seal tidak ditemukan'; END IF;
  EXECUTE d;
END $$;
