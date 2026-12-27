\set ON_ERROR_STOP on
-- 228: skenario COD di berkas ini meniru data lama (sebelum COD ditutup), jadi penjaganya dimatikan sementara.
RESET ROLE;
ALTER TABLE public.shipments DISABLE TRIGGER trg_tolak_cod;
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
-- 169: sumber pelanggan. Kasir menandai resi sebagai Owner / Marketing / Langsung; penjualan Owner tampil di kartu Pemilik.
SELECT t.as_user(current_setting('t.kj2')::uuid);
SELECT t.fails($$select public.resi_set_sumber(current_setting('t.r1')::uuid, 'LAIN', NULL)$$, 'Pilih sumber pelanggan');
SELECT t.fails($$select public.resi_set_sumber(current_setting('t.r1')::uuid, 'MARKETING', NULL)$$, 'Pilih nama marketing');
SELECT public.resi_set_sumber(current_setting('t.r1')::uuid, 'OWNER', current_setting('t.ma')::uuid);
SELECT public.resi_set_sumber(current_setting('t.r2')::uuid, 'MARKETING', current_setting('t.mb')::uuid);
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT marketing_user_id FROM public.shipments WHERE id = current_setting('t.r1')::uuid) IS NULL, 'resi Owner tidak punya marketing';
  ASSERT (SELECT sumber_pelanggan FROM public.shipments WHERE id = current_setting('t.r2')::uuid) = 'MARKETING', 'sumber marketing tersimpan';
END $$;
SELECT t.as_user(current_setting('t.kj2')::uuid);
SELECT t.fails($$select public.owner_penjualan_owner()$$, 'izin');
SELECT t.as_user(current_setting('t.ma')::uuid);
SELECT t.fails($$select public.resi_set_sumber(current_setting('t.r1')::uuid, 'LANGSUNG', NULL)$$, 'izin');
SELECT t.fails($$select public.owner_penjualan_owner()$$, 'izin');
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ DECLARE o jsonb; BEGIN
  o := public.owner_penjualan_owner();
  ASSERT (o->>'resi')::int = 1, 'kartu Owner menghitung 1 resi sumber Owner';
  ASSERT jsonb_array_length(o->'items') = 1 AND o->'items'->0->>'id' = current_setting('t.r1'), 'daftar memuat resi Owner';
  ASSERT NOT (public.marketing_resi_list(NULL, current_date - 30, current_date + 1, 300)::text LIKE '%' || current_setting('t.r1') || '%'), 'resi Owner tidak muncul di daftar tanpa marketing';
END $$;
SELECT t.as_user(current_setting('t.kj2')::uuid);
DO $$ BEGIN
  PERFORM public.resi_set_sumber(current_setting('t.r1')::uuid, 'LANGSUNG', NULL);
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN ASSERT (public.owner_penjualan_owner()->>'resi')::int = 0, 'resi dipindah ke Langsung keluar dari kartu Owner'; END $$;
-- 170: Kasir mengubah cara bayar resi (Transfer, COD, Tunai)
SELECT t.as_user(current_setting('t.kj2')::uuid);
SELECT t.fails($$select public.resi_set_bayar(current_setting('t.r2')::uuid, 'CEK')$$, 'Pilih cara bayar');
SELECT public.resi_set_bayar(current_setting('t.r2')::uuid, 'TUNAI');
SELECT public.resi_set_bayar(current_setting('t.r2')::uuid, 'COD');
DO $$ BEGIN IF NOT (public.resi_sumber_info(current_setting('t.r2')::uuid) ? 'sumber') THEN RAISE EXCEPTION 'resi_sumber_info salah'; END IF; END $$;
SELECT t.as_user(current_setting('t.ma')::uuid);
SELECT t.fails($$select public.resi_set_bayar(current_setting('t.r2')::uuid, 'TRANSFER')$$, 'izin');
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT extra->>'caraBayar' FROM public.shipments WHERE id = current_setting('t.r2')::uuid) = 'COD', 'cara bayar tersimpan COD'; END $$;
RESET ROLE;
ALTER TABLE public.shipments ENABLE TRIGGER trg_tolak_cod;
