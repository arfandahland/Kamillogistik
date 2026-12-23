\set ON_ERROR_STOP on
-- 216: Super Admin tanpa cabang bisa mencatat pengeluaran; Finance dan Kepala cabang bisa melihat manifest.
RESET ROLE;
SELECT set_config('t.jk', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false), set_config('t.mk', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.fi', (public.owner_create_staff('fin.216@uji.id','Finance 216','FINANCE',NULL,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.kc', (public.owner_create_staff('kc.216@uji.id','Kepala Cabang 216','KEPALA_CABANG',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.kc2', (public.owner_create_staff('kc2.216@uji.id','Kepala Cabang SUB','KEPALA_CABANG',current_setting('t.mk')::uuid,'Sandi1234'))->>'userId', false);
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE m jsonb; BEGIN
  m := public.manifest_create('MKS', 'LAUT');
  PERFORM set_config('t.mf', m->>'id', false);
END $$;
SELECT t.as_user(current_setting('t.fi')::uuid);
DO $$ BEGIN ASSERT (public.manifest_get(current_setting('t.mf')::uuid)->>'id') IS NOT NULL, 'Finance melihat manifest'; END $$;
SELECT t.fails($$select public.manifest_cancel(current_setting('t.mf')::uuid)$$, 'izin');
SELECT t.as_user(current_setting('t.kc')::uuid);
DO $$ BEGIN ASSERT (public.manifest_get(current_setting('t.mf')::uuid)->>'id') IS NOT NULL, 'Kepala cabang asal melihat manifest'; END $$;
SELECT t.as_user(current_setting('t.kc2')::uuid);
DO $$ BEGIN ASSERT (public.manifest_get(current_setting('t.mf')::uuid)->>'id') IS NOT NULL, 'Kepala cabang tujuan juga melihat'; END $$;
RESET ROLE;
UPDATE public.employee_profiles SET branch_id = NULL WHERE user_id = '00000000-0000-0000-0000-000000000001';
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ DECLARE a jsonb; BEGIN
  a := public.pengeluaran_add((now() AT TIME ZONE 'Asia/Makassar')::date, 'BBM', 50000, 'Super Admin tanpa cabang', 'HARIAN', NULL);
  ASSERT (a->>'id') IS NOT NULL, 'Super Admin tanpa cabang bisa mencatat pengeluaran';
END $$;
RESET ROLE;
SELECT 'PENYESUAIAN 216 LOLOS' AS hasil;
