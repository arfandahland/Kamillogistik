\set ON_ERROR_STOP on
-- 154: serah SJ ke vendor mitra dan pantauan mitra; HPP hanya MV.
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT pg_get_functiondef('public.manifest_cost_add(uuid,text,bigint,text,text)'::regprocedure)) !~ 'HUB_MANAGER', 'biaya manifest tidak untuk Kepala Gudang';
  ASSERT (SELECT pg_get_functiondef('public.manifest_cost_add(uuid,text,bigint,text,text)'::regprocedure)) !~ 'SUPER_ADMIN', 'biaya manifest tidak untuk Super Admin';
  ASSERT (SELECT pg_get_functiondef('public.manifest_cost_add(uuid,text,bigint,text,text)'::regprocedure)) ~ 'FINANCE', 'biaya manifest untuk Finance dan MV';
  ASSERT (SELECT pg_get_functiondef('public.mv_sj_serah(uuid,text)'::regprocedure)) ~ 'MV', 'mv_sj_serah ada';
  ASSERT (SELECT pg_get_functiondef('public._sj_dari_alokasi()'::regprocedure)) ~ 'SELESAI', 'SJ balik otomatis saat selesai';
  ASSERT (SELECT pg_get_functiondef('public.driver_tugas()'::regprocedure)) ~ 'vendor_id IS NOT NULL', 'resi mitra lepas dari tugas driver';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-00000000000c');   -- kepala gudang: tidak boleh serah SJ
SELECT t.fails($$select public.mv_sj_serah(gen_random_uuid(), 'Budi')$$, 'izin');
SELECT t.fails($$select public.mv_mitra_pantau()$$, 'izin');
RESET ROLE;
SELECT set_config('t.mvp', (SELECT id::text FROM users WHERE email = 'mv.jkt@uji.id'), false);
SELECT t.as_user(current_setting('t.mvp')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.mv_mitra_pantau();
  ASSERT r ? 'counts' AND r ? 'items', 'pantauan mitra mengembalikan hitungan dan daftar';
END $$;
SELECT t.fails($$select public.mv_sj_serah(gen_random_uuid(), 'Budi')$$, 'tidak ditemukan');
RESET ROLE;
SELECT 'pantau_mitra OK' AS hasil;
