-- 183: Penerima mengambil barang sendiri di gudang tujuan. Kepala Gudang tujuan mencatat bukti terima (nama, foto, tanda tangan, kondisi) untuk resi AT_DEST_HUB yang tujuan akhirnya kota ini;
--      gerbang pembayaran sama dengan sebelum barang diantar (retail lunas dulu, COD dikecualikan, PKS lewat invoice).
DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.record_pod'::regproc); n := d;
  n := replace(n, 'cn text := nullif(btrim(coalesce(p_condition_note, '''')), '''');', 'cn text := nullif(btrim(coalesce(p_condition_note, '''')), ''''); ambil boolean := false;');
  n := replace(n, '  IF s.status <> ''OUT_FOR_DELIVERY'' THEN
    RAISE EXCEPTION ''Barang belum dalam pengantaran. Status sekarang %.'', s.status; END IF;',
'  IF s.status = ''AT_DEST_HUB'' AND r = ''HUB_MANAGER'' AND s.dest_id IS NOT DISTINCT FROM b THEN
    IF NOT (lower(coalesce(s.dest_regency, '''')) LIKE ''%'' || lower(coalesce((SELECT bp.city FROM public.branches_partners bp WHERE bp.id = b), ''~'')) || ''%'') THEN
      RAISE EXCEPTION ''Barang ini transit, tujuan akhirnya kota lain. Teruskan lewat distribusi, bukan diambil di sini.''; END IF;
    IF coalesce(s.extra->>''caraBayar'', '''') <> ''COD'' AND EXISTS (
         SELECT 1 FROM public.invoices v WHERE v.shipment_id = p_id AND v.status IN (''UNPAID'',''PARTIAL'') AND v.billing_rule = ''SEBELUM_DOORING'') THEN
      RAISE EXCEPTION ''Ongkir resi ini belum lunas. Customer retail wajib melunasi sebelum barang diambil. Minta Kasir atau Finance mencatat pembayarannya dulu.''; END IF;
    PERFORM public._gate_bayar(p_id);
    ambil := true;
  ELSIF s.status <> ''OUT_FOR_DELIVERY'' THEN
    RAISE EXCEPTION ''Barang belum dalam pengantaran. Status sekarang %.'', s.status; END IF;');
  n := replace(n, '''Diterima oleh '' || rec ||', 'CASE WHEN ambil THEN ''Diambil sendiri di gudang oleh '' ELSE ''Diterima oleh '' END || rec ||');
  IF n = d OR position('ambil boolean' in n) = 0 OR position('ambil := true' in n) = 0 OR position('Diambil sendiri di gudang oleh' in n) = 0 THEN RAISE EXCEPTION 'pola record_pod tidak ditemukan'; END IF;
  EXECUTE n;
END $$;
