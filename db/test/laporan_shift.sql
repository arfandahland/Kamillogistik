\set ON_ERROR_STOP on
RESET ROLE;
DO $$
DECLARE n int;
BEGIN
  IF has_function_privilege('anon', 'public.shift_kirim()', 'EXECUTE') THEN RAISE EXCEPTION 'shift_kirim bisa dipanggil anonim'; END IF;
  IF has_function_privilege('authenticated', 'public.shift_rekam_semua()', 'EXECUTE') THEN RAISE EXCEPTION 'shift_rekam_semua tidak boleh dipanggil pengguna'; END IF;
  IF has_table_privilege('authenticated', 'public.laporan_shift', 'SELECT') THEN RAISE EXCEPTION 'tabel laporan_shift terbuka langsung'; END IF;
  PERFORM public.shift_rekam_semua();
  PERFORM public.shift_rekam_semua(); -- idempoten: satu baris per cabang per hari
  SELECT count(*) - count(DISTINCT branch_id) INTO n FROM public.laporan_shift WHERE sumber = 'OTOMATIS';
  IF n <> 0 THEN RAISE EXCEPTION 'laporan ganda per cabang (%)', n; END IF;
END $$;
SELECT 'laporan_shift OK';
DO $$ BEGIN
  IF has_function_privilege('anon', 'public.manifest_curah_set(uuid,text,numeric)', 'EXECUTE') THEN RAISE EXCEPTION 'manifest_curah_set bisa dipanggil anonim'; END IF;
END $$;
SELECT 'curah_set OK';
