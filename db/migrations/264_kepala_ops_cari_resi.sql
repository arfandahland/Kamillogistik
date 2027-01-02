-- 264: Kepala Operasional boleh mencari resi dan manifest cabangnya sendiri (asal atau tujuan), tanpa nomor tagihan.
CREATE OR REPLACE FUNCTION pg_temp.ganti(p_fn text, p_lama text, p_baru text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE d text; n int;
BEGIN
  SELECT count(*) INTO n FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = p_fn;
  IF n <> 1 THEN RAISE EXCEPTION 'Fungsi % harus tepat satu, ada %', p_fn, n; END IF;
  SELECT pg_get_functiondef(oid) INTO d FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = p_fn;
  IF position(p_lama IN d) = 0 THEN RAISE EXCEPTION 'Potongan tidak ditemukan di %: %', p_fn, p_lama; END IF;
  EXECUTE replace(d, p_lama, p_baru);
END $$;

SELECT pg_temp.ganti('staff_search', $a$require_role(ARRAY['SUPER_ADMIN',$a$, $b$require_role(ARRAY['KEPALA_OPS','SUPER_ADMIN',$b$);
SELECT pg_temp.ganti('staff_search', $a$r IN ('HUB_MANAGER','WAREHOUSE','MITRA_POS','DEPO','CS_SALES') AND$a$, $b$r IN ('HUB_MANAGER','WAREHOUSE','KEPALA_OPS','MITRA_POS','DEPO','CS_SALES') AND$b$);
SELECT pg_temp.ganti('staff_search', $a$IF r IN ('SUPER_ADMIN','OWNER','HUB_MANAGER',$a$, $b$IF r IN ('KEPALA_OPS','SUPER_ADMIN','OWNER','HUB_MANAGER',$b$);
SELECT pg_temp.ganti('staff_list_shipments', $a$require_role(ARRAY['FINANCE_CABANG',$a$, $b$require_role(ARRAY['KEPALA_OPS','FINANCE_CABANG',$b$);
SELECT pg_temp.ganti('staff_list_shipments', $a$r IN ('HUB_MANAGER','WAREHOUSE','MITRA_POS','DEPO','CS_SALES','KEPALA_CABANG') AND$a$, $b$r IN ('HUB_MANAGER','WAREHOUSE','KEPALA_OPS','MITRA_POS','DEPO','CS_SALES','KEPALA_CABANG') AND$b$);
