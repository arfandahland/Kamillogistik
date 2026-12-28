\set ON_ERROR_STOP on
-- 243: kesiapan tim dan laporan Kepala Cabang.
RESET ROLE;
SELECT set_config('t.kc', (SELECT id::text FROM users WHERE email = 'kacab.mks@uji.id'), false);
SELECT t.as_user(current_setting('t.kc')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  ASSERT jsonb_typeof(public.kacab_tim_hari_ini()) = 'array', 'daftar tim';
  r := public.kacab_laporan('HARIAN', (now() AT TIME ZONE 'Asia/Makassar')::date);
  ASSERT r->'isi' ? 'omset' AND r->'kirim' = 'null'::jsonb, 'belum dikirim: ' || r::text;
  PERFORM public.kacab_laporan_kirim('HARIAN', (now() AT TIME ZONE 'Asia/Makassar')::date, 'Aman');
  PERFORM public.kacab_laporan_kirim('HARIAN', (now() AT TIME ZONE 'Asia/Makassar')::date, 'Revisi');
  PERFORM public.kacab_laporan_kirim('BULANAN', (now() AT TIME ZONE 'Asia/Makassar')::date, '');
  ASSERT public.kacab_laporan('HARIAN', (now() AT TIME ZONE 'Asia/Makassar')::date)->'kirim'->>'catatan' = 'Revisi', 'kirim ulang menimpa';
END $$;
SELECT t.fails($$select public.kacab_laporan('HARIAN', current_date + 3)$$, 'Tanggal');
SELECT t.fails($$select public.laporan_cabang_masuk()$$, 'izin');
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN ASSERT jsonb_array_length(public.laporan_cabang_masuk()) = 2, 'pusat melihat dua laporan'; END $$;
SELECT t.fails($$select public.kacab_tim_hari_ini()$$, 'izin');
RESET ROLE;
SELECT 'LAPORAN CABANG LOLOS' AS hasil;
