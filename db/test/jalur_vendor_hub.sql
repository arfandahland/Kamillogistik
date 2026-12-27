\set ON_ERROR_STOP on
-- Jalur nyata: barang dari Jakarta ke kota Sulawesi (stand-in: Ternate Leg, hub Makassar) lewat Makassar, diteruskan ke vendor PKS,
-- dikendalikan MV Makassar: surat jalan ke vendor, status berangkat/tiba, foto penerima, SJ balik diterima MV.
RESET ROLE;
SELECT set_config('t.jk', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false), set_config('t.mk', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false), set_config('t.tl', (SELECT id::text FROM public.branches_partners WHERE code='TTL'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.kj', (public.owner_create_staff('kasir.jv@uji.id','Kasir JV','MITRA_POS',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.km', (public.owner_create_staff('kasir.mks.jv@uji.id','Kasir MKS JV','MITRA_POS',current_setting('t.mk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.mj', (public.owner_create_staff('mv.jkt.jv@uji.id','MV JKT JV','MV',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.mm', (public.owner_create_staff('mv.mks.jv@uji.id','MV MKS JV','MV',current_setting('t.mk')::uuid,'Sandi1234'))->>'userId', false);
END $$;
SELECT t.as_user(current_setting('t.mm')::uuid);
DO $$ BEGIN PERFORM set_config('t.vk', (public.mv_vendor_save(NULL,'PT Vendor PKS Hub','LAUT','Pak V','081234567891',NULL,'Makassar',NULL,NULL,NULL))->>'id', false); END $$;
SELECT t.as_user(current_setting('t.kj')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.create_shipment_full(current_setting('t.tl')::uuid,'LAUT','Pengirim JV','0811','Penerima Sulawesi','0822','Jl. Sudirman No. 3','{"province":"Gorontalo","regency":"Kota Gorontalo","district":"Kota Barat","village":"Buladu","code":"75.71.01.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Kain","extra":{"asuransi":false,"packingKayu":"TOLAK","rincian":[{"nama":"Kain","qty":1}],"ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":true,"caraBayar":"TRANSFER"}}'::jsonb);
  PERFORM set_config('t.rs', r->>'id', false);
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT dest_id = current_setting('t.tl')::uuid FROM shipments WHERE id = current_setting('t.rs')::uuid), 'resi dari Jakarta langsung bertujuan kota Sulawesi'; END $$;
-- siap muat, lalu Kasir Jakarta memasukkannya ke manifest menuju Makassar (hub transit), bukan langsung ke kota akhir
UPDATE shipments SET status = 'SORTED_INVOICED', origin_qc_status = 'LOLOS' WHERE id = current_setting('t.rs')::uuid;
SELECT set_config('t.nr', (SELECT resi_no FROM shipments WHERE id = current_setting('t.rs')::uuid), false);
SELECT t.as_user(current_setting('t.kj')::uuid);
DO $$ DECLARE m jsonb; BEGIN
  m := public.manifest_create('MKS', 'LAUT');
  PERFORM public.manifest_add((m->>'id')::uuid, current_setting('t.nr'));
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT dest_id = current_setting('t.mk')::uuid AND final_dest_id = current_setting('t.tl')::uuid FROM shipments WHERE id = current_setting('t.rs')::uuid), 'lewat Makassar: tujuan sementara Makassar, tujuan akhir kota Sulawesi'; END $$;
-- barang tiba dan dibongkar di Makassar
UPDATE shipments SET status = 'AT_DEST_HUB' WHERE id = current_setting('t.rs')::uuid;
SELECT t.as_user(current_setting('t.km')::uuid);
DO $$ BEGIN PERFORM public.shipment_forward(current_setting('t.rs')::uuid, current_setting('t.tl')::uuid, 'LAUT', 'Diteruskan ke vendor PKS'); END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT dest_id = current_setting('t.tl')::uuid AND leg_from_id = current_setting('t.mk')::uuid FROM shipments WHERE id = current_setting('t.rs')::uuid), 'diteruskan: leg dari Makassar ke kota akhir'; END $$;
-- MV Makassar mengalokasikan leg ke vendor
SELECT t.as_user(current_setting('t.mm')::uuid);
SELECT t.bayar();  -- 228: lunas dulu sebelum barang keluar
DO $$ DECLARE a jsonb; BEGIN
  a := public.mv_alloc_add_leg(current_setting('t.rs')::uuid, current_setting('t.vk')::uuid, false, 'Vendor sesuai PKS');
  PERFORM set_config('t.al', a->>'id', false);
  PERFORM public.mv_sj_serah(current_setting('t.al')::uuid, 'Sopir Vendor');
  PERFORM public.mv_alloc_status(current_setting('t.al')::uuid, 'TIBA');
  PERFORM public.mv_selesai_terima(current_setting('t.al')::uuid, 'Penerima Sulawesi', 'data:image/jpeg;base64,/9j/4AAQSkZJRg==', 'Diterima baik');
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT status FROM shipments WHERE id = current_setting('t.rs')::uuid) = 'DELIVERED', 'resi selesai dikirim lewat MV';
  ASSERT EXISTS (SELECT 1 FROM proof_of_deliveries WHERE shipment_id = current_setting('t.rs')::uuid), 'bukti terima tercatat';
  ASSERT EXISTS (SELECT 1 FROM sj_returns WHERE shipment_id = current_setting('t.rs')::uuid), 'SJ balik muncul otomatis';
  PERFORM set_config('t.sj', (SELECT id::text FROM sj_returns WHERE shipment_id = current_setting('t.rs')::uuid LIMIT 1), false);
END $$;
SELECT t.as_user(current_setting('t.mm')::uuid);
DO $$ BEGIN PERFORM public.mv_sj_receive(ARRAY[current_setting('t.sj')::uuid], 'Sopir Vendor', NULL, NULL); END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT status FROM sj_returns WHERE id = current_setting('t.sj')::uuid) = 'DITERIMA_MV', 'SJ balik diterima MV'; END $$;
-- 211: MV Makassar mengunggah lembar BAST bertanda tangan; MV Jakarta (tidak memegang alokasi leg ini) tetap tidak boleh, Kasir bukan asal juga tidak.
SELECT t.as_user(current_setting('t.mm')::uuid);
DO $$ BEGIN PERFORM public.pod_lembar_simpan(current_setting('t.rs')::uuid, 'data:image/jpeg;base64,/9j/4AAQSkZJRg=='); END $$;
DO $$ BEGIN ASSERT (public.pod_lembar_info(current_setting('t.rs')::uuid)->>'ada')::boolean, 'lembar BAST tercatat oleh MV'; END $$;
SELECT t.as_user(current_setting('t.kj')::uuid);
DO $$ BEGIN ASSERT (public.pod_lembar_info(current_setting('t.rs')::uuid)->>'ada')::boolean, 'Kasir asal ikut melihat'; END $$;
RESET ROLE;
SELECT 'JALUR VENDOR HUB LOLOS' AS hasil;
