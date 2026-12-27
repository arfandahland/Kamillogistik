\set ON_ERROR_STOP on
-- 228: skenario COD di berkas ini meniru data lama (sebelum COD ditutup), jadi penjaganya dimatikan sementara.
RESET ROLE;
ALTER TABLE public.shipments DISABLE TRIGGER trg_tolak_cod;
-- 110: Kepala Cabang hanya melihat cabangnya sendiri; COD tidak lagi untuk gudang.
RESET ROLE;
SELECT set_config('t.mks', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false),
       set_config('t.sub', (SELECT id::text FROM public.branches_partners WHERE code='SUB'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.kcm', (public.owner_create_staff('kacab.mks@uji.id','Kepala Cabang Makassar','KEPALA_CABANG',current_setting('t.mks')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.kcs', (public.owner_create_staff('kacab.sub@uji.id','Kepala Cabang Surabaya','KEPALA_CABANG',current_setting('t.sub')::uuid,'Sandi1234'))->>'userId', false);
END $$;
SELECT t.fails($$select public.owner_create_staff('kacab.nobranch@uji.id','Tanpa Cabang','KEPALA_CABANG',NULL,'Sandi1234')$$, 'cabang');

-- Resi Jakarta -> Makassar oleh Kasir Jakarta
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim KC','0811','Penerima KC','0822','Jl. Pettarani 1, Makassar',2,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.kcr', a->>'id', false);
END $$;

-- Kepala Cabang Makassar melihat resi menuju cabangnya
SELECT t.as_user(current_setting('t.kcm')::uuid);
DO $$ DECLARE d jsonb; BEGIN
  d := public.kacab_dashboard(30);
  ASSERT d->>'cabang' ILIKE '%Makassar%', 'dasbor memuat nama cabang sendiri: ' || (d->>'cabang');
  ASSERT (d->>'akanTiba')::int >= 1, 'resi menuju Makassar terhitung akan tiba';
  ASSERT jsonb_array_length(d->'tren') = 14, 'tren 14 hari';
  ASSERT public.staff_get_shipment(current_setting('t.kcr')::uuid)->>'resiNo' IS NOT NULL, 'detail resi cabang sendiri terbaca';
  ASSERT jsonb_array_length(public.staff_list_shipments(NULL, NULL, 50)) >= 1, 'daftar resi cabang';
  PERFORM public.hr_hari_ini(NULL);
END $$;
-- tidak boleh mengubah apa pun
SELECT t.fails($$select public.create_shipment('jakarta-makassar-port-to-door-kg','X','0811','Y','0822','Makassar',1,NULL,NULL,'DROPOFF')$$, 'izin');
SELECT t.fails($$select public.cod_collect(current_setting('t.kcr')::uuid, 1000)$$, 'izin');
SELECT t.fails($$select public.shipment_cancel(current_setting('t.kcr')::uuid, 'coba batal')$$, 'izin');
SELECT t.fails($$select public.shipment_revise(current_setting('t.kcr')::uuid, '{"receiver_name":"Baru"}'::jsonb)$$, 'izin');
SELECT t.fails($$select public.owner_dashboard(30)$$, 'izin');
SELECT t.fails($$select public.pks_antrean()$$, 'izin');

-- Kepala Cabang Surabaya tidak melihat resi Jakarta -> Makassar
SELECT t.as_user(current_setting('t.kcs')::uuid);
DO $$ DECLARE d jsonb; BEGIN
  d := public.kacab_dashboard(30);
  ASSERT d->>'cabang' ILIKE '%Surabaya%', 'dasbor Surabaya memuat cabangnya';
END $$;
SELECT t.fails($$select public.staff_get_shipment(current_setting('t.kcr')::uuid)$$, 'tidak');
-- peran lain tidak bisa membuka dasbor Kepala Cabang
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.kacab_dashboard(30)$$, 'izin');

-- COD: Kepala gudang tidak lagi boleh mencatat atau melihat setoran
SELECT t.as_user('00000000-0000-0000-0000-00000000000c');
SELECT t.fails($$select public.cod_list('MENUNGGU')$$, 'izin');
SELECT t.fails($$select public.cod_collect(current_setting('t.kcr')::uuid, 1000)$$, 'izin');
RESET ROLE;
SELECT 'kepala_cabang OK' AS hasil;
RESET ROLE;
ALTER TABLE public.shipments ENABLE TRIGGER trg_tolak_cod;
