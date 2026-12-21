\set ON_ERROR_STOP on
-- 196: barang yang tidak terbawa Driver menjadi tertunda; Kepala Gudang tujuan memindai barang yang turun dari mobil.
RESET ROLE;
INSERT INTO staff_invites(email, full_name, role, branch_id) VALUES ('pic-jkt-td@x.id','PIC Tunda','DEPO',(SELECT id FROM branches_partners WHERE code='JKT'));
INSERT INTO auth.users(id,email) VALUES ('00000000-0000-0000-0000-0000000000f1','pic-jkt-td@x.id');
UPDATE employee_profiles SET depo_jenis = 'CURAH' WHERE user_id = '00000000-0000-0000-0000-0000000000f1';
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; b jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim TA','0811','Penerima TA','0822','Makassar',1,NULL,NULL,'DROPOFF');
  b := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim TB','0811','Penerima TB','0822','Makassar',1,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.ta', a->>'id', false); PERFORM set_config('t.tra', a->>'resiNo', false);
  PERFORM set_config('t.tb', b->>'id', false);
END $$;
RESET ROLE;
DO $$ DECLARE mid uuid; BEGIN
  INSERT INTO manifests(origin_id, dest_id, status, mode, sj_tujuan, pic_user_id, pic_diterima_at, pic_diserahkan_at, code)
  VALUES ((SELECT id FROM branches_partners WHERE code='JKT'), (SELECT id FROM branches_partners WHERE code='MKS'), 'SEALED', 'LAUT', 'CURAH',
          '00000000-0000-0000-0000-0000000000f1', now(), now(), 'MNF-TEST-TUNDA') RETURNING id INTO mid;
  UPDATE shipments SET manifest_id = mid WHERE id IN (current_setting('t.ta')::uuid, current_setting('t.tb')::uuid);
  INSERT INTO manifest_items(manifest_id, shipment_item_id) SELECT mid, id FROM shipment_items WHERE shipment_id IN (current_setting('t.ta')::uuid, current_setting('t.tb')::uuid);
  PERFORM set_config('t.tm', mid::text, false);
END $$;
SELECT t.as_user('00000000-0000-0000-0000-0000000000f1');
SELECT t.fails($$select public.pic_tunda_belum_tersortir(current_setting('t.tm')::uuid, 'pendek')$$, 'minimal 10 huruf');
SELECT t.fails($$select public.pic_tunda_belum_tersortir(current_setting('t.tm')::uuid, 'Barang tidak ikut dibawa Driver')$$, 'Belum ada resi yang tersortir');
DO $$ BEGIN PERFORM public.pic_sortir_scan(current_setting('t.tm')::uuid, current_setting('t.tra')); END $$;
DO $$ DECLARE r jsonb; BEGIN
  r := public.pic_tunda_belum_tersortir(current_setting('t.tm')::uuid, 'Barang tidak ikut dibawa Driver');
  ASSERT (r->>'resiDitunda')::int = 1 AND (r->>'resiBerangkat')::int = 1, 'satu resi ditunda, satu berangkat: ' || r::text;
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT manifest_id FROM shipments WHERE id = current_setting('t.tb')::uuid) IS NULL, 'resi tertunda lepas dari manifest';
  ASSERT (SELECT tertinggal_at FROM shipments WHERE id = current_setting('t.tb')::uuid) IS NOT NULL, 'resi tertunda tercatat';
  ASSERT (SELECT count(*) FROM peringatan_prioritas WHERE shipment_id = current_setting('t.tb')::uuid AND selesai_at IS NULL) = 1, 'peringatan untuk kasir dan Owner';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ BEGIN ASSERT public.tertinggal_list()::text LIKE '%tertunda%' OR public.tertinggal_list()::text LIKE '%Tertunda%', 'Kasir melihat barang tertunda'; END $$;
-- Tujuan: manifest sudah dibongkar PIC, Kepala Gudang memindai
RESET ROLE;
UPDATE manifest_items SET unload_scanned_at = now() WHERE manifest_id = current_setting('t.tm')::uuid;
UPDATE manifests SET status = 'UNLOADED', perlu_gudang = true, unloaded_at = now() WHERE id = current_setting('t.tm')::uuid;
RESET ROLE;
INSERT INTO staff_invites(email, full_name, role, branch_id) VALUES ('drv-mks-tj@x.id','Driver Tujuan Uji','DRIVER',(SELECT id FROM branches_partners WHERE code='MKS'));
INSERT INTO auth.users(id,email) VALUES ('00000000-0000-0000-0000-0000000000f2','drv-mks-tj@x.id');
SELECT t.as_user('00000000-0000-0000-0000-00000000000b');
SELECT t.fails($$select public.manifest_gudang_terima(current_setting('t.tm')::uuid)$$, 'Catat dulu Driver');
SELECT t.fails($$select public.manifest_set_driver_tujuan(current_setting('t.tm')::uuid, '00000000-0000-0000-0000-0000000000f1')$$, 'Driver tidak ditemukan di cabang tujuan');
DO $$ DECLARE r jsonb; BEGIN
  ASSERT public.manifest_driver_tujuan_opsi(current_setting('t.tm')::uuid)::text LIKE '%Driver Tujuan Uji%', 'daftar Driver tujuan';
  r := public.manifest_set_driver_tujuan(current_setting('t.tm')::uuid, '00000000-0000-0000-0000-0000000000f2');
  ASSERT r->>'nama' = 'Driver Tujuan Uji', 'Driver tujuan tercatat';
  ASSERT public.manifest_get(current_setting('t.tm')::uuid)::text LIKE '%Driver Tujuan Uji%', 'detail manifest memuat Driver tujuan';
END $$;
SELECT t.fails($$select public.manifest_gudang_terima(current_setting('t.tm')::uuid)$$, 'belum dipindai di gudang');
SELECT t.fails($$select public.manifest_gudang_scan(current_setting('t.tm')::uuid, 'KODE-ASING-1')$$, 'tidak termasuk muatan');
DO $$ DECLARE r jsonb; BEGIN
  r := public.manifest_gudang_scan(current_setting('t.tm')::uuid, current_setting('t.tra'));
  ASSERT (r->>'scanned')::int = 1 AND (r->>'expected')::int = 1, 'barang terpindai di gudang: ' || r::text;
  r := public.manifest_gudang_terima(current_setting('t.tm')::uuid);
  ASSERT (r->>'belumDipindai')::int = 0, 'diterima gudang tanpa sisa';
END $$;
SELECT 'TERTUNDA GUDANG LOLOS';
