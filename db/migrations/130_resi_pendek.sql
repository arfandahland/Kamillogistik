-- Resi pendek: KML-JKT-MKS-261211-0001 (asal, tujuan, tanggal, urutan hari itu dari kota asal).
-- Tanpa huruf moda/cara masuk, jam, dan huruf pemeriksa (moda dan cara masuk sudah tersimpan di data resi).
-- Resi lama (format panjang) tetap sah dan tetap bisa dilacak. Kode manifest tidak berubah.
DO $mig$
DECLARE f regprocedure; d text; n int := 0;
BEGIN
  FOR f IN SELECT p.oid::regprocedure FROM pg_proc p JOIN pg_namespace ns ON ns.oid = p.pronamespace
           WHERE ns.nspname = 'public' AND p.proname IN ('create_shipment_full', 'create_shipment', 'shipment_forward_child')
  LOOP
    d := pg_get_functiondef(f);
    d := regexp_replace(d,
      'body := ''KML-''.*?lpad\(seqn::text, 4, ''0''\);\s*resi := body \|\| ''-'' \|\| public\.resi_check\(body\);',
      E'body := ''KML-'' || oc || ''-'' || dc || ''-'' || to_char(ts, ''YYMMDD'') || ''-'' || lpad(seqn::text, 4, ''0'');\n  resi := body;');
    IF position('public.resi_check(body)' in d) > 0 OR position('''HH24MI''' in d) > 0 THEN
      RAISE EXCEPTION 'resi pendek: pola tidak ditemukan di %', f;
    END IF;
    EXECUTE d; n := n + 1;
  END LOOP;
  IF n <> 3 THEN RAISE EXCEPTION 'resi pendek: diharapkan 3 fungsi, dapat %', n; END IF;
END $mig$;
