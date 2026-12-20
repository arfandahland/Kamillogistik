\set ON_ERROR_STOP on
-- Pesanan Sales ke Kasir (migrasi 179): wajib lengkap, masuk antrean Kasir cabang yang sama, tidak terlihat cabang lain; resi tanpa nama pengirim (178).
RESET ROLE;
SELECT set_config('t.jkt3', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false), set_config('t.mks3', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.sl', (public.owner_create_staff('sales.jkt.ps@uji.id','Sales JKT PS','CS_SALES',current_setting('t.jkt3')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.ks', (public.owner_create_staff('kasir.jkt.ps@uji.id','Kasir JKT PS','MITRA_POS',current_setting('t.jkt3')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.km', (public.owner_create_staff('kasir.mks.ps@uji.id','Kasir MKS PS','MITRA_POS',current_setting('t.mks3')::uuid,'Sandi1234'))->>'userId', false);
END $$;
SELECT t.as_user(current_setting('t.sl')::uuid);
SELECT t.fails($$select public.sales_intake_create('Budi','0812','Jl. A 1','Siti','081234567890','Jl. B 2','Makassar','Kain',5)$$, 'HP pengirim');
SELECT t.fails($$select public.sales_intake_create('Budi','081234567891','Jl. A 1','Siti','081234567890','','Makassar','Kain',5)$$, 'alamat penerima');
SELECT t.fails($$select public.sales_intake_create('Budi','081234567891','Jl. A 1','Siti','081234567890','Jl. B 2','Makassar','Kain',0)$$, 'Jumlah koli');
DO $$ DECLARE r jsonb; BEGIN
  r := public.sales_intake_create('Budi','081234567891','Jl. A 1 Jakarta','Siti','081234567890','Jl. B 2 Makassar','Makassar','Kain 5 koli',5, 120, 'urgent');
  PERFORM set_config('t.in', r->>'id', false);
  ASSERT (r->>'code') LIKE 'SL-%', 'kode SL: ' || r::text;
  r := public.depo_intake_list('BARU');
  ASSERT jsonb_array_length(r->'items') = 1 AND r->'items'->0->>'sumber' = 'SALES', 'sales melihat miliknya: ' || r::text;
END $$;
SELECT t.as_user(current_setting('t.ks')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.depo_intake_list('BARU');
  ASSERT jsonb_array_length(r->'items') = 1 AND (r->'items'->0->>'qty')::int = 5 AND r->'items'->0->>'alamatPenerima' = 'Jl. B 2 Makassar', 'kasir cabang sama melihat: ' || r::text;
  PERFORM public.depo_intake_set(current_setting('t.in')::uuid, 'AMBIL', NULL, NULL);
END $$;
SELECT t.as_user(current_setting('t.km')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.depo_intake_list('BARU');
  ASSERT jsonb_array_length(r->'items') = 0, 'kasir cabang lain tidak melihat: ' || r::text;
END $$;
SELECT t.fails($$select public.sales_intake_create('Budi','081234567891','Jl. A 1 Jakarta','Siti','081234567890','Jl. B 2','Makassar','Kain',2)$$, 'izin');
SELECT t.as_user(current_setting('t.sl')::uuid);
SELECT t.fails($$select public.depo_intake_set(current_setting('t.in')::uuid, 'AMBIL', NULL, NULL)$$, 'Kasir');

-- 187: satu pesanan boleh punya banyak resi; satu resi hanya milik satu pesanan; yang dibatalkan tertutup
SELECT t.as_user(current_setting('t.ks')::uuid);
DO $$ DECLARE r jsonb; r2 jsonb; r3 jsonb; it jsonb; BEGIN
  PERFORM public.depo_intake_set(current_setting('t.in')::uuid, 'AMBIL', NULL, NULL);
  r := public.create_shipment_full(current_setting('t.mks3')::uuid,'LAUT','Budi','0811','Sari','0822','Jl. Perintis No. 1, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Kain","extra":{"asuransi":false,"packingKayu":"TOLAK","rincian":[{"nama":"Kain","qty":1}],"ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
  r2 := public.create_shipment_full(current_setting('t.mks3')::uuid,'LAUT','Budi','0811','Dewi','0833','Jl. Perintis No. 2, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Kain","extra":{"asuransi":false,"packingKayu":"TOLAK","rincian":[{"nama":"Kain","qty":1}],"ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
  PERFORM public.depo_intake_set(current_setting('t.in')::uuid, 'RESI', (r->>'id')::uuid, NULL);
  PERFORM public.depo_intake_set(current_setting('t.in')::uuid, 'RESI', (r2->>'id')::uuid, NULL);
  PERFORM public.depo_intake_set(current_setting('t.in')::uuid, 'RESI', (r2->>'id')::uuid, NULL); -- ulang tidak menggandakan
  it := (SELECT x FROM jsonb_array_elements(public.depo_intake_list('RESI_DIBUAT')->'items') x WHERE x->>'id' = current_setting('t.in'));
  ASSERT it->>'status' = 'RESI_DIBUAT' AND jsonb_array_length(it->'resiSemua') = 2, 'dua resi pada satu pesanan: ' || it::text;
  ASSERT (it->>'shipmentId')::uuid = (r->>'id')::uuid, 'resi pertama tetap jadi resi utama';
  PERFORM set_config('t.r2', r2->>'id', false);
END $$;
SELECT t.fails($$select public.depo_intake_set(current_setting('t.in')::uuid, 'BATAL', NULL, 'salah')$$, 'sudah selesai');
