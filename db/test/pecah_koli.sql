\set ON_ERROR_STOP on
-- 255: satu resi 5 koli dibagi ke dua kontainer (3 + 2), sampai barang tiba semua.
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim PK','0811','Penerima PK','0822','Makassar',5,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.pk', a->>'id', false); PERFORM set_config('t.pkr', a->>'resiNo', false);
END $$;
RESET ROLE;
UPDATE shipments SET status='SORTED_INVOICED', origin_qc_status='LOLOS', mode='LAUT', extra = coalesce(extra,'{}'::jsonb) || '{"tagihanKasir":{"total":1000000}}' WHERE id = current_setting('t.pk')::uuid;
UPDATE shipment_items SET weight_kg = 10 WHERE shipment_id = current_setting('t.pk')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT set_config('t.p1', (public.manifest_create('MKS','LAUT'))->>'id', false), set_config('t.p2', (public.manifest_create('MKS','LAUT'))->>'id', false);
SELECT t.fails($$select public.manifest_add(current_setting('t.p1')::uuid, current_setting('t.pkr'), 6)$$, 'antara 1 dan 5');
SELECT t.fails($$select public.manifest_add(current_setting('t.p1')::uuid, current_setting('t.pkr'), NULL, true)$$, 'barcode koli');
DO $$ DECLARE r jsonb; BEGIN
  r := public.manifest_add(current_setting('t.p1')::uuid, current_setting('t.pkr'), 2);
  ASSERT (r->>'items')::int = 2 AND (r->>'sisa')::int = 3, 'dimuat 2 sisa 3: ' || r::text;
  r := public.manifest_add(current_setting('t.p1')::uuid, current_setting('t.pkr') || '-05', NULL, true);
  ASSERT (r->>'items')::int = 1 AND (r->>'sisa')::int = 2, 'tambah satu koli dipindai: ' || r::text;
  ASSERT (SELECT (x->>'items')::int FROM jsonb_array_elements(public.manifest_candidates(current_setting('t.p2')::uuid)) x WHERE x->>'resiNo' = current_setting('t.pkr')) = 2, 'kandidat menampilkan sisa 2 koli';
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT status = 'SORTED_INVOICED' AND extra ? 'pecah' AND manifest_id = current_setting('t.p1')::uuid FROM shipments WHERE id = current_setting('t.pk')::uuid), 'resi pecahan tetap siap muat';
END $$;
-- Keluarkan lalu masukkan lagi: tanda pecahan hilang bila tidak ada koli yang dimuat.
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT public.manifest_remove(current_setting('t.p1')::uuid, current_setting('t.pk')::uuid);
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT manifest_id IS NULL AND NOT (extra ? 'pecah') FROM shipments WHERE id = current_setting('t.pk')::uuid), 'kembali utuh'; END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT public.manifest_add(current_setting('t.p1')::uuid, current_setting('t.pkr'), 3);
SELECT public.manifest_seal(current_setting('t.p1')::uuid, 'SEG-PK1');
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT status FROM shipments WHERE id = current_setting('t.pk')::uuid) = 'SORTED_INVOICED', 'segel sebagian: masih ada koli belum dimuat'; END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT public.manifest_add(current_setting('t.p2')::uuid, current_setting('t.pkr'));
SELECT t.fails($$select public.manifest_add(current_setting('t.p2')::uuid, current_setting('t.pkr'))$$, 'sudah ada di manifest ini');
SELECT public.manifest_seal(current_setting('t.p2')::uuid, 'SEG-PK2');
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT status FROM shipments WHERE id = current_setting('t.pk')::uuid) = 'LOADED', 'semua koli dimuat';
  ASSERT (SELECT count(*) FROM manifest_items WHERE manifest_id = current_setting('t.p1')::uuid) = 3 AND (SELECT count(*) FROM manifest_items WHERE manifest_id = current_setting('t.p2')::uuid) = 2, '3 + 2';
  ASSERT public.manifest_revenue(current_setting('t.p1')::uuid) = 600000 AND public.manifest_revenue(current_setting('t.p2')::uuid) = 400000, 'pendapatan dibagi menurut berat: ' || public.manifest_revenue(current_setting('t.p1')::uuid);
END $$;
-- Berangkat, tiba, bongkar manifest pertama: status resi mengikuti koli yang paling tertinggal.
SELECT t.as_user('00000000-0000-0000-0000-0000000000e1');
SELECT public.manifest_depart(current_setting('t.p1')::uuid, 'KM Satu', NULL, NULL, true);
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT status FROM shipments WHERE id = current_setting('t.pk')::uuid) = 'LOADED', 'kontainer kedua belum berangkat'; END $$;
SELECT t.as_user('00000000-0000-0000-0000-0000000000e1');
SELECT public.manifest_depart(current_setting('t.p2')::uuid, 'KM Dua', NULL, NULL, true);
RESET ROLE;
DO $$ DECLARE b jsonb; BEGIN
  ASSERT (SELECT status FROM shipments WHERE id = current_setting('t.pk')::uuid) = 'IN_TRANSIT_SEA', 'keduanya berlayar';
  b := public.public_track_extra(current_setting('t.pkr'))->'bagian';
  ASSERT jsonb_array_length(b) = 2 AND (SELECT sum((x->>'koli')::int) FROM jsonb_array_elements(b) x) = 5, 'lacak publik per bagian: ' || b::text;
END $$;
SELECT t.as_user('00000000-0000-0000-0000-00000000000b');
DO $$ BEGIN
  PERFORM public.manifest_arrive(current_setting('t.p1')::uuid);
  PERFORM public.manifest_accept_all(current_setting('t.p1')::uuid, 'Diperiksa langsung di gudang');
  PERFORM public.manifest_finish_unload(current_setting('t.p1')::uuid);
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT status FROM manifests WHERE id = current_setting('t.p1')::uuid) = 'UNLOADED', 'manifest 1 selesai dibongkar';
  ASSERT (SELECT status FROM shipments WHERE id = current_setting('t.pk')::uuid) = 'IN_TRANSIT_SEA', 'resi belum tiba: kontainer 2 masih di laut';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-00000000000b');
DO $$ BEGIN
  PERFORM public.manifest_arrive(current_setting('t.p2')::uuid);
  PERFORM public.manifest_accept_all(current_setting('t.p2')::uuid, 'Diperiksa langsung di gudang');
  PERFORM public.manifest_finish_unload(current_setting('t.p2')::uuid);
END $$;
RESET ROLE;
DO $$ DECLARE g jsonb; BEGIN
  ASSERT (SELECT status FROM shipments WHERE id = current_setting('t.pk')::uuid) = 'AT_DEST_HUB', 'semua koli tiba: ' || (SELECT status::text FROM shipments WHERE id = current_setting('t.pk')::uuid);
END $$;
SELECT t.as_user('00000000-0000-0000-0000-00000000000b');
DO $$ DECLARE g jsonb; BEGIN
  g := public.manifest_get(current_setting('t.p1')::uuid);
  ASSERT (g->'totals'->>'resi')::int = 1 AND (g->'totals'->>'items')::int = 3 AND (g->'shipments'->0->>'koliTotal')::int = 5, 'manifest 1 tetap memuat resi pecahan: ' || (g->'totals')::text;
END $$;
RESET ROLE;
-- Kontainer penuh: PIC memindah sebagian koli ke kapal curah. Lalu satu koli tidak turun saat bongkar.
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim PK2','0811','Penerima PK2','0822','Makassar',4,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.q', a->>'id', false); PERFORM set_config('t.qr', a->>'resiNo', false);
END $$;
RESET ROLE;
UPDATE shipments SET status='SORTED_INVOICED', origin_qc_status='LOLOS', mode='LAUT' WHERE id = current_setting('t.q')::uuid;
UPDATE shipment_items SET weight_kg = 10 WHERE shipment_id = current_setting('t.q')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT set_config('t.q1', (public.manifest_create('MKS','LAUT'))->>'id', false);
SELECT public.manifest_add(current_setting('t.q1')::uuid, current_setting('t.qr'));
SELECT public.manifest_seal(current_setting('t.q1')::uuid, 'SEG-Q1');
RESET ROLE;
UPDATE manifests SET sj_tujuan='KONTAINER', pic_user_id='00000000-0000-0000-0000-0000000000d2', pic_diterima_at=now(), pic_diserahkan_at=now() WHERE id = current_setting('t.q1')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-0000000000d2');
SELECT t.fails($$select public.pic_pindah_curah(current_setting('t.q1')::uuid, current_setting('t.qr'), 'Kontainer sudah penuh', 5)$$, 'antara 1 dan 4');
SELECT t.fails($$select public.pic_pindah_curah(current_setting('t.q1')::uuid, current_setting('t.qr'), 'Kontainer sudah penuh')$$, 'satu-satunya');
SELECT public.pic_pindah_curah(current_setting('t.q1')::uuid, current_setting('t.qr'), 'Kontainer sudah penuh', 1);
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT status = 'SORTED_INVOICED' AND extra ? 'pecah' FROM shipments WHERE id = current_setting('t.q')::uuid), 'satu koli menunggu kapal curah';
  ASSERT (SELECT count(*) FROM manifest_items WHERE manifest_id = current_setting('t.q1')::uuid) = 3 AND public._koli_sisa(current_setting('t.q')::uuid) = 1, '3 di kontainer, 1 sisa';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ BEGIN PERFORM set_config('t.q2', (public.manifest_create('MKS','LAUT'))->>'id', false); END $$;
SELECT public.manifest_add(current_setting('t.q2')::uuid, current_setting('t.qr'));
SELECT public.manifest_seal(current_setting('t.q2')::uuid, 'SEG-Q2');
RESET ROLE;
-- keduanya sudah di laut lalu tiba; di manifest pertama satu koli tidak turun
UPDATE manifests SET status='ARRIVED', pic_user_id=NULL, departed_at=now(), arrived_at=now() WHERE id IN (current_setting('t.q1')::uuid, current_setting('t.q2')::uuid);
UPDATE manifest_items SET unload_scanned_at = now() WHERE manifest_id = current_setting('t.q2')::uuid OR id IN (SELECT id FROM manifest_items WHERE manifest_id = current_setting('t.q1')::uuid LIMIT 2);
SELECT t.as_user('00000000-0000-0000-0000-00000000000b');
SELECT public.manifest_finish_unload(current_setting('t.q1')::uuid, 'Satu koli tidak ada di kontainer');
SELECT public.manifest_finish_unload(current_setting('t.q2')::uuid);
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT status = 'ARRIVED_DEST_PORT' AND tertinggal_at IS NOT NULL FROM shipments WHERE id = current_setting('t.q')::uuid), 'belum lengkap: tercatat tertinggal';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT public.tertinggal_jadwal_ulang(current_setting('t.q')::uuid, 'dikirim ulang');
RESET ROLE;
DO $$ BEGIN
  ASSERT public._koli_sisa(current_setting('t.q')::uuid) = 1 AND (SELECT count(*) FROM manifest_items mi JOIN shipment_items i ON i.id = mi.shipment_item_id WHERE i.shipment_id = current_setting('t.q')::uuid) = 3, 'hanya koli yang hilang dilepas';
  ASSERT (SELECT status = 'SORTED_INVOICED' FROM shipments WHERE id = current_setting('t.q')::uuid), 'koli yang hilang siap dimuat lagi';
END $$;
SELECT 'PECAH KOLI LOLOS' AS hasil;
