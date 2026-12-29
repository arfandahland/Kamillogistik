\set ON_ERROR_STOP on
-- Omzet laporan Pemilik harus memuat resi berharga Kasir (tanpa faktur) dan tidak menghitung ganda faktur.
BEGIN;
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$
DECLARE d date := (now() AT TIME ZONE 'Asia/Makassar')::date;
BEGIN
  PERFORM set_config('t.omzet', public.owner_report(d - 29, d)->'ringkas'->>'omzet', true);
  PERFORM public.owner_insights(); PERFORM public.owner_penjualan_owner(); PERFORM public.marketing_report();
END $$;
RESET ROLE;
DO $$
DECLARE d date := (now() AT TIME ZONE 'Asia/Makassar')::date; k numeric; b numeric;
BEGIN
  SELECT coalesce(sum(total), 0) INTO k FROM public._tagihan_semua v WHERE v.status <> 'VOID'
     AND v.created_at >= ((d - 29)::timestamp AT TIME ZONE 'Asia/Makassar') AND v.created_at < ((d + 1)::timestamp AT TIME ZONE 'Asia/Makassar');
  ASSERT current_setting('t.omzet')::numeric = k, 'omzet laporan sama dengan sumber tagihan: ' || current_setting('t.omzet') || ' vs ' || k;
  ASSERT NOT EXISTS (SELECT 1 FROM public._tagihan_semua v JOIN public.invoices i ON i.shipment_id = v.shipment_id AND i.status <> 'VOID'
                      WHERE v.status <> 'VOID' AND v.id = v.shipment_id), 'tidak ada hitungan ganda';
  SELECT coalesce(sum(total), 0) INTO b FROM public.invoices WHERE status <> 'VOID';
  ASSERT (SELECT coalesce(sum(total), 0) FROM public._tagihan_semua WHERE status <> 'VOID') >= b, 'faktur tetap terhitung';
  ASSERT NOT has_table_privilege('authenticated', 'public._tagihan_semua', 'SELECT') AND NOT has_table_privilege('anon', 'public._tagihan_semua', 'SELECT'), 'tampilan tagihan tidak bisa dibaca langsung';
END $$;
ROLLBACK;
\echo 'OMZET TAGIHAN KASIR LOLOS'
