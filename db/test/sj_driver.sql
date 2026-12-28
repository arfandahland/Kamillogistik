\set ON_ERROR_STOP on
-- 238: Surat Jalan Driver menggabungkan manifest; PIC memindai; Driver dikunci selama belum diserahterimakan.
RESET ROLE;
INSERT INTO staff_invites(email, full_name, role, branch_id) VALUES
 ('ops-sjd@x.id','Ops SJD','KEPALA_OPS',(SELECT id FROM branches_partners WHERE code='JKT')),
 ('pic-sjd@x.id','PIC SJD','DEPO',(SELECT id FROM branches_partners WHERE code='JKT')),
 ('drv-sjd@x.id','Driver SJD','DRIVER',(SELECT id FROM branches_partners WHERE code='JKT')),
 ('drv2-sjd@x.id','Driver SJD Dua','DRIVER',(SELECT id FROM branches_partners WHERE code='JKT'));
INSERT INTO auth.users(id,email) VALUES
 ('00000000-0000-0000-0000-00000005d001','ops-sjd@x.id'),('00000000-0000-0000-0000-00000005d002','pic-sjd@x.id'),
 ('00000000-0000-0000-0000-00000005d003','drv-sjd@x.id'),('00000000-0000-0000-0000-00000005d004','drv2-sjd@x.id');
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim SJD','0811','Penerima SJD','0822','Makassar',1,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.s1', a->>'id', false);
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim SJD','0811','Penerima SJD2','0822','Makassar',1,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.s2', a->>'id', false);
END $$;
RESET ROLE;
INSERT INTO manifests(type, origin_id, dest_id, status, code, mode, sealed_at, created_by)
 SELECT 'MASTER', (SELECT id FROM branches_partners WHERE code='JKT'), (SELECT id FROM branches_partners WHERE code='MKS'), 'SEALED', c, 'LAUT', now(), '00000000-0000-0000-0000-000000000002'
 FROM unnest(ARRAY['MNF-SJD-A','MNF-SJD-B']) c;
SELECT set_config('t.ma', (SELECT id::text FROM manifests WHERE code='MNF-SJD-A'), false), set_config('t.mb', (SELECT id::text FROM manifests WHERE code='MNF-SJD-B'), false);
UPDATE shipments SET manifest_id = current_setting('t.ma')::uuid, status = 'LOADED' WHERE id = current_setting('t.s1')::uuid;
UPDATE shipments SET manifest_id = current_setting('t.mb')::uuid, status = 'LOADED' WHERE id = current_setting('t.s2')::uuid;

SELECT t.as_user('00000000-0000-0000-0000-00000005d003');
SELECT t.fails(format('select public.sj_buat(ARRAY[%L]::uuid[], %L, %L, %L)', current_setting('t.ma'), '00000000-0000-0000-0000-00000005d003', 'DD 1234 XY', 'Engkel'), 'izin');
SELECT t.as_user('00000000-0000-0000-0000-00000005d001');
SELECT t.fails($$select public.sj_buat(ARRAY[]::uuid[], '00000000-0000-0000-0000-00000005d003', 'DD 1234 XY', 'Engkel')$$, 'minimal satu');
DO $$ DECLARE r jsonb; BEGIN
  r := public.sj_buat(ARRAY[current_setting('t.ma'), current_setting('t.mb')]::uuid[], '00000000-0000-0000-0000-00000005d003', 'dd  1234 xy', 'Engkel');
  ASSERT r->>'nomor' LIKE 'SJD-JKT-%-01', 'nomor: ' || r::text;
  PERFORM set_config('t.sj', r->>'id', false); PERFORM set_config('t.no', r->>'nomor', false);
  r := public.sj_detail(current_setting('t.sj')::uuid);
  ASSERT jsonb_array_length(r->'manifest') = 2 AND r->>'plat' = 'DD 1234 XY', 'detail: ' || r::text;
END $$;
SELECT t.fails(format('select public.sj_buat(ARRAY[%L]::uuid[], %L, %L, %L)', current_setting('t.ma'), '00000000-0000-0000-0000-00000005d003', 'DD 1234 XY', 'Engkel'), 'tidak lagi tersedia');
SELECT t.fails(format('select public.ops_tugaskan_driver(%L, %L)', current_setting('t.ma'), '00000000-0000-0000-0000-00000005d004'), 'surat jalan');
SELECT t.as_user('00000000-0000-0000-0000-00000005d003');
DO $$ BEGIN ASSERT jsonb_array_length(public.sj_list()) = 1, 'driver melihat miliknya'; END $$;
SELECT t.as_user('00000000-0000-0000-0000-00000005d004');
DO $$ BEGIN ASSERT jsonb_array_length(public.sj_list()) = 0, 'driver lain tidak melihat'; END $$;
SELECT t.fails(format('select public.sj_detail(%L)', current_setting('t.sj')), 'bukan tugas');
SELECT t.as_user('00000000-0000-0000-0000-00000005d002');
SELECT t.fails(format('select public.sj_cari(%L)', current_setting('t.no')), 'belum diserahkan');
RESET ROLE;
UPDATE manifests SET pic_user_id = '00000000-0000-0000-0000-00000005d002' WHERE id = current_setting('t.ma')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-00000005d002');
DO $$ BEGIN ASSERT public.sj_cari(lower(current_setting('t.no')))->>'id' = current_setting('t.sj'), 'PIC memindai'; END $$;
RESET ROLE;
UPDATE manifests SET pic_diterima_at = now() WHERE id = current_setting('t.ma')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-00000005d001');
DO $$ BEGIN ASSERT (public.sj_list()->0->>'diterima')::int = 1, 'satu diterima'; END $$;
SELECT t.fails(format('select public.sj_batal(%L, %L)', current_setting('t.sj'), 'Ganti kendaraan'), 'sudah diterima');
RESET ROLE;
UPDATE manifests SET pic_diterima_at = NULL WHERE id = current_setting('t.ma')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-00000005d001');
SELECT public.sj_batal(current_setting('t.sj')::uuid, 'Ganti kendaraan');
DO $$ BEGIN ASSERT jsonb_array_length(public.sj_siap()->'manifest') >= 2, 'manifest tersedia lagi setelah batal'; END $$;
SELECT public.ops_tugaskan_driver(current_setting('t.ma')::uuid, '00000000-0000-0000-0000-00000005d004');
RESET ROLE;
SELECT 'SURAT JALAN DRIVER LOLOS' AS hasil;
