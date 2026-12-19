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
  ASSERT (r->>'total')::bigint = 1750000, 'total cabang sendiri: ' || r::text;
  ASSERT jsonb_array_length(r->'items') = 2, 'dua catatan';
END $$;
SELECT t.fails($$select public.pengeluaran_add(current_date + 1, 'BBM', 1000, NULL, 'HARIAN', NULL)$$, 'masa depan');
SELECT t.fails($$select public.pengeluaran_add(current_date, 'BBM', 0, NULL, 'HARIAN', NULL)$$, 'check|jumlah|violates');
SELECT t.as_user(current_setting('t.fb')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  PERFORM public.pengeluaran_add(current_date, 'UPAH_BONGKAR_MUAT', 400000, 'Upah bongkar', 'HARIAN', NULL);
  r := public.pengeluaran_list(current_date - 1, current_date);
  ASSERT (r->>'total')::bigint = 400000, 'cabang lain hanya melihat miliknya: ' || r::text;
END $$;
SELECT t.as_user(current_setting('t.fc')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.pengeluaran_list(current_date - 1, current_date);
  ASSERT (r->>'total')::bigint = 2150000, 'Finance Pusat melihat semua cabang: ' || r::text;
  ASSERT jsonb_array_length(r->'perCabang') = 2, 'ringkasan per cabang';
END $$;
SELECT t.fails($$select public.pengeluaran_add(current_date, 'BBM', 1000, NULL, 'HARIAN', NULL)$$, 'tidak|izin|peran');
SELECT t.as_user(current_setting('t.fa')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.pengeluaran_list(current_date - 1, current_date);
  PERFORM public.pengeluaran_batal((r->'items'->0->>'id')::uuid, 'Salah input jumlah');
  ASSERT (public.pengeluaran_list(current_date - 1, current_date)->>'total')::bigint < 1750000, 'batal mengurangi total';
END $$;
SELECT t.fails($$select public.pengeluaran_batal(gen_random_uuid(), 'x')$$, 'alasan');
RESET ROLE;
