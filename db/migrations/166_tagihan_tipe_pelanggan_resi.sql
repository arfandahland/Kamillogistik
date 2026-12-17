-- 166: Resi menyimpan tipe pelanggan (BIASA, KORPORAT, MITRA) dan tagihan perkiraan dari Kasir (dasar, satuan, qty, tarif, ongkos).
-- Dicetak di resi pelanggan. Final tetap mengikuti timbang gudang tujuan dan invoice. Resi lama tanpa isian tetap valid.
DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public._clean_extra'::regproc);
  n := replace(d, '''kodePt'',',
    '''tipePelanggan'', CASE WHEN e->>''tipePelanggan'' IN (''BIASA'',''KORPORAT'',''MITRA'') THEN e->>''tipePelanggan'' END, ''tagihan'', CASE WHEN jsonb_typeof(e->''tagihan'') = ''object'' AND e->''tagihan''->>''dasar'' IN (''TERBESAR'',''AKTUAL'',''VOLUME'',''KUBIKASI'') AND e->''tagihan''->>''satuan'' IN (''KG'',''M3'') AND (e->''tagihan''->>''qty'') ~ ''^[0-9]+(\.[0-9]+)?$'' AND (e->''tagihan''->>''tarif'') ~ ''^[0-9]+$'' AND (e->''tagihan''->>''ongkos'') ~ ''^[0-9]+$'' THEN jsonb_build_object(''dasar'', e->''tagihan''->>''dasar'', ''satuan'', e->''tagihan''->>''satuan'', ''qty'', (e->''tagihan''->>''qty'')::numeric, ''tarif'', (e->''tagihan''->>''tarif'')::bigint, ''ongkos'', (e->''tagihan''->>''ongkos'')::bigint) END, ''kodePt'',');
  IF n = d THEN RAISE EXCEPTION 'pola _clean_extra tidak ditemukan'; END IF;
  EXECUTE n;
END $$;
