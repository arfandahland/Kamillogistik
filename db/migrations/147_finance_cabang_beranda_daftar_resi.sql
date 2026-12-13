-- Beranda Admin Keuangan Cabang memanggil staff_list_shipments, tetapi perannya belum terdaftar ("Anda tidak punya izin").
DO $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = 'staff_list_shipments';
  IF d !~ 'require_role\(ARRAY\[[^\]]*FINANCE_CABANG' THEN
    d := regexp_replace(d, 'require_role\(ARRAY\[', 'require_role(ARRAY[''FINANCE_CABANG'',');
    EXECUTE d;
  END IF;
END $$;
