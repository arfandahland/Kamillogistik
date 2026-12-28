\set ON_ERROR_STOP on
-- Pengeluaran cabang (migrasi 175): Admin Keuangan Cabang mencatat, Finance Pusat dan Pemilik melihat semua, batal wajib alasan.
RESET ROLE;
SELECT set_config('t.jkt2', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false), set_config('t.mks2', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.fa', (public.owner_create_staff('keu.jkt.pg@uji.id','Admin Keuangan JKT PG','FINANCE_CABANG',current_setting('t.jkt2')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.fb', (public.owner_create_staff('keu.mks.pg@uji.id','Admin Keuangan MKS PG','FINANCE_CABANG',current_setting('t.mks2')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.fc', (public.owner_create_staff('finpusat.pg@uji.id','Finance Pusat PG','FINANCE',NULL,'Sandi1234'))->>'userId', false);
END $$;
SELECT t.as_user(current_setting('t.fa')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  PERFORM public.pengeluaran_add(current_date, 'BBM', 250000, 'Bensin mobil box', 'HARIAN', NULL);
  PERFORM public.pengeluaran_add(current_date, 'LISTRIK_AIR_INTERNET', 1500000, 'Listrik gudang', 'BULANAN', NULL);
  r := public.pengeluaran_list(current_date - 1, current_date);
  ASSERT (r->>'total')::bigint = 0, '237: belum disetujui tidak dihitung: ' || r::text;
  ASSERT r->'items'->0->>'status' = 'MENUNGGU', '237: menunggu persetujuan';
END $$;
SELECT t.fails($$select public.pengeluaran_putuskan(gen_random_uuid(), true)$$, 'izin');
SELECT t.as_user(current_setting('t.fc')::uuid);
DO $$ DECLARE r jsonb; i jsonb; BEGIN
  r := public.pengeluaran_menunggu();
  ASSERT jsonb_array_length(r) = 2, '237: dua pengajuan: ' || r::text;
  FOR i IN SELECT * FROM jsonb_array_elements(r) LOOP PERFORM public.pengeluaran_putuskan((i->>'id')::uuid, true); END LOOP;
END $$;
SELECT t.as_user(current_setting('t.fa')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.pengeluaran_list(current_date - 1, current_date);
  ASSERT (r->>'total')::bigint = 1750000, 'total cabang sendiri: ' || r::text;
  ASSERT jsonb_array_length(r->'items') = 2, 'dua catatan';
END $$;
SELECT t.fails($$select public.pengeluaran_add(current_date + 1, 'BBM', 1000, NULL, 'HARIAN', NULL)$$, 'masa depan');
SELECT t.fails($$select public.pengeluaran_add(current_date, 'BBM', 0, NULL, 'HARIAN', NULL)$$, 'violates');
SELECT t.as_user(current_setting('t.fb')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  PERFORM public.pengeluaran_add(current_date, 'UPAH_BONGKAR_MUAT', 400000, 'Upah bongkar', 'HARIAN', NULL, 'Pak Rudi (borongan)', NULL, 'TUNAI', 0, NULL);
  r := public.pengeluaran_list(current_date - 1, current_date);
  ASSERT jsonb_array_length(r->'items') = 1, 'cabang lain hanya melihat miliknya: ' || r::text;
END $$;
SELECT t.as_user(current_setting('t.fc')::uuid);
SELECT t.fails(format('select public.pengeluaran_putuskan(%L, false, %L)', (public.pengeluaran_menunggu()->0->>'id'), 'x'), 'alasan');
SELECT public.pengeluaran_putuskan((public.pengeluaran_menunggu()->0->>'id')::uuid, true);
DO $$ DECLARE r jsonb; BEGIN
  r := public.pengeluaran_list(current_date - 1, current_date);
  ASSERT (r->>'total')::bigint = 2150000, 'Finance Pusat melihat semua cabang: ' || r::text;
  ASSERT jsonb_array_length(r->'perCabang') = 2, 'ringkasan per cabang';
END $$;
SELECT t.fails($$select public.pengeluaran_add(current_date, 'BBM', 1000, NULL, 'HARIAN', NULL)$$, 'izin');
SELECT t.as_user(current_setting('t.fa')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.pengeluaran_list(current_date - 1, current_date);
  BEGIN PERFORM public.pengeluaran_batal((r->'items'->0->>'id')::uuid, 'Salah input jumlah'); RAISE EXCEPTION 'harus ditolak';
  EXCEPTION WHEN others THEN ASSERT sqlerrm LIKE '%tidak ditemukan%', '237: yang sudah disetujui tidak bisa dibatalkan cabang: ' || sqlerrm; END;
  PERFORM public.pengeluaran_add(current_date, 'BBM', 99000, NULL, 'HARIAN', NULL);
  r := public.pengeluaran_list(current_date - 1, current_date);
  PERFORM public.pengeluaran_batal((SELECT (x->>'id')::uuid FROM jsonb_array_elements(r->'items') x WHERE x->>'status' = 'MENUNGGU'), 'Salah input jumlah');
END $$;
SELECT t.fails($$select public.pengeluaran_batal(gen_random_uuid(), 'x')$$, 'alasan');
RESET ROLE;
-- Detail pengeluaran (migrasi 204)
SELECT t.as_user(current_setting('t.fa')::uuid);
SELECT t.fails($$select public.pengeluaran_add(current_date, 'SEWA', 5000000, NULL, 'BULANAN', NULL)$$, 'penerima pembayaran');
SELECT t.fails($$select public.pengeluaran_add(current_date, 'BBM', 100000, NULL, 'HARIAN', NULL, NULL, NULL, 'KARTU', 0, NULL)$$, 'Cara bayar');
SELECT t.fails($$select public.pengeluaran_add(current_date, 'BBM', 100000, NULL, 'HARIAN', NULL, NULL, NULL, 'TUNAI', 200000, NULL)$$, 'PPN');
DO $$ DECLARE r jsonb; BEGIN
  PERFORM public.pengeluaran_add(current_date, 'SEWA', 5550000, 'Sewa gudang Des', 'BULANAN', NULL, 'PT Gudang Maju', 'INV-8812', 'TRANSFER', 550000, 'Gudang Daan Mogot');
  PERFORM set_config('t.sewa', (SELECT x->>'id' FROM jsonb_array_elements(public.pengeluaran_list(current_date - 1, current_date)->'items') x WHERE x->>'status' = 'MENUNGGU'), false);
  r := public.pengeluaran_list(current_date - 1, current_date);
  ASSERT r->'items' @> '[{"vendor":"PT Gudang Maju","noNota":"INV-8812","caraBayar":"TRANSFER","ppn":550000,"acuan":"Gudang Daan Mogot"}]'::jsonb, 'detail tersimpan dan tampil: ' || r::text;
END $$;
RESET ROLE;
-- Rekap pajak: PPN masukan dari pengeluaran (migrasi 206)
SELECT t.as_user(current_setting('t.fc')::uuid);
SELECT public.pengeluaran_putuskan(current_setting('t.sewa')::uuid, true);
DO $$ DECLARE j jsonb; BEGIN
  j := public.finance_pajak_rekap(current_date - 1, current_date);
  ASSERT (j->'masukan'->>'ppn')::bigint = 550000, 'PPN masukan: ' || j::text;
  ASSERT (j->'labaRugi'->>'pengeluaran')::bigint > 5000000, 'pengeluaran masuk laba rugi: ' || j::text;
END $$;
RESET ROLE;
SELECT 'PENGELUARAN DETAIL LOLOS' AS hasil;
