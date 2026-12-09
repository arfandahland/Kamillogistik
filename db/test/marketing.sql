\set ON_ERROR_STOP on
-- 114: Sales Marketing (akun, Kasir memilih marketing per resi, dasbor/laporan/target, batas hak akses).
RESET ROLE;
SELECT set_config('t.jkt', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false),
       set_config('t.mks', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.kj2', (public.owner_create_staff('kasir.mk@uji.id','Kasir Marketing','MITRA_POS',current_setting('t.jkt')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.ma', (public.owner_create_staff('mkt.a@uji.id','Marketing A','MARKETING',current_setting('t.jkt')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.mb', (public.owner_create_staff('mkt.b@uji.id','Marketing B','MARKETING',current_setting('t.jkt')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.fin', (public.owner_create_staff('fin.mk@uji.id','Finance MK','FINANCE',NULL,'Sandi1234'))->>'userId', false);
  PERFORM public.marketing_set_target(current_setting('t.ma')::uuid, NULL, 50000000);
END $$;
-- Kasir memilih marketing; marketing lain belum punya resi
SELECT t.as_user(current_setting('t.kj2')::uuid);
DO $$ DECLARE a jsonb; b jsonb; BEGIN
  ASSERT jsonb_array_length(public.marketing_list()) = 2, 'kasir melihat dua marketing';
  a := public.create_shipment_full(current_setting('t.mks')::uuid,'LAUT','Pelanggan A','0811','Penerima A','0822','Jl. Pettarani No. 1, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Mebel","extra":{"asuransi":false,"packingKayu":"TIDAK_PERLU","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
  b := public.create_shipment_full(current_setting('t.mks')::uuid,'LAUT','Pelanggan B','0811','Penerima B','0822','Jl. Pettarani No. 2, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Mebel","extra":{"asuransi":false,"packingKayu":"TIDAK_PERLU","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
  PERFORM set_config('t.r1', a->>'id', false); PERFORM set_config('t.r2', b->>'id', false);
  PERFORM public.resi_set_marketing(current_setting('t.r1')::uuid, current_setting('t.ma')::uuid);
  PERFORM public.resi_set_marketing(current_setting('t.r2')::uuid, current_setting('t.mb')::uuid);
  ASSERT (public.marketing_nama_resi(ARRAY[current_setting('t.r1')::uuid, current_setting('t.r2')::uuid]))->>current_setting('t.r1') = 'Marketing A', 'nama marketing tampil per resi';
END $$;
SELECT t.fails($$select public.resi_set_marketing(current_setting('t.r1')::uuid, current_setting('t.fin')::uuid)$$, 'Marketing tidak ditemukan');
SELECT t.fails($$select public.marketing_set_target(current_setting('t.ma')::uuid, NULL, 1)$$, 'izin');
-- Marketing A hanya melihat resinya sendiri
SELECT t.as_user(current_setting('t.ma')::uuid);
DO $$ DECLARE d jsonb; BEGIN
  d := public.marketing_dashboard();
  ASSERT (d->>'resi')::int = 1 AND d->>'nama' = 'Marketing A' AND (d->>'target')::bigint = 50000000, 'dasbor marketing A: 1 resi, target 50 juta';
  ASSERT jsonb_array_length(public.marketing_resi_list()) = 1, 'daftar resi marketing A hanya miliknya';
END $$;
SELECT t.fails($$select public.marketing_report()$$, 'izin');
SELECT t.fails($$select public.resi_set_marketing(current_setting('t.r1')::uuid, NULL)$$, 'izin');
DO $$ BEGIN ASSERT public.marketing_dashboard(current_setting('t.mb')::uuid)->>'nama' = 'Marketing A', 'marketing tidak bisa melihat marketing lain (parameter diabaikan)'; END $$;
-- Finance melihat laporan semua marketing; pengaturan target hanya Super Admin
SELECT t.as_user(current_setting('t.fin')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.marketing_report();
  ASSERT jsonb_array_length(r->'baris') = 2, 'laporan memuat dua marketing';
  ASSERT (public.marketing_dashboard(current_setting('t.mb')::uuid)->>'resi')::int = 1, 'finance melihat dasbor marketing B';
END $$;
SELECT t.fails($$select public.marketing_set_target(current_setting('t.ma')::uuid, NULL, 1)$$, 'izin');
RESET ROLE;
