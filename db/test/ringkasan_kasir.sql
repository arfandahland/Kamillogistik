\set ON_ERROR_STOP on
-- 256: tagihan dan uang Kasir ikut di ringkasan Keuangan, umur piutang, dan dashboard, tanpa hitung ganda.
BEGIN;
CREATE TEMP TABLE kc ON COMMIT DROP AS SELECT user_id, branch_id FROM employee_profiles WHERE user_id = '00000000-0000-0000-0000-000000000002';
GRANT SELECT ON kc TO PUBLIC;
CREATE TEMP TABLE ukur(tahap text, f jsonb, p jsonb, o jsonb, h jsonb, r jsonb, k jsonb) ON COMMIT DROP;
GRANT ALL ON ukur TO PUBLIC;
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
SELECT set_config('t.kc', (public.owner_create_staff('kc256@uji.id','Kepala 256','KEPALA_CABANG',(SELECT branch_id FROM kc),'Sandi1234'))->>'userId', true);
RESET ROLE;

CREATE PROCEDURE pg_temp.ambil(p_tahap text) LANGUAGE plpgsql AS $$
BEGIN
  PERFORM t.as_user('00000000-0000-0000-0000-000000000001');
  INSERT INTO ukur(tahap, f, p, o, h, r) VALUES (p_tahap, public.finance_overview(30), public.piutang_umur(), public.owner_dashboard(30),
    public.hub_dashboard((SELECT branch_id FROM kc)), public.owner_daily_summary((now() AT TIME ZONE 'Asia/Makassar')::date));
  PERFORM t.as_user(current_setting('t.kc')::uuid);
  UPDATE ukur SET k = public.kacab_dashboard(30) WHERE tahap = p_tahap;
END $$;

CALL pg_temp.ambil('awal');
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim RK','0811','Penerima RK','0822','Makassar',5,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.rk', a->>'id', true);
END $$;
RESET ROLE;
UPDATE shipments SET extra = coalesce(extra, '{}'::jsonb) || jsonb_build_object('tagihanKasir', jsonb_build_object('total', 1000000, 'at', now())) WHERE id = current_setting('t.rk')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT public.kasir_catat_bayar(current_setting('t.rk')::uuid, 'TUNAI', 400000, NULL, NULL);
RESET ROLE;
CALL pg_temp.ambil('bayar');
RESET ROLE;

CREATE FUNCTION pg_temp.naik(p_kolom text, p_jalur text) RETURNS numeric LANGUAGE plpgsql AS $$
DECLARE a numeric; b numeric;
BEGIN
  EXECUTE format('SELECT coalesce((%I #>> %L)::numeric, 0) FROM ukur WHERE tahap = ''bayar''', p_kolom, p_jalur) INTO b;
  EXECUTE format('SELECT coalesce((%I #>> %L)::numeric, 0) FROM ukur WHERE tahap = ''awal''', p_kolom, p_jalur) INTO a;
  RETURN b - a;
END $$;

DO $$
DECLARE c record;
BEGIN
  FOR c IN SELECT * FROM (VALUES
    ('f','{kpi,invoiced}',1000000), ('f','{kpi,collected}',400000), ('f','{kpi,outstanding}',600000), ('f','{kpi,openCount}',1),
    ('f','{kpi,overdue}',0), ('f','{aging,0,amount}',600000),
    ('p','{total}',600000), ('p','{bucket,belum}',600000),
    ('o','{kpi,revenue}',1000000), ('o','{kpi,unpaid}',600000), ('o','{kpi,overdue}',0),
    ('h','{piutang,belumLunas}',600000), ('h','{piutang,lembar}',1),
    ('k','{tagihan,diterbitkan}',1000000), ('k','{tagihan,belumLunas}',600000),
    ('r','{day,billed}',1000000), ('r','{day,received}',400000), ('r','{pending,unpaid}',600000)) v(kolom, jalur, harap)
  LOOP
    ASSERT pg_temp.naik(c.kolom, c.jalur) = c.harap, format('%s %s naik %s, harusnya %s', c.kolom, c.jalur, pg_temp.naik(c.kolom, c.jalur), c.harap);
  END LOOP;
  ASSERT (SELECT f->'recent'->0->>'shipmentId' FROM ukur WHERE tahap = 'bayar') = current_setting('t.rk'), 'pembayaran terbaru memuat bayar Kasir';
END $$;

-- Dibuatkan faktur dan dialokasikan: angka tidak bertambah dua kali.
INSERT INTO invoices(invoice_no, shipment_id, total, calc_snapshot) VALUES ('UJI-256', current_setting('t.rk')::uuid, 1000000, '{}');
SELECT public._alokasi_bayar(current_setting('t.rk')::uuid);
CALL pg_temp.ambil('faktur');
RESET ROLE;
DO $$
DECLARE k text[];
BEGIN
  FOREACH k SLICE 1 IN ARRAY ARRAY[['f','{kpi,invoiced}'],['f','{kpi,collected}'],['f','{kpi,outstanding}'],['o','{kpi,revenue}'],['p','{total}'],['h','{piutang,belumLunas}'],['k','{tagihan,belumLunas}']] LOOP
    DECLARE a numeric; b numeric; BEGIN
      EXECUTE format('SELECT (%I #>> %L)::numeric FROM ukur WHERE tahap = ''bayar''', k[1], k[2]) INTO a;
      EXECUTE format('SELECT (%I #>> %L)::numeric FROM ukur WHERE tahap = ''faktur''', k[1], k[2]) INTO b;
      ASSERT a = b, format('setelah jadi faktur %s %s berubah %s -> %s', k[1], k[2], a, b);
    END;
  END LOOP;
  ASSERT NOT has_table_privilege('authenticated', 'public._uang_masuk', 'SELECT') AND NOT has_table_privilege('anon', 'public._uang_masuk', 'SELECT')
     AND NOT has_table_privilege('authenticated', 'public._tagihan_semua', 'SELECT'), 'tampilan uang tidak bisa dibaca langsung';
END $$;
ROLLBACK;
\echo 'RINGKASAN TAGIHAN KASIR LOLOS'
