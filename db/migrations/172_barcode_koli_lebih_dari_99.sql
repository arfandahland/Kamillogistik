-- 172: Perbaiki nomor koli di atas 99. lpad(i, 2) memotong "100" jadi "10" sehingga resi 100+ koli gagal (barcode kembar).
-- Nomor koli kini 2 digit untuk 1-99 dan selebar angkanya untuk 100+ (…-100, …-1000).
DO $$
DECLARE r record; n text; k int := 0;
BEGIN
  FOR r IN SELECT p.oid, pg_get_functiondef(p.oid) AS d FROM pg_proc p JOIN pg_namespace s ON s.oid = p.pronamespace
           WHERE s.nspname = 'public' AND p.prokind = 'f' AND (pg_get_functiondef(p.oid) LIKE '%lpad(i::text, 2, ''0'')%' OR pg_get_functiondef(p.oid) LIKE '%lpad(k::text, 2, ''0'')%')
  LOOP
    n := replace(replace(r.d, 'lpad(i::text, 2, ''0'')', 'lpad(i::text, greatest(2, length(i::text)), ''0'')'), 'lpad(k::text, 2, ''0'')', 'lpad(k::text, greatest(2, length(k::text)), ''0'')');
    IF n <> r.d THEN EXECUTE n; k := k + 1; END IF;
  END LOOP;
  IF k = 0 THEN RAISE EXCEPTION 'tidak ada fungsi nomor koli yang diperbaiki'; END IF;
END $$;
