\set ON_ERROR_STOP on
-- 231: tarif kendaraan diubah Finance/Super Admin; Kasir membaca yang berlaku hari ini dari cabangnya.
RESET ROLE;
SELECT set_config('t.tk_a', (SELECT branch_id::text FROM public.employee_profiles WHERE user_id='00000000-0000-0000-0000-000000000002'), false);
SELECT set_config('t.tk_b', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.tarif_kendaraan_simpan('KENDARAAN','Motor matic',current_setting('t.tk_a')::uuid,current_setting('t.tk_b')::uuid,1000000)$$, 'izin');
SELECT t.fails($$select public.tarif_kendaraan_daftar()$$, 'izin');
SELECT t.as_user('00000000-0000-0000-0000-0000000000f5');
SELECT t.fails($$select public.tarif_kendaraan_simpan('KENDARAAN','Motor matic',current_setting('t.tk_a')::uuid,current_setting('t.tk_a')::uuid,1000000)$$, 'berbeda');
SELECT t.fails($$select public.tarif_kendaraan_simpan('KENDARAAN','Motor matic',current_setting('t.tk_a')::uuid,current_setting('t.tk_b')::uuid,1000000,'2020-01-01')$$, 'sebelum hari ini');
DO $$ DECLARE a uuid := current_setting('t.tk_a')::uuid; b uuid := current_setting('t.tk_b')::uuid; BEGIN
  PERFORM public.tarif_kendaraan_simpan('KENDARAAN','Motor matic',a,b,1000000);
  PERFORM public.tarif_kendaraan_simpan('KENDARAAN','motor  MATIC',a,b,1100000);  -- tanggal sama: diganti
  PERFORM public.tarif_kendaraan_simpan('KENDARAAN','Motor matic',a,b,1500000,(now() AT TIME ZONE 'Asia/Jakarta')::date + 30);
  PERFORM public.tarif_kendaraan_simpan('ALAT_BERAT','Excavator PC200',a,b,25000000);
  ASSERT jsonb_array_length(public.tarif_kendaraan_daftar()->'tarif') = 3, '231: daftar Finance: ' || (public.tarif_kendaraan_daftar()->'tarif')::text;
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE v jsonb := public.tarif_kendaraan_kasir(); BEGIN
  ASSERT jsonb_array_length(v) = 2 AND EXISTS (SELECT 1 FROM jsonb_array_elements(v) x WHERE x->>'kategori' = 'KENDARAAN' AND (x->>'harga')::bigint = 1100000), '231: Kasir: ' || v::text;
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN PERFORM public.tarif_kendaraan_simpan('ALAT_BERAT','Excavator PC200',current_setting('t.tk_a')::uuid,current_setting('t.tk_b')::uuid,0); END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ BEGIN ASSERT jsonb_array_length(public.tarif_kendaraan_kasir()) = 1, '231: harga 0 menghentikan tipe'; END $$;
RESET ROLE;
