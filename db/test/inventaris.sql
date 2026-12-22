\set ON_ERROR_STOP on
-- Inventaris kantor (migrasi 205). Memakai akun dari test pengeluaran (t.fa = keuangan JKT, t.fb = MKS, t.fc = Finance Pusat).
RESET ROLE;
SELECT set_config('t.jkt2', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false), set_config('t.mks2', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.fa', (public.owner_create_staff('keu.jkt.inv@uji.id','Admin Keuangan JKT INV','FINANCE_CABANG',current_setting('t.jkt2')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.fb', (public.owner_create_staff('keu.mks.inv@uji.id','Admin Keuangan MKS INV','FINANCE_CABANG',current_setting('t.mks2')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.fc', (public.owner_create_staff('finpusat.inv@uji.id','Finance Pusat INV','FINANCE',NULL,'Sandi1234'))->>'userId', false);
END $$;
SELECT t.as_user(current_setting('t.fa')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.inventaris_add('Printer Zebra ZD230', 'PRINTER_SCANNER', 2, 'BAIK', 'Loket', 'Budi', 'ZD-001', current_date - 30, 3500000, NULL);
  ASSERT r->>'kode' LIKE 'INV-%-0001', 'kode urut: ' || r::text;
  PERFORM set_config('t.inv1', r->>'id', false);
  r := public.inventaris_add('Laptop Kasir', 'KOMPUTER', 1, 'BAIK', NULL, NULL, NULL, NULL, 8000000, NULL);
  ASSERT r->>'kode' LIKE 'INV-%-0002', 'kode berikutnya';
END $$;
SELECT t.fails($$select public.inventaris_add('X', 'KOMPUTER', 1, 'BAIK', NULL, NULL, NULL, NULL, NULL, NULL)$$, 'violates');
SELECT t.fails($$select public.inventaris_add('Meja', 'PERABOT', 1, 'BAIK', NULL, NULL, NULL, current_date + 2, NULL, NULL)$$, 'masa depan');
DO $$ DECLARE r jsonb; BEGIN
  PERFORM public.inventaris_ubah(current_setting('t.inv1')::uuid, 'PERLU_SERVIS', 'Gudang', 'Budi', 2, 'Kepala cetak kotor');
  r := public.inventaris_list('AKTIF', NULL);
  ASSERT (r->'ringkas'->>'jenis')::int = 2 AND (r->'ringkas'->>'bermasalah')::int = 1, 'ringkasan: ' || r::text;
  ASSERT (r->'ringkas'->>'nilai')::bigint = 3500000*2 + 8000000, 'nilai total: ' || r::text;
END $$;
SELECT t.as_user(current_setting('t.fb')::uuid);
DO $$ BEGIN
  ASSERT (public.inventaris_list('AKTIF', NULL)->'ringkas'->>'jenis')::int = 0, 'cabang lain tidak melihat milik JKT';
END $$;
SELECT t.fails($$select public.inventaris_lepas(current_setting('t.inv1')::uuid, 'HILANG', 'Hilang saat pindahan')$$, 'tidak ditemukan');
SELECT t.as_user(current_setting('t.fc')::uuid);
DO $$ BEGIN
  ASSERT (public.inventaris_list('AKTIF', NULL)->'ringkas'->>'jenis')::int = 2, 'Finance Pusat melihat semua';
END $$;
SELECT t.fails($$select public.inventaris_add('Meja', 'PERABOT', 1, 'BAIK', NULL, NULL, NULL, NULL, NULL, NULL)$$, 'izin');
SELECT t.as_user(current_setting('t.fa')::uuid);
SELECT t.fails($$select public.inventaris_lepas(current_setting('t.inv1')::uuid, 'HILANG', 'x')$$, 'minimal 5');
DO $$ BEGIN
  PERFORM public.inventaris_lepas(current_setting('t.inv1')::uuid, 'RUSAK_BERAT', 'Kepala cetak patah, tidak ekonomis');
  ASSERT (public.inventaris_list('AKTIF', NULL)->'ringkas'->>'jenis')::int = 1, 'yang dilepas keluar dari daftar aktif';
  ASSERT jsonb_array_length(public.inventaris_list('DILEPAS', NULL)->'items') = 1, 'tampil di daftar dilepas';
END $$;
SELECT t.fails($$select public.inventaris_ubah(current_setting('t.inv1')::uuid, 'BAIK', NULL, NULL, 1, NULL)$$, 'sudah dilepas');
RESET ROLE;
SELECT 'INVENTARIS LOLOS' AS hasil;
