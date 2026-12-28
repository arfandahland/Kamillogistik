\set ON_ERROR_STOP on
-- 233: posisi hanya disimpan saat Driver punya tugas; selain Driver ditolak.
RESET ROLE;
SELECT set_config('t.lb', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN PERFORM set_config('t.ld', (public.owner_create_staff('driver.lokasi@uji.id','Driver Lokasi','DRIVER',current_setting('t.lb')::uuid,'Sandi1234'))->>'userId', false); END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.driver_lapor_lokasi(-6.2, 106.8)$$, 'izin');
SELECT t.as_user(current_setting('t.ld')::uuid);
DO $$ BEGIN ASSERT NOT public.driver_lapor_lokasi(-6.2, 106.8), '233: tanpa tugas tidak disimpan'; END $$;
RESET ROLE;
DO $$ BEGIN ASSERT NOT EXISTS (SELECT 1 FROM public.driver_posisi WHERE user_id = current_setting('t.ld')::uuid), '233: tidak ada posisi'; END $$;
UPDATE public.shipments SET pickup_driver_id = current_setting('t.ld')::uuid WHERE id = (SELECT id FROM public.shipments WHERE status = 'CREATED' LIMIT 1);
DO $$ BEGIN ASSERT EXISTS (SELECT 1 FROM public.shipments WHERE pickup_driver_id = current_setting('t.ld')::uuid), '233: data uji perlu satu resi CREATED'; END $$;
SELECT t.as_user(current_setting('t.ld')::uuid);
DO $$ BEGIN ASSERT public.driver_lapor_lokasi(-6.2, 106.8, 12), '233: ada tugas'; END $$;
RESET ROLE;
DO $$ BEGIN ASSERT EXISTS (SELECT 1 FROM public.driver_posisi WHERE user_id = current_setting('t.ld')::uuid AND lat = -6.2), '233: posisi tersimpan'; END $$;
UPDATE public.shipments SET pickup_driver_id = NULL WHERE pickup_driver_id = current_setting('t.ld')::uuid;
-- 234: Kepala Operasional cabang yang sama melihat posisi.
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN PERFORM set_config('t.lo', (public.owner_create_staff('ops.lokasi@uji.id','Ops Lokasi','KEPALA_OPS',current_setting('t.lb')::uuid,'Sandi1234'))->>'userId', false); END $$;
SELECT t.as_user(current_setting('t.lo')::uuid);
DO $$ BEGIN ASSERT public.driver_posisi_list()::text LIKE '%Driver Lokasi%', '234: Kepala Ops melihat posisi'; END $$;
RESET ROLE;
