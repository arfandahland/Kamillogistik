\set ON_ERROR_STOP on
-- 101 dan 127: penugasan jemput (Kasir/Kepala Operasional menugaskan, Kurir menjalankan, jejak tercatat). Dispatcher ditiadakan.
RESET ROLE;
SELECT set_config('t.sub', (SELECT id::text FROM public.branches_partners WHERE code = 'SUB'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.disp', (public.owner_create_staff('disp.sub@uji.id','Kepala Ops Surabaya','KEPALA_OPS',current_setting('t.sub')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.kur', (public.owner_create_staff('kurir.sub@uji.id','Kurir Surabaya','DRIVER',current_setting('t.sub')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.kur2', (public.owner_create_staff('kurir2.sub@uji.id','Kurir Dua','DRIVER',current_setting('t.sub')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.ksb', (public.owner_create_staff('kasir.jmp@uji.id','Kasir Jemput','MITRA_POS',current_setting('t.sub')::uuid,'Sandi1234'))->>'userId', false);
END $$;
SELECT t.as_anon();
DO $$ BEGIN PERFORM public.public_pickup_request('Rina Wati','081200000777','Surabaya','Jl. Basuki Rahmat 10','Makassar','DARAT','Kardus pakaian',12,NULL,'Telepon dulu'); END $$;
RESET ROLE;
SELECT set_config('t.pk', (SELECT id::text FROM public.pickup_requests ORDER BY created_at DESC LIMIT 1), false);
-- Kepala Operasional: melihat jemputan dan armada, menugaskan; tidak menyentuh resi atau keuangan
SELECT t.as_user(current_setting('t.disp')::uuid);
DO $$ BEGIN
  ASSERT public.staff_pickups() IS NOT NULL, 'kepala ops melihat jemputan';
  ASSERT public.staff_fleet() IS NOT NULL, 'kepala ops melihat armada';
  PERFORM public.staff_pickup_assign(current_setting('t.pk')::uuid, current_setting('t.kur')::uuid, current_date + 1, 'Surabaya Timur', 'Bawa timbangan');
  ASSERT jsonb_array_length(public.staff_pickup_events(current_setting('t.pk')::uuid)) >= 1, 'jejak penugasan tercatat';
END $$;
SELECT t.fails($$select public.staff_pickup_assign(current_setting('t.pk')::uuid, current_setting('t.disp')::uuid, NULL, NULL, NULL)$$, 'kurir');
SELECT t.fails($$select public.create_shipment('jakarta-makassar-port-to-door-kg','A','0811','B','0822','Makassar',1,NULL,NULL,'DROPOFF')$$, 'izin');
SELECT t.fails($$select public.finance_overview()$$, 'izin');
SELECT t.fails($$select public.manifest_create('JKT', 'LAUT', NULL, NULL, NULL, NULL, 'x')$$, 'izin');
-- Kurir hanya melihat tugasnya sendiri dan melapor hasil
SELECT t.as_user(current_setting('t.kur2')::uuid);
DO $$ BEGIN ASSERT jsonb_array_length(public.staff_my_pickups()) = 0, 'kurir lain tidak melihat tugas ini'; END $$;
SELECT t.fails($$select public.staff_pickup_progress(current_setting('t.pk')::uuid, 'DIJEMPUT', NULL)$$, 'bukan milik');
SELECT t.as_user(current_setting('t.kur')::uuid);
DO $$ BEGIN ASSERT jsonb_array_length(public.staff_my_pickups()) = 1, 'kurir melihat tugasnya'; END $$;
SELECT t.fails($$select public.staff_pickup_progress(current_setting('t.pk')::uuid, 'GAGAL', NULL)$$, 'alasan');
DO $$ BEGIN PERFORM public.staff_pickup_progress(current_setting('t.pk')::uuid, 'GAGAL', 'Pelanggan tidak di tempat'); END $$;
-- Kasir menugaskan ulang lalu kurir menjemput
SELECT t.as_user(current_setting('t.ksb')::uuid);
DO $$ BEGIN PERFORM public.staff_pickup_assign(current_setting('t.pk')::uuid, current_setting('t.kur2')::uuid, NULL, 'Surabaya Pusat', NULL); END $$;
SELECT t.as_user(current_setting('t.kur2')::uuid);
DO $$ BEGIN PERFORM public.staff_pickup_progress(current_setting('t.pk')::uuid, 'DIJEMPUT', 'Barang diambil'); END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT status FROM public.pickup_requests WHERE id = current_setting('t.pk')::uuid) = 'DIJEMPUT', 'status akhir dijemput';
  ASSERT (SELECT count(*) FROM public.pickup_events WHERE pickup_id = current_setting('t.pk')::uuid) >= 4, 'semua langkah tercatat';
  ASSERT EXISTS (SELECT 1 FROM public.audit_logs WHERE action = 'pickup_assign' AND entity_id = current_setting('t.pk')::uuid), 'audit penugasan';
END $$;
SELECT t.as_user(current_setting('t.disp')::uuid);
SELECT t.fails($$select public.staff_claims()$$, 'izin');
SELECT t.as_user(current_setting('t.kur')::uuid);
SELECT t.fails($$select public.staff_fleet()$$, 'izin');
RESET ROLE;
-- Peran Dispatcher sudah ditiadakan: akun baru dengan peran itu ditolak
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
SELECT t.fails($$select public.owner_create_staff('disp.lama@uji.id','Dispatcher Lama','DISPATCHER',current_setting('t.sub')::uuid,'Sandi1234')$$, 'tidak dikenal');
RESET ROLE;
SELECT 'dispatcher OK' AS hasil;
