\set ON_ERROR_STOP on
-- 112: resi dengan cara masuk "dijemput" otomatis menjadi tugas driver cabang pengirim; driver bisa mengambil/melepas tugas.
RESET ROLE;
SELECT set_config('t.b_mks', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false);
SELECT set_config('t.b_kasir', (SELECT branch_id::text FROM public.employee_profiles WHERE user_id='00000000-0000-0000-0000-000000000002'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.dr1', (public.owner_create_staff('driver1.td@uji.id','Driver Satu','DRIVER',current_setting('t.b_kasir')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.dr2', (public.owner_create_staff('driver2.td@uji.id','Driver Dua','DRIVER',current_setting('t.b_kasir')::uuid,'Sandi1234'))->>'userId', false);
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE r jsonb; BEGIN
  r := public.create_shipment_full(current_setting('t.b_mks')::uuid,'LAUT','Pengirim Tugas','0811','Penerima Tugas','0822','Jl. Perintis No. 1, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'PICKUP', 'Jl. Jemput No. 5', NULL, NULL,
    '{"contents":"Mesin tugas","extra":{"asuransi":false,"packingKayu":"TOLAK","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER","jadwalJemput":"2026-12-20","waktuJemput":"PAGI","rincian":[{"nama":"Mesin","qty":1}]}}'::jsonb);
  PERFORM set_config('t.rt', r->>'id', false);
  r := public.create_shipment_full(current_setting('t.b_mks')::uuid,'LAUT','Pengirim Antar','0811','Penerima Antar','0822','Jl. Perintis No. 1, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Mesin antar","extra":{"asuransi":false,"packingKayu":"TOLAK","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER","rincian":[{"nama":"Mesin","qty":1}]}}'::jsonb);
  PERFORM set_config('t.rd', r->>'id', false);
END $$;
-- Kasir bukan driver
SELECT t.fails($$select public.driver_tugas()$$, 'izin');
-- Driver 1 melihat tugas jemput otomatis (hanya yang PICKUP)
SELECT t.as_user(current_setting('t.dr1')::uuid);
DO $$ DECLARE d jsonb; BEGIN
  d := public.driver_tugas();
  ASSERT EXISTS (SELECT 1 FROM jsonb_array_elements(d->'jemput') x WHERE x->>'id' = current_setting('t.rt')), 'resi jemput otomatis jadi tugas: ' || d::text;
  ASSERT NOT EXISTS (SELECT 1 FROM jsonb_array_elements(d->'jemput') x WHERE x->>'id' = current_setting('t.rd')), 'resi diantar sendiri bukan tugas jemput';
  ASSERT (SELECT x->>'alamat' FROM jsonb_array_elements(d->'jemput') x WHERE x->>'id' = current_setting('t.rt')) = 'Jl. Jemput No. 5', 'alamat jemput terbawa';
  ASSERT (SELECT x->>'jadwal' FROM jsonb_array_elements(d->'jemput') x WHERE x->>'id' = current_setting('t.rt')) = '2026-12-20', 'jadwal terbawa';
  PERFORM public.driver_ambil_jemput(current_setting('t.rt')::uuid);
  ASSERT (SELECT (x->>'saya')::boolean FROM jsonb_array_elements(public.driver_tugas()->'jemput') x WHERE x->>'id' = current_setting('t.rt')), 'tugas diambil driver 1';
END $$;
-- Driver 2 tidak melihat tugas yang sudah diambil dan tidak bisa merebutnya
SELECT t.as_user(current_setting('t.dr2')::uuid);
DO $$ BEGIN
  ASSERT NOT EXISTS (SELECT 1 FROM jsonb_array_elements(public.driver_tugas()->'jemput') x WHERE x->>'id' = current_setting('t.rt')), 'tugas yang diambil driver lain tersembunyi';
END $$;
SELECT t.fails($$select public.driver_ambil_jemput(current_setting('t.rt')::uuid)$$, 'driver lain');
SELECT t.fails($$select public.driver_ambil_jemput(current_setting('t.rt')::uuid, false)$$, 'bukan milik');
-- Driver 1 melepas, driver 2 kini melihatnya lagi
SELECT t.as_user(current_setting('t.dr1')::uuid);
DO $$ BEGIN PERFORM public.driver_ambil_jemput(current_setting('t.rt')::uuid, false); END $$;
SELECT t.as_user(current_setting('t.dr2')::uuid);
DO $$ BEGIN
  ASSERT EXISTS (SELECT 1 FROM jsonb_array_elements(public.driver_tugas()->'jemput') x WHERE x->>'id' = current_setting('t.rt')), 'tugas dilepas kembali ke antrean';
END $$;
SELECT t.fails($$select public.driver_ambil_jemput(current_setting('t.rd')::uuid)$$, 'tidak perlu dijemput');
