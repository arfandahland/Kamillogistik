\set ON_ERROR_STOP on
-- 228: skenario COD di berkas ini meniru data lama (sebelum COD ditutup), jadi penjaganya dimatikan sementara.
RESET ROLE;
ALTER TABLE public.shipments DISABLE TRIGGER trg_tolak_cod;
-- Perbaikan temuan audit alur (migrasi 189): batal resi dengan uang loket, COD tanpa invoice, borongan, serah terima ditarik/ditolak, revisi tujuan COD, hapus permanen tidak menghapus pesanan.
RESET ROLE;
SELECT set_config('t.jk', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false), set_config('t.mk', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.ka', (public.owner_create_staff('kasir.jkt.pa@uji.id','Kasir JKT PA','MITRA_POS',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.h1', (public.owner_create_staff('hub1.jkt.pa@uji.id','Hub1 JKT PA','HUB_MANAGER',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.h2', (public.owner_create_staff('hub2.jkt.pa@uji.id','Hub2 JKT PA','HUB_MANAGER',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.dr', (public.owner_create_staff('drv.mks.pa@uji.id','Driver MKS PA','DRIVER',current_setting('t.mk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.fi', (public.owner_create_staff('fin.pa@uji.id','Finance PA','FINANCE',NULL,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.sl', (public.owner_create_staff('sales.jkt.pa@uji.id','Sales JKT PA','CS_SALES',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
END $$;

-- Kasir membuat dua resi: satu biasa (uang loket), satu COD ke Makassar
SELECT t.as_user(current_setting('t.ka')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.create_shipment_full(current_setting('t.mk')::uuid,'LAUT','Budi','0811','Sari','0822','Jl. Perintis No. 1, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Kain","extra":{"asuransi":false,"packingKayu":"TOLAK","rincian":[{"nama":"Kain","qty":1}],"ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
  PERFORM set_config('t.r1', r->>'id', false);
  r := public.create_shipment_full(current_setting('t.mk')::uuid,'LAUT','Budi','0811','Dewi','0833','Jl. Perintis No. 2, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Mesin","extra":{"asuransi":false,"packingKayu":"TOLAK","rincian":[{"nama":"Mesin","qty":1}],"ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"COD"}}'::jsonb);
  PERFORM set_config('t.r2', r->>'id', false);
END $$;

-- #3: uang loket sudah tercatat -> pembatalan ditolak
DO $$ BEGIN PERFORM public.kasir_catat_bayar(current_setting('t.r1')::uuid, 'TUNAI', 100000, NULL, NULL); END $$;
SELECT t.fails($$select public.shipment_cancel(current_setting('t.r1')::uuid, 'salah input')$$, 'sudah tercatat di loket');

-- #13: resi COD tidak boleh dipindah tujuan ke luar Sulawesi Selatan
SELECT t.fails($$select public.shipment_revise(current_setting('t.r2')::uuid, '{"area":{"province":"DKI Jakarta","regency":"Kota Jakarta Pusat","district":"Tanah Abang","village":"Bendungan Hilir","code":"31.71.01.1001"}}'::jsonb, 'pindah')$$, 'COD hanya untuk tujuan yang diantar armada');

-- #9: borongan tanpa data timbang
RESET ROLE;
UPDATE public.shipments SET status = 'SORTED_INVOICED' WHERE id = current_setting('t.r2')::uuid;
SELECT t.as_user(current_setting('t.ka')::uuid);
SELECT t.fails($$select public.resi_set_tagihan(current_setting('t.r2')::uuid, 'KG', 'TERBESAR', 3000, '[]'::jsonb, false)$$, 'pilih Borongan');
DO $$ DECLARE r jsonb; BEGIN
  r := public.resi_set_tagihan(current_setting('t.r2')::uuid, 'BORONGAN', NULL, 1500000, '[]'::jsonb, false);
  ASSERT (r->>'total')::bigint = 1500000, 'borongan: ' || r::text;
END $$;

-- #5/#11: COD dicatat kurir sebelum invoice ada; Finance baru bisa konfirmasi setelah invoice terbit
RESET ROLE;
UPDATE public.shipments SET current_holder_user_id = current_setting('t.dr')::uuid WHERE id = current_setting('t.r2')::uuid;
SELECT t.as_user(current_setting('t.dr')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.cod_collect(current_setting('t.r2')::uuid, 400000, 'diterima di rumah');
  ASSERT r->>'status' = 'MENUNGGU' AND (r->>'menungguInvoice')::boolean, 'cod tanpa invoice: ' || r::text;
  PERFORM set_config('t.cod', r->>'id', false);
END $$;
SELECT t.as_user(current_setting('t.ka')::uuid);
SELECT t.fails($$select public.shipment_cancel(current_setting('t.r2')::uuid, 'batal')$$, 'menunggu konfirmasi');
SELECT t.as_user(current_setting('t.fi')::uuid);
DO $$ DECLARE l jsonb; u jsonb; BEGIN
  l := public.cod_list('MENUNGGU');
  ASSERT jsonb_array_length(l) = 1 AND l->0->>'invoiceNo' IS NULL, 'setoran tanpa invoice tetap tampil: ' || l::text;
  u := public.invoice_unbilled(NULL, NULL, 100);
  ASSERT (SELECT (x->>'codMenunggu')::boolean FROM jsonb_array_elements(u) x WHERE x->>'shipmentId' = current_setting('t.r2')) , 'tanda COD menunggu di antrean Finance';
END $$;
SELECT t.fails($$select public.cod_confirm(current_setting('t.cod')::uuid, NULL, NULL)$$, 'belum punya invoice aktif');
DO $$ DECLARE inv jsonb; r jsonb; BEGIN
  inv := public.invoice_issue(current_setting('t.r2')::uuid, 'BORONGAN', 1, 1500000, '[]'::jsonb, NULL, NULL);
  -- terbit ulang (invoice lama void): setoran COD menunggu tetap bisa dikonfirmasi pada invoice baru
  inv := public.invoice_issue(current_setting('t.r2')::uuid, 'BORONGAN', 1, 1500000, '[]'::jsonb, NULL, NULL);
  r := public.cod_confirm(current_setting('t.cod')::uuid, NULL, NULL);
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT status FROM public.cod_collections WHERE id = current_setting('t.cod')::uuid) = 'DITERIMA', 'COD diterima pada invoice aktif'; END $$;

-- #6: serah terima ditolak penerima / ditarik pemberi
RESET ROLE;
DO $$ DECLARE i uuid; BEGIN
  INSERT INTO public.handover_events(shipment_id, from_user_id, to_user_id) VALUES (current_setting('t.r1')::uuid, current_setting('t.h1')::uuid, current_setting('t.h2')::uuid) RETURNING id INTO i;
  PERFORM set_config('t.hv', i::text, false);
END $$;
SELECT t.as_user(current_setting('t.dr')::uuid);
SELECT t.fails($$select public.handover_batal(current_setting('t.hv')::uuid, 'bukan urusan saya')$$, 'Hanya pemberi');
SELECT t.as_user(current_setting('t.h2')::uuid);
SELECT t.fails($$select public.handover_batal(current_setting('t.hv')::uuid, 'x')$$, 'alasan');
DO $$ BEGIN
  ASSERT public.handover_batal(current_setting('t.hv')::uuid, 'salah orang')->>'state' = 'DITOLAK', 'penerima menolak';
END $$;
RESET ROLE;
DO $$ DECLARE i uuid; BEGIN INSERT INTO public.handover_events(shipment_id, from_user_id, to_user_id) VALUES (current_setting('t.r1')::uuid, current_setting('t.h1')::uuid, current_setting('t.h2')::uuid) RETURNING id INTO i; PERFORM set_config('t.hv', i::text, false); END $$;
SELECT t.as_user(current_setting('t.h1')::uuid);
DO $$ BEGIN
  ASSERT jsonb_array_length(public.my_outgoing_handovers()) = 1, 'pemberi melihat serah terima keluar';
  ASSERT public.handover_batal(current_setting('t.hv')::uuid, 'tarik kembali')->>'state' = 'DIBATALKAN', 'pemberi menarik';
  ASSERT jsonb_array_length(public.my_outgoing_handovers()) = 0, 'tidak ada lagi yang menunggu';
END $$;

-- #7 dan #14: koli terhitung, dan hapus permanen resi tidak menghapus pesanan induk
SELECT t.as_user(current_setting('t.sl')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.sales_intake_create('Budi','081234567891','Jl. A 1 Jakarta','Siti','081234567890','Jl. B 2 Makassar','Makassar','Kain 3 koli',3);
  PERFORM set_config('t.in', r->>'id', false);
END $$;
SELECT t.as_user(current_setting('t.ka')::uuid);
DO $$ DECLARE it jsonb; BEGIN
  PERFORM public.depo_intake_set(current_setting('t.in')::uuid, 'AMBIL', NULL, NULL);
  PERFORM public.depo_intake_set(current_setting('t.in')::uuid, 'RESI', current_setting('t.r1')::uuid, NULL);
  it := (SELECT x FROM jsonb_array_elements(public.depo_intake_list('RESI_DIBUAT')->'items') x WHERE x->>'id' = current_setting('t.in'));
  ASSERT (it->>'koliResi')::int = 1, 'koli terhitung: ' || it::text;
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN PERFORM public.shipment_delete_many(ARRAY[current_setting('t.r1')::uuid], 'uji hapus permanen'); END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT EXISTS (SELECT 1 FROM public.depo_intakes WHERE id = current_setting('t.in')::uuid AND shipment_id IS NULL), 'pesanan induk tetap ada, tautan dilepas';
  ASSERT NOT EXISTS (SELECT 1 FROM public.shipments WHERE id = current_setting('t.r1')::uuid), 'resi terhapus';
END $$;
RESET ROLE;
ALTER TABLE public.shipments ENABLE TRIGGER trg_tolak_cod;
\echo 'PERBAIKAN AUDIT LOLOS'
