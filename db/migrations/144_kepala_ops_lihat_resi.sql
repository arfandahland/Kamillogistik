-- Kepala Operasional membuka detail resi dari halaman Tugas dan Stok ("Anda tidak punya izin").
-- Fungsi baca di bawah belum memuat KEPALA_OPS pada require_role; ditambahkan di sini.
DO $$
DECLARE f text; d text;
BEGIN
  FOREACH f IN ARRAY ARRAY['staff_get_shipment','staff_directory','get_pod','marketing_nama_resi'] LOOP
    SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public' AND p.proname = f;
    IF d IS NOT NULL AND d !~ 'require_role\(ARRAY\[[^\]]*KEPALA_OPS' THEN
      d := regexp_replace(d, 'require_role\(ARRAY\[', 'require_role(ARRAY[''KEPALA_OPS'',');
      EXECUTE d;
    END IF;
  END LOOP;
END $$;
