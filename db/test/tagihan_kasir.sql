\set ON_ERROR_STOP on
-- 180: Kasir menetapkan tagihan dari berat timbang gudang (dasar terbesar/aktual/volume), biaya lain, PPN 1,1% opsional.
RESET ROLE;
SELECT set_config('t.mks5', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false), set_config('t.jkt5', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.kj5', (public.owner_create_staff('kasir.jkt.tg@uji.id','Kasir JKT TG','MITRA_POS',current_setting('t.jkt5')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.dp5', (public.owner_create_staff('depo.jkt.tg@uji.id','Depo JKT TG','DEPO',current_setting('t.jkt5')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.kk5', (public.owner_create_staff('kasir.mks.tg@uji.id','Kasir MKS TG','MITRA_POS',current_setting('t.mks5')::uuid,'Sandi1234'))->>'userId', false);
END $$;
SELECT t.as_user(current_setting('t.kj5')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.create_shipment_full(current_setting('t.mks5')::uuid,'LAUT','Pengirim Tagih','0811','Penerima Tg','0822','Jl. Pettarani No. 5, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Mebel","extra":{"asuransi":false,"packingKayu":"TIDAK_PERLU","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
  PERFORM set_config('t.s5', r->>'id', false);
END $$;
SELECT t.fails($$select public.resi_set_tagihan(current_setting('t.s5')::uuid,'KG','TERBESAR',10000,'[]'::jsonb,false)$$, 'setelah Kepala Gudang');
RESET ROLE;
SELECT set_config('t.b5', (SELECT barcode FROM public.shipment_items WHERE shipment_id = current_setting('t.s5')::uuid LIMIT 1), false);
UPDATE public.shipments SET status='AT_ORIGIN_HUB' WHERE id = current_setting('t.s5')::uuid;
SELECT t.as_user(current_setting('t.dp5')::uuid);
DO $$ BEGIN PERFORM public.measure_item(current_setting('t.b5'), 80, 100, 100, 100); END $$;
SELECT t.as_user(current_setting('t.kj5')::uuid);
DO $$ DECLARE r jsonb; e jsonb; BEGIN
  r := public.resi_set_tagihan(current_setting('t.s5')::uuid,'KG','TERBESAR',10000,'[{"label":"Packing kayu","amount":150000}]'::jsonb,true);
  e := (public.staff_get_shipment(current_setting('t.s5')::uuid))->'details'->'extra'->'tagihanKasir';
  ASSERT (e->>'qty')::numeric >= 250, 'dasar terbesar memakai berat volume: ' || e::text;
  ASSERT (e->>'ppn')::bigint = round(((e->>'ongkos')::bigint + 150000) * 0.011), 'PPN 1,1%: ' || e::text;
  ASSERT (r->>'total')::bigint = (e->>'ongkos')::bigint + 150000 + (e->>'ppn')::bigint, 'total: ' || r::text;
  r := public.resi_set_tagihan(current_setting('t.s5')::uuid,'KG','AKTUAL',10000,'[]'::jsonb,false);
  ASSERT (r->>'qty')::numeric >= 50 AND (r->>'ppn')::bigint = 0, 'aktual tanpa PPN: ' || r::text;
END $$;
SELECT t.fails($$select public.resi_set_tagihan(current_setting('t.s5')::uuid,'KG','AKTUAL',-1,'[]'::jsonb,false)$$, 'harga');
SELECT t.as_user(current_setting('t.kk5')::uuid);
SELECT t.fails($$select public.resi_set_tagihan(current_setting('t.s5')::uuid,'KG','AKTUAL',10000,'[]'::jsonb,false)$$, 'cabang');
