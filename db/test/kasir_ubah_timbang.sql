\set ON_ERROR_STOP on
-- 201: Kasir memperbaiki berat/ukuran per koli.
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim KT','0811','Penerima KT','0822','Makassar',2,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.kt', a->>'id', false);
END $$;
RESET ROLE;
UPDATE shipments SET status = 'AT_ORIGIN_HUB' WHERE id = current_setting('t.kt')::uuid;
UPDATE shipment_items SET weight_kg = 10, l_cm = 50, w_cm = 40, h_cm = 30 WHERE shipment_id = current_setting('t.kt')::uuid;
DO $$ BEGIN PERFORM set_config('t.b1', (SELECT barcode FROM shipment_items WHERE shipment_id = current_setting('t.kt')::uuid ORDER BY barcode LIMIT 1), false); END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.kasir_ubah_timbang_koli(current_setting('t.kt')::uuid, jsonb_build_array(jsonb_build_object('barcode', current_setting('t.b1'), 'kg', 12, 'l', 50, 'w', 40, 'h', 30)), '')$$, 'catatan');
SELECT t.fails($$select public.kasir_ubah_timbang_koli(current_setting('t.kt')::uuid, jsonb_build_array(jsonb_build_object('barcode', current_setting('t.b1'), 'kg', 0, 'l', 50, 'w', 40, 'h', 30)), 'salah timbang')$$, 'lebih dari 0');
SELECT t.fails($$select public.kasir_ubah_timbang_koli(current_setting('t.kt')::uuid, jsonb_build_array(jsonb_build_object('barcode', current_setting('t.b1'), 'kg', 12, 'l', 50)), 'salah ukuran')$$, 'lengkap');
SELECT t.fails($$select public.kasir_ubah_timbang_koli(current_setting('t.kt')::uuid, jsonb_build_array(jsonb_build_object('barcode', current_setting('t.b1'), 'kg', 10, 'l', 50, 'w', 40, 'h', 30)), 'sama saja')$$, 'Tidak ada yang berubah');
DO $$ BEGIN PERFORM public.kasir_ubah_timbang_koli(current_setting('t.kt')::uuid, jsonb_build_array(jsonb_build_object('barcode', current_setting('t.b1'), 'kg', 12.5, 'l', 60, 'w', 40, 'h', 30)), 'Timbangan gudang salah baca'); END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT weight_kg FROM shipment_items WHERE barcode = current_setting('t.b1')) = 12.5, 'berat koli berubah';
  ASSERT (SELECT l_cm FROM shipment_items WHERE barcode = current_setting('t.b1')) = 60, 'ukuran koli berubah';
  ASSERT (SELECT count(*) FROM shipment_revisions WHERE shipment_id = current_setting('t.kt')::uuid AND changes ? 'timbang') = 1, 'riwayat tercatat';
  ASSERT (SELECT berat_tagih_kg FROM shipments WHERE id = current_setting('t.kt')::uuid) >= 22.5, 'berat tagih dihitung ulang';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-00000000000b');
SELECT t.fails($$select public.kasir_ubah_timbang_koli(current_setting('t.kt')::uuid, '[]'::jsonb, 'bukan kasir')$$, 'izin');
RESET ROLE;
UPDATE shipments SET status = 'LOADED' WHERE id = current_setting('t.kt')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.kasir_ubah_timbang_koli(current_setting('t.kt')::uuid, jsonb_build_array(jsonb_build_object('barcode', current_setting('t.b1'), 'kg', 13, 'l', 60, 'w', 40, 'h', 30)), 'sudah dimuat')$$, 'sebelum masuk manifest');
RESET ROLE;
-- 207: koli lain yang belum ditimbang tidak menggagalkan perbaikan koli yang keliru
RESET ROLE;
UPDATE shipments SET status = 'AT_ORIGIN_HUB' WHERE id = current_setting('t.kt')::uuid;
DO $$ BEGIN
  PERFORM set_config('t.b2', (SELECT barcode FROM shipment_items WHERE shipment_id = current_setting('t.kt')::uuid AND barcode <> current_setting('t.b1') ORDER BY barcode LIMIT 1), false);
  UPDATE shipment_items SET weight_kg = NULL, l_cm = NULL, w_cm = NULL, h_cm = NULL WHERE barcode = current_setting('t.b2');
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ BEGIN
  PERFORM public.kasir_ubah_timbang_koli(current_setting('t.kt')::uuid, jsonb_build_array(
    jsonb_build_object('barcode', current_setting('t.b1'), 'kg', 14, 'l', 60, 'w', 40, 'h', 30),
    jsonb_build_object('barcode', current_setting('t.b2'))), 'Koreksi koli 1, koli 2 belum ditimbang');
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT weight_kg FROM shipment_items WHERE barcode = current_setting('t.b1')) = 14, 'koli 1 berubah'; END $$;
-- 216: tagihan Kasir dihitung ulang otomatis saat berat koli diubah
RESET ROLE;
UPDATE shipments SET status = 'SORTED_INVOICED' WHERE id = current_setting('t.kt')::uuid;
UPDATE shipment_items SET weight_kg = 10, l_cm = 10, w_cm = 10, h_cm = 10 WHERE shipment_id = current_setting('t.kt')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ BEGIN
  PERFORM public.resi_set_tagihan(current_setting('t.kt')::uuid, 'KG', 'TERBESAR', 1000, '[]'::jsonb, false);
END $$;
RESET ROLE;
SELECT set_config('t.tg1', (SELECT extra->'tagihanKasir'->>'aktualKg' FROM shipments WHERE id = current_setting('t.kt')::uuid), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ BEGIN PERFORM public.kasir_ubah_timbang_koli(current_setting('t.kt')::uuid, jsonb_build_array(jsonb_build_object('barcode', current_setting('t.b1'), 'kg', 30, 'l', 10, 'w', 10, 'h', 10)), 'Timbangan salah baca'); END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT extra->'tagihanKasir' FROM shipments WHERE id = current_setting('t.kt')::uuid) IS NOT NULL, 'tagihan Kasir ada';
  ASSERT coalesce((SELECT extra->'tagihanKasir'->>'aktualKg' FROM shipments WHERE id = current_setting('t.kt')::uuid),'') IS DISTINCT FROM coalesce(current_setting('t.tg1'),'x'), 'tagihan berubah mengikuti berat baru: ' || (SELECT (extra->'tagihanKasir')::text FROM shipments WHERE id = current_setting('t.kt')::uuid);
END $$;
SELECT 'KASIR UBAH TIMBANG LOLOS' AS hasil;
