-- 208 (arahan pemilik, 22 Des 2026): satu akun gerai (Kasir/MITRA_POS) mengelola semua di gerainya.
-- Tahap 1, keuangan gerai: bayar tujuan, pengeluaran, dan inventaris untuk Kasir, terbatas pada cabang/gerai sendiri
-- (cara pembatasan sama dengan Admin Keuangan Cabang: my_branch()). Peran yang sudah ada tidak dicabut.
CREATE OR REPLACE FUNCTION pg_temp._gerai(n text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE d text; d2 text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE p.proname = n AND p.pronamespace = 'public'::regnamespace;
  IF d IS NULL THEN RAISE EXCEPTION 'fungsi % tidak ada', n; END IF;
  d2 := replace(d, 'ARRAY[''FINANCE_CABANG'',', 'ARRAY[''FINANCE_CABANG'',''MITRA_POS'',');
  d2 := replace(d2, 'r = ''FINANCE_CABANG''', 'r IN (''FINANCE_CABANG'',''MITRA_POS'')');
  d2 := replace(d2, 'r <> ''FINANCE_CABANG''', 'r NOT IN (''FINANCE_CABANG'',''MITRA_POS'')');
  IF d2 = d THEN RAISE EXCEPTION 'tidak ada yang berubah di %', n; END IF;
  IF position('''MITRA_POS''' IN d2) = 0 THEN RAISE EXCEPTION 'MITRA_POS tidak masuk di %', n; END IF;
  EXECUTE d2;
END $$;

SELECT pg_temp._gerai(n) FROM unnest(ARRAY['bayar_tujuan_list','bayar_tujuan_set','inventaris_add','inventaris_ubah','inventaris_lepas','inventaris_list','pengeluaran_add','pengeluaran_batal','pengeluaran_list']) n;
