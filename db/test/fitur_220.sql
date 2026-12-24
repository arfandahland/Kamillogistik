\set ON_ERROR_STOP on
-- 220: umur piutang, laba per cabang, antrean WhatsApp, posisi driver.
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ DECLARE a jsonb; r jsonb; BEGIN
  r := public.piutang_umur();
  ASSERT r ? 'bucket' AND r ? 'pelanggan', 'laporan umur piutang terbentuk';
  r := public.profit_report(current_date - 30, current_date);
  ASSERT r ? 'cabang', 'laba per cabang ada';
  r := public.wa_siapkan();
  ASSERT r ? 'status' AND r ? 'tagih', 'antrean WA disiapkan';
  r := public.wa_siapkan();
  ASSERT (r->>'status')::int = 0 AND (r->>'tagih')::int = 0, 'tidak ada pesan ganda';
  ASSERT jsonb_typeof(public.wa_antrean_list('ANTRE')) = 'array', 'daftar antrean';
  ASSERT jsonb_typeof(public.driver_posisi_list()) = 'array', 'daftar posisi driver';
END $$;
SELECT t.fails($$select public.driver_ping(-6.2, 106.8)$$, 'izin');
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.piutang_umur()$$, 'izin');
SELECT t.fails($$select public.driver_posisi_list()$$, 'izin');
RESET ROLE;
-- data nyata: resi baru dengan nomor HP sah menghasilkan satu pesan WhatsApp status
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim WA','081234567890','Penerima WA','081298765432','Makassar',1,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.wa', a->>'resiNo', false);
END $$;
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ DECLARE r jsonb; ada int; BEGIN
  r := public.wa_siapkan();
  SELECT count(*) INTO ada FROM jsonb_array_elements(public.wa_antrean_list('ANTRE')) x WHERE x->>'pesan' LIKE '%' || current_setting('t.wa') || '%' AND x->>'phone' = '6281234567890';
  ASSERT ada = 1, 'pesan WA untuk resi baru ada tepat satu, dapat ' || ada || ' dari ' || r::text;
  PERFORM public.wa_tandai((SELECT (x->>'id')::uuid FROM jsonb_array_elements(public.wa_antrean_list('ANTRE')) x WHERE x->>'pesan' LIKE '%' || current_setting('t.wa') || '%' LIMIT 1), 'TERKIRIM');
  ASSERT (SELECT count(*) FROM jsonb_array_elements(public.wa_antrean_list('TERKIRIM')) x WHERE x->>'pesan' LIKE '%' || current_setting('t.wa') || '%') = 1, 'ditandai terkirim';
END $$;
RESET ROLE;
SELECT 'FITUR 220 LOLOS' AS hasil;
