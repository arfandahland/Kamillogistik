-- 164: Skema layanan (DTD, DTP, PTD, PTP), jenis muatan (LCL, FCL, LTL, FTL), dan ukuran kontainer ikut tersimpan di isian resi (extra).
-- Dipakai Kasir sebagai dasar komponen harga di invoice dan tercetak di dokumen. Resi lama tanpa isian tetap valid.
DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public._clean_extra'::regproc);
  n := replace(d, '''suratJalanKembali'', sj, ''rincian''',
    '''skema'', CASE WHEN e->>''skema'' IN (''DTD'',''DTP'',''PTD'',''PTP'') THEN e->>''skema'' END, ''muatan'', CASE WHEN e->>''muatan'' IN (''LCL'',''FCL'',''LTL'',''FTL'') THEN e->>''muatan'' END, ''kontainer'', CASE WHEN e->>''muatan'' = ''FCL'' AND e->>''kontainer'' IN (''20'',''40'',''40HC'') THEN e->>''kontainer'' END, ''suratJalanKembali'', sj, ''rincian''');
  IF n = d THEN RAISE EXCEPTION 'pola _clean_extra tidak ditemukan'; END IF;
  EXECUTE n;
END $$;
