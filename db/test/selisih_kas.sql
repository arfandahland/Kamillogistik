\set ON_ERROR_STOP on
-- 239: selisih kas tertahan, ditanyakan, lalu diberita-acarakan dan disetujui orang kedua.
RESET ROLE;
INSERT INTO cash_closings(branch_id, closed_by, closed_role, closing_date, cash_system, transfer_system, cash_counted, diff, tx_count, note)
 VALUES ((SELECT id FROM branches_partners WHERE code='JKT'), '00000000-0000-0000-0000-000000000002', 'MITRA_POS', current_date, 100000, 0, 80000, -20000, 1, 'kurang');
SELECT set_config('t.k', (SELECT id::text FROM cash_closings WHERE diff = -20000 ORDER BY closed_at DESC LIMIT 1), false);
DO $$ BEGIN ASSERT (SELECT status FROM cash_closings WHERE id = current_setting('t.k')::uuid) = 'SELISIH', 'selisih tertahan otomatis'; END $$;
INSERT INTO staff_invites(email, full_name, role) VALUES ('fin-sk@x.id','Finance SK','FINANCE');
INSERT INTO auth.users(id,email) VALUES ('00000000-0000-0000-0000-00000005c001','fin-sk@x.id');

SELECT t.as_user('00000000-0000-0000-0000-00000005c001');
SELECT t.fails(format('select public.kas_cocokkan(%L, %L)', current_setting('t.k'), 'DICOCOKKAN'), 'penyesuaian');
SELECT public.kas_pesan(current_setting('t.k')::uuid, 'Ada nota yang belum dicatat?');
SELECT t.fails(format('select public.kas_ba_ajukan(%L, %L, 20000, %L)', current_setting('t.k'), 'KAS_LEBIH', 'Uang kurang setelah dicek bersama kasir'), 'tidak sesuai');
SELECT t.fails(format('select public.kas_ba_ajukan(%L, %L, 50000, %L)', current_setting('t.k'), 'DIBEBANKAN', 'Uang kurang setelah dicek bersama kasir'), 'melebihi');
SELECT public.kas_ba_ajukan(current_setting('t.k')::uuid, 'DIBEBANKAN', 20000, 'Uang kurang setelah dicek bersama kasir');
SELECT t.fails(format('select public.kas_cocokkan(%L, %L, %L)', current_setting('t.k'), 'DICOCOKKAN', 'Sudah sesuai semua'), 'menunggu persetujuan');
SELECT set_config('t.ba', public.kas_detail(current_setting('t.k')::uuid)->'berita'->0->>'id', false);
SELECT t.fails(format('select public.kas_ba_putuskan(%L, true)', current_setting('t.ba')), 'izin');
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT public.kas_pesan(current_setting('t.k')::uuid, 'Tidak ada nota lain.');
DO $$ DECLARE d jsonb; BEGIN
  d := public.kas_detail(current_setting('t.k')::uuid);
  ASSERT jsonb_array_length(d->'pesan') = 2 AND d->'berita'->0->>'nomor' LIKE 'BAK-JKT-%', 'detail kasir: ' || d::text;
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
SELECT t.fails(format('select public.kas_ba_putuskan(%L, false)', current_setting('t.ba')), 'alasan');
SELECT public.kas_ba_putuskan(current_setting('t.ba')::uuid, true);
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT status FROM cash_closings WHERE id = current_setting('t.k')::uuid) = 'BERITA_ACARA', 'selesai dengan berita acara'; END $$;
SELECT 'SELISIH KAS LOLOS' AS hasil;
