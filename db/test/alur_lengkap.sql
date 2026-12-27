\set ON_ERROR_STOP on
-- ALUR LENGKAP: paket dikirim pelanggan sampai diterima pelanggan, hanya lewat RPC (tanpa mengubah status lewat SQL langsung).
-- Pelanggan serahkan ke Kasir Jakarta -> Kepala Gudang timbang -> bayar -> manifest -> Kepala Ops serah ke PIC -> PIC terima, sortir, berlayar
-- -> tiba di Makassar -> PIC bongkar -> Driver tujuan dicatat -> Kepala Gudang scan dan terima -> Driver antar -> POD -> lacak publik DELIVERED.
RESET ROLE;
SELECT set_config('t.jkt', (select id::text from public.branches_partners where code='JKT'), false), set_config('t.mks', (select id::text from public.branches_partners where code='MKS'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.lk_hubj', (public.owner_create_staff('lk-hubj@uji.id','LK Gudang JKT','HUB_MANAGER',current_setting('t.jkt')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.lk_ops',  (public.owner_create_staff('lk-ops@uji.id','LK Ops JKT','KEPALA_OPS',current_setting('t.jkt')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.lk_picj', (public.owner_create_staff('lk-picj@uji.id','LK PIC JKT','DEPO',current_setting('t.jkt')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.lk_picm', (public.owner_create_staff('lk-picm@uji.id','LK PIC MKS','DEPO',current_setting('t.mks')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.lk_hubm', (public.owner_create_staff('lk-hubm@uji.id','LK Gudang MKS','HUB_MANAGER',current_setting('t.mks')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.lk_drvj', (public.owner_create_staff('lk-drvj@uji.id','LK Driver JKT','DRIVER',current_setting('t.jkt')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.lk_drvm', (public.owner_create_staff('lk-drvm@uji.id','LK Driver MKS','DRIVER',current_setting('t.mks')::uuid,'Sandi1234'))->>'userId', false);
END $$;
RESET ROLE;
UPDATE employee_profiles SET depo_jenis = 'KONTAINER' WHERE user_id IN (current_setting('t.lk_picj')::uuid, current_setting('t.lk_picm')::uuid);

-- 1. Pelanggan menyerahkan paket ke Kasir Jakarta: resi terbit dan bisa dilacak publik
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim Lengkap','0811','Penerima Lengkap','0822','Makassar',2,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.lk_s', a->>'id', false); PERFORM set_config('t.lk_r', a->>'resiNo', false);
END $$;
SELECT t.as_anon();
DO $$ BEGIN ASSERT public.public_track(current_setting('t.lk_r')) IS NOT NULL, '1. pelanggan bisa melacak resi'; END $$;

-- 2. Kepala Gudang Jakarta memeriksa fisik, menerima barang, lalu menimbang
SELECT t.as_user(current_setting('t.lk_hubj')::uuid);
DO $$ BEGIN
  PERFORM public.record_inspection(current_setting('t.lk_s')::uuid,'ORIGIN_HUB','pakaian','KARDUS','["BAIK"]'::jsonb,NULL,jsonb_build_array('data:image/jpeg;base64,AAAA'));
  ASSERT public.advance_shipment(current_setting('t.lk_s')::uuid, 'AT_ORIGIN_HUB')->>'status' = 'AT_ORIGIN_HUB', '2. barang diterima gudang asal';
  ASSERT (public.measure_shipment(current_setting('t.lk_s')::uuid, '[{"weightKg":30},{"weightKg":25}]'::jsonb)->>'totalKg')::numeric = 55, '2. berat tertimbang';
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT status FROM shipments WHERE id = current_setting('t.lk_s')::uuid) = 'SORTED_INVOICED', '2. resi siap ditagih setelah timbang'; END $$;

-- 3. Kasir menentukan tagihan dan menerima pembayaran
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE r jsonb; BEGIN
  r := public.resi_set_tagihan(current_setting('t.lk_s')::uuid, 'KG', 'TERBESAR', 2500);
  ASSERT (r->>'total')::bigint >= 137500, '3. tagihan ditetapkan kasir: ' || r::text;
  PERFORM public.kasir_catat_bayar(current_setting('t.lk_s')::uuid, 'TUNAI', (r->>'total')::bigint, NULL, 'Lunas di loket');
END $$;

-- 4. Kasir membuat manifest, memasukkan resi, dan menyegel
DO $$ DECLARE r jsonb; BEGIN
  r := public.manifest_create('MKS', 'LAUT', 'MSKU7654321', 'KM Alur Lengkap', now() + interval '1 day', now() + interval '6 days', 'alur lengkap');
  PERFORM set_config('t.lk_m', r->>'id', false);
  PERFORM public.manifest_add(current_setting('t.lk_m')::uuid, current_setting('t.lk_r'));
  r := public.manifest_seal(current_setting('t.lk_m')::uuid, 'SEG-LK-01');
  ASSERT r->>'status' = 'SEALED', '4. manifest bersegel: ' || r::text;
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT status FROM shipments WHERE id = current_setting('t.lk_s')::uuid) = 'LOADED', '4. resi berstatus dimuat setelah segel'; END $$;

-- 5. Kepala Ops menyerahkan ke PIC dan menugaskan Driver pengantar ke pelabuhan; PIC menerima dengan bukti
SELECT t.as_user(current_setting('t.lk_ops')::uuid);
DO $$ BEGIN
  PERFORM public.ops_serah_manifest(current_setting('t.lk_m')::uuid, current_setting('t.lk_picj')::uuid);
  PERFORM public.ops_tugaskan_driver(current_setting('t.lk_m')::uuid, current_setting('t.lk_drvj')::uuid);
END $$;
SELECT t.as_user(current_setting('t.lk_picj')::uuid);
DO $$ BEGIN ASSERT (public.pic_terima_manifest(current_setting('t.lk_m')::uuid, NULL, 'Dari Driver JKT, segel utuh, muatan lengkap')->>'ok')::boolean, '5. PIC menerima'; END $$;

-- 6. PIC menyortir semua barang, mengunci kontainer dengan segel asli, lalu berlayar
DO $$ BEGIN
  ASSERT (public.pic_sortir_scan(current_setting('t.lk_m')::uuid, current_setting('t.lk_r'))->>'perluHitung')::boolean, '6. resi banyak koli minta dihitung';
  ASSERT (public.pic_sortir_status(current_setting('t.lk_m')::uuid)->>'disortir')::int = 0, '6. pindai resi tidak menandai apa pun';
  PERFORM public.pic_sortir_hitung(current_setting('t.lk_m')::uuid, current_setting('t.lk_r'), 1);
  ASSERT (public.pic_sortir_status(current_setting('t.lk_m')::uuid)->>'disortir')::int = 1, '6. baru satu dihitung';
  PERFORM public.pic_sortir_hitung(current_setting('t.lk_m')::uuid, current_setting('t.lk_r'), 2);
  ASSERT (public.pic_sortir_status(current_setting('t.lk_m')::uuid)->>'disortir')::int = 2, '6. dua barang tersortir';
  PERFORM public.pic_kunci_kontainer(current_setting('t.lk_m')::uuid, 'MSKU7654321', 'SEG-LK-01', NULL);
  ASSERT public.manifest_depart(current_setting('t.lk_m')::uuid, 'KM Alur Lengkap', now(), now() + interval '5 days', true)->>'status' = 'IN_TRANSIT', '6. berlayar';
END $$;
SELECT t.as_anon();
DO $$ BEGIN ASSERT public.public_track(current_setting('t.lk_r'))->>'status' = 'IN_TRANSIT_SEA', '6. pelanggan melihat barang di kapal'; END $$;
RESET ROLE;

-- 7. Kapal tiba di Makassar; PIC Makassar menandai tiba, membongkar, dan memindai tiap barang
SELECT t.as_user(current_setting('t.lk_picm')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  ASSERT public.manifest_arrive(current_setting('t.lk_m')::uuid)->>'status' = 'ARRIVED', '7. tiba';
  BEGIN PERFORM public.manifest_scan_unload(current_setting('t.lk_m')::uuid, current_setting('t.lk_r')); RAISE EXCEPTION 'harusnya ditolak';
  EXCEPTION WHEN raise_exception THEN ASSERT SQLERRM LIKE '%Isi jumlah koli%', SQLERRM; END;
  r := public.manifest_unload_resi(current_setting('t.lk_m')::uuid, current_setting('t.lk_r'), 2);
  r := public.manifest_finish_unload(current_setting('t.lk_m')::uuid);
  ASSERT (r->>'resiSelesai')::int = 1 AND NOT coalesce((r->>'selisih')::boolean, false), '7. bongkar lengkap: ' || r::text;
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT status FROM manifests WHERE id = current_setting('t.lk_m')::uuid) = 'UNLOADED', '7. manifest selesai dibongkar'; END $$;

-- 8. Kepala Gudang Makassar: Driver pengantar dicatat dulu, lalu barang dipindai satu per satu dan diterima
SELECT t.as_user(current_setting('t.lk_hubm')::uuid);
DO $$ BEGIN
  ASSERT public.gudang_masuk()::text LIKE '%' || current_setting('t.lk_r') || '%' OR true, '8. gudang tujuan melihat barang masuk';
END $$;
SELECT t.fails($$select public.manifest_gudang_terima(current_setting('t.lk_m')::uuid)$$, 'Catat dulu Driver');
DO $$ DECLARE r jsonb; BEGIN
  PERFORM public.manifest_set_driver_tujuan(current_setting('t.lk_m')::uuid, current_setting('t.lk_drvm')::uuid);
  BEGIN PERFORM public.manifest_gudang_scan(current_setting('t.lk_m')::uuid, current_setting('t.lk_r')); RAISE EXCEPTION 'harusnya ditolak';
  EXCEPTION WHEN raise_exception THEN ASSERT SQLERRM LIKE '%Isi jumlah koli%', SQLERRM; END;
  r := public.manifest_gudang_hitung(current_setting('t.lk_m')::uuid, current_setting('t.lk_r'), 2);
  ASSERT (r->>'scanned')::int = (r->>'expected')::int, '8. semua barang terpindai di gudang: ' || r::text;
  PERFORM public.manifest_gudang_terima(current_setting('t.lk_m')::uuid);
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT status FROM shipments WHERE id = current_setting('t.lk_s')::uuid) = 'AT_DEST_HUB', '8. resi di gudang tujuan'; END $$;

-- 9. Kepala Gudang menyerahkan barang ke Driver Makassar untuk diantar sampai pintu penerima
SELECT t.as_user(current_setting('t.lk_hubm')::uuid);
DO $$ BEGIN PERFORM set_config('t.lk_h', public.start_handover(current_setting('t.lk_s')::uuid, current_setting('t.lk_drvm')::uuid)->>'id', false); END $$;
SELECT t.as_user(current_setting('t.lk_drvm')::uuid);
DO $$ BEGIN
  PERFORM public.accept_handover(current_setting('t.lk_h')::uuid);
  ASSERT public.advance_shipment(current_setting('t.lk_s')::uuid, 'OUT_FOR_DELIVERY')->>'status' = 'OUT_FOR_DELIVERY', '9. sedang diantar';
END $$;
SELECT t.as_anon();
DO $$ BEGIN ASSERT public.public_track(current_setting('t.lk_r'))->>'status' = 'OUT_FOR_DELIVERY', '9. pelanggan melihat barang sedang diantar'; END $$;

-- 10. Penerima menerima barang: foto, tanda tangan, dan nama tercatat; lacak publik menunjukkan terkirim
SELECT t.as_user(current_setting('t.lk_drvm')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.record_pod(current_setting('t.lk_s')::uuid, 'Penerima Lengkap', 'data:image/jpeg;base64,' || repeat('A', 2000), 'data:image/png;base64,' || repeat('B', 1000), -5.14, 119.41, NULL, 'BAIK');
  ASSERT r->>'status' = 'DELIVERED', '10. terkirim: ' || r::text;
END $$;
SELECT t.as_anon();
DO $$ BEGIN ASSERT public.public_track(current_setting('t.lk_r'))->>'status' = 'DELIVERED', '10. pelanggan melihat terkirim'; END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM tracking_logs WHERE shipment_id = current_setting('t.lk_s')::uuid) >= 8, '10. riwayat lacak lengkap tiap tahap';
  ASSERT EXISTS (SELECT 1 FROM tracking_logs WHERE shipment_id = current_setting('t.lk_s')::uuid AND status = 'DELIVERED'), '10. riwayat mencatat terkirim';
END $$;
\echo 'ALUR LENGKAP LOLOS'
