\set ON_ERROR_STOP on
-- 240: data armada per cabang; kendaraan yang tidak siap ditolak surat jalan.
RESET ROLE;
INSERT INTO staff_invites(email, full_name, role, branch_id) VALUES
 ('ops-arm@x.id','Ops Armada','KEPALA_OPS',(SELECT id FROM branches_partners WHERE code='JKT')),
 ('drv-arm@x.id','Driver Armada','DRIVER',(SELECT id FROM branches_partners WHERE code='JKT'));
INSERT INTO auth.users(id,email) VALUES ('00000000-0000-0000-0000-00000005e001','ops-arm@x.id'),('00000000-0000-0000-0000-00000005e002','drv-arm@x.id');
SELECT set_config('t.jkt', (SELECT id::text FROM branches_partners WHERE code='JKT'), false), set_config('t.mks', (SELECT id::text FROM branches_partners WHERE code='MKS'), false);

SELECT t.as_user('00000000-0000-0000-0000-00000005e002');
SELECT t.fails($$select public.armada_daftar()$$, 'izin');
SELECT t.as_user('00000000-0000-0000-0000-00000005e001');
-- Kepala Ops selalu menyimpan ke cabangnya sendiri, walau mengirim cabang lain.
SELECT public.armada_simpan(NULL, current_setting('t.mks')::uuid, 'b  9001 arm', 'Engkel', 2000, 8, 'SERVIS', current_date + 5, NULL, NULL, NULL);
SELECT t.fails(format('select public.armada_simpan(NULL, %L, %L, %L, NULL, NULL, %L, NULL, NULL, NULL, NULL)', current_setting('t.jkt'), 'B9001ARM', 'Engkel', 'SIAP'), 'sudah terdaftar');
DO $$ DECLARE d jsonb; BEGIN
  d := public.armada_daftar();
  ASSERT d->'items'->0->>'plat' = 'B 9001 ARM' AND d->'items'->0->>'cabangId' = current_setting('t.jkt') AND jsonb_array_length(d->'cabang') = 1, 'daftar armada: ' || d::text;
END $$;
RESET ROLE;
SELECT t.fails($$insert into surat_jalan_driver(nomor, branch_id, driver_user_id, plat, jenis) values ('SJD-JKT-000101-99', current_setting('t.jkt')::uuid, '00000000-0000-0000-0000-00000005e002', 'B9001 ARM', 'Engkel')$$, 'sedang servis');
SELECT 'DATA ARMADA LOLOS' AS hasil;
