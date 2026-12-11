-- Cari cepat: kode resi, kode barang, dan kode manifest dicocokkan TANPA tanda hubung,
-- sehingga "KMLJKTMKS261211" atau "kml jkt mks" tetap menemukan KML-JKT-MKS-...
DO $mig$
DECLARE d text;
BEGIN
  d := pg_get_functiondef('public.staff_search(text,integer)'::regprocedure);
  d := replace(d, 's.resi_no LIKE ''%'' || qc || ''%''', 'replace(s.resi_no, ''-'', '''') LIKE ''%'' || replace(qc, ''-'', '''') || ''%''');
  d := replace(d, 'i.barcode LIKE ''%'' || qc || ''%''', 'replace(i.barcode, ''-'', '''') LIKE ''%'' || replace(qc, ''-'', '''') || ''%''');
  d := replace(d, 'm.code LIKE ''%'' || qc || ''%''', 'replace(m.code, ''-'', '''') LIKE ''%'' || replace(qc, ''-'', '''') || ''%''');
  IF position('replace(s.resi_no' in d) = 0 THEN RAISE EXCEPTION 'staff_search: pola tidak ditemukan'; END IF;
  EXECUTE d;
END $mig$;
