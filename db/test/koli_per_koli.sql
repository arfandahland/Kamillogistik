\set ON_ERROR_STOP on
-- 199: koli tiba sebagian dipisah per koli; koli menyusul ditandai satu per satu.
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim KP','0811','Penerima KP','0822','Makassar',3,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.ka', a->>'id', false);
END $$;
RESET ROLE;
DO $$ DECLARE mid uuid; BEGIN
  INSERT INTO manifests(origin_id, dest_id, status, mode, code, arrived_at)
  VALUES ((SELECT id FROM branches_partners WHERE code='JKT'), (SELECT id FROM branches_partners WHERE code='MKS'), 'ARRIVED', 'LAUT', 'MNF-TEST-KOLI', now()) RETURNING id INTO mid;
  UPDATE shipments SET manifest_id = mid, status = 'ARRIVED_DEST_PORT' WHERE id = current_setting('t.ka')::uuid;
  INSERT INTO manifest_items(manifest_id, shipment_item_id) SELECT mid, id FROM shipment_items WHERE shipment_id = current_setting('t.ka')::uuid;
  ASSERT (SELECT count(*) FROM manifest_items WHERE manifest_id = mid) = 3, 'resi 3 koli';
  UPDATE manifest_items SET unload_scanned_at = now() WHERE id = (SELECT id FROM manifest_items WHERE manifest_id = mid ORDER BY id LIMIT 1);
  PERFORM set_config('t.km', mid::text, false);
END $$;
SELECT t.as_user('00000000-0000-0000-0000-00000000000b');
DO $$ DECLARE r jsonb; BEGIN
  r := public.manifest_finish_unload(current_setting('t.km')::uuid, 'Dua koli belum turun dari kapal');
  ASSERT (r->>'selisih')::boolean AND (r->>'found')::int = 1 AND (r->>'expected')::int = 3, 'selisih 1 dari 3: ' || r::text;
  PERFORM set_config('t.kc', r->>'kasus', false);
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT status FROM shipments WHERE id = current_setting('t.ka')::uuid) = 'ARRIVED_DEST_PORT', 'resi tertahan';
  ASSERT EXISTS (SELECT 1 FROM tracking_logs WHERE shipment_id = current_setting('t.ka')::uuid AND location LIKE '%1 dari 3 koli tiba%'), 'riwayat memuat 1 dari 3 koli tiba';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-00000000000b');
SELECT t.fails($$select public.manifest_koli_ditemukan(current_setting('t.kc')::uuid, ARRAY['KODE-ASING-9'], 'ditemukan di lini')$$, 'tidak termasuk koli');
SELECT t.fails($$select public.manifest_koli_ditemukan(current_setting('t.kc')::uuid, ARRAY[]::text[], 'ditemukan di lini')$$, 'kode koli');
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.manifest_koli_ditemukan(current_setting('t.kc')::uuid, ARRAY['X'], 'ditemukan di lini')$$, 'bukan untuk gudang Anda');
RESET ROLE;
DO $$ BEGIN PERFORM set_config('t.kb', (SELECT array_to_string(array_agg(i.barcode ORDER BY i.barcode), ',') FROM manifest_items mi JOIN shipment_items i ON i.id = mi.shipment_item_id WHERE mi.manifest_id = current_setting('t.km')::uuid AND mi.unload_scanned_at IS NULL), false); END $$;
SELECT t.as_user('00000000-0000-0000-0000-00000000000b');
DO $$ DECLARE b text[] := string_to_array(current_setting('t.kb'), ','); BEGIN
  PERFORM set_config('t.r1', public.manifest_koli_ditemukan(current_setting('t.kc')::uuid, ARRAY[b[1]], 'Ditemukan di kontainer sebelah')::text, false);
END $$;
RESET ROLE;
DO $$ DECLARE r jsonb := current_setting('t.r1')::jsonb; BEGIN
  ASSERT (r->>'koli')::int = 1 AND (r->>'sisaKoli')::int = 1 AND (r->>'resiLengkap')::int = 0 AND NOT (r->>'selesai')::boolean, 'baru 1 koli menyusul: ' || r::text;
  ASSERT (SELECT status FROM shipments WHERE id = current_setting('t.ka')::uuid) = 'ARRIVED_DEST_PORT', 'resi masih tertahan';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-00000000000b');
DO $$ DECLARE b text[] := string_to_array(current_setting('t.kb'), ','); BEGIN
  PERFORM set_config('t.r2', public.manifest_koli_ditemukan(current_setting('t.kc')::uuid, ARRAY[b[2]], 'Ditemukan di kontainer sebelah')::text, false);
END $$;
RESET ROLE;
DO $$ DECLARE r jsonb := current_setting('t.r2')::jsonb; BEGIN
  ASSERT (r->>'resiLengkap')::int = 1 AND (r->>'selesai')::boolean, 'koli terakhir menyusul: ' || r::text;
  ASSERT (SELECT status FROM shipments WHERE id = current_setting('t.ka')::uuid) = 'AT_DEST_HUB', 'resi lanjut ke gudang';
  ASSERT (SELECT status FROM discrepancy_cases WHERE id = current_setting('t.kc')::uuid) = 'RESOLVED', 'kasus tertutup';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-00000000000b');
SELECT t.fails($$select public.manifest_koli_ditemukan(current_setting('t.kc')::uuid, ARRAY['X'], 'sudah selesai ya')$$, 'sudah diselesaikan');
RESET ROLE;
SELECT 'KOLI PER KOLI LOLOS' AS hasil;
