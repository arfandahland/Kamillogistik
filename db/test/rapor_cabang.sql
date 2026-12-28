\set ON_ERROR_STOP on
-- 242: rapor cabang untuk Pemilik.
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.owner_rapor_cabang()$$, 'izin');
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
SELECT set_config('t.awal', public.owner_rapor_cabang()::text, false);
RESET ROLE;
INSERT INTO cash_closings(branch_id, closed_by, closed_role, closing_date, cash_system, transfer_system, cash_counted, diff, tx_count)
 VALUES ((SELECT id FROM branches_partners WHERE code='SUB'), '00000000-0000-0000-0000-000000000002', 'MITRA_POS', current_date, 100, 0, 0, -100, 1);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ DECLARE a jsonb; b jsonb; BEGIN
  SELECT e INTO a FROM jsonb_array_elements(current_setting('t.awal')::jsonb->'cabang') e WHERE e->>'nama' ILIKE '%surabaya%' LIMIT 1;
  SELECT e INTO b FROM jsonb_array_elements(public.owner_rapor_cabang()->'cabang') e WHERE e->>'id' = a->>'id';
  ASSERT (b->>'selisihKas')::int = (a->>'selisihKas')::int + 1 AND (b->>'nilai')::int <= (a->>'nilai')::int, 'selisih kas menurunkan nilai: ' || a::text || b::text;
  ASSERT (SELECT bool_and((e->>'nilai')::int BETWEEN 0 AND 100) FROM jsonb_array_elements(public.owner_rapor_cabang()->'cabang') e), 'nilai 0-100';
END $$;
RESET ROLE;
SELECT 'RAPOR CABANG LOLOS' AS hasil;
