-- Laporan omzet hanya membaca faktur, padahal Kasir menetapkan harga di resi tanpa membuat faktur,
-- sehingga Laporan Pemilik, kartu penjualan, dan omzet/komisi marketing tampil Rp0.
-- Sumber tagihan kini satu: faktur tidak batal, DITAMBAH resi berharga Kasir yang belum punya faktur.
CREATE OR REPLACE VIEW public._tagihan_semua WITH (security_invoker = true) AS
  SELECT i.id, i.shipment_id, i.total, i.status::text AS status, i.due_date, i.created_at,
         (SELECT coalesce(sum(pa.amount), 0) FROM public.payment_allocations pa WHERE pa.invoice_id = i.id) AS dibayar
    FROM public.invoices i
  UNION ALL
  SELECT k.id, k.id, k.total,
         CASE WHEN k.gate OR k.bayar >= k.total THEN 'PAID' WHEN k.bayar > 0 THEN 'PARTIAL' ELSE 'UNPAID' END,
         NULL::date, k.tgl, CASE WHEN k.gate THEN k.total ELSE least(k.bayar, k.total) END
    FROM (SELECT s.id, (s.extra->'tagihanKasir'->>'total')::bigint AS total,
                 coalesce(nullif(s.extra->'tagihanKasir'->>'at', '')::timestamptz, s.created_at) AS tgl,
                 EXISTS (SELECT 1 FROM public.shipment_pay_gate g WHERE g.shipment_id = s.id) AS gate,
                 (SELECT coalesce(sum(p.amount), 0) FROM public.shipment_payments sp JOIN public.payments p ON p.id = sp.payment_id
                   WHERE sp.shipment_id = s.id AND p.voided_at IS NULL) AS bayar
            FROM public.shipments s
           WHERE s.status::text <> 'CANCELLED' AND s.extra->'tagihanKasir'->>'total' IS NOT NULL
             AND NOT EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = s.id AND v.status <> 'VOID')) k;
REVOKE ALL ON public._tagihan_semua FROM PUBLIC, anon, authenticated;

DO $$
DECLARE r record; d text;
BEGIN
  FOR r IN SELECT p.oid, p.proname FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace
             AND p.proname IN ('owner_report','owner_insights','owner_penjualan_owner','marketing_dashboard','marketing_komisi_saya','marketing_peringkat','marketing_report') LOOP
    d := pg_get_functiondef(r.oid);
    IF r.proname = 'owner_report' THEN
      d := regexp_replace(d, '''terbayar'',\s+\(SELECT [^\n]*\n', E'''terbayar'',      (SELECT coalesce(sum(dibayar), 0) FROM public.invoices WHERE status <> ''VOID'' AND created_at >= t0 AND created_at < t1),\n');
    END IF;
    IF position('public.invoices' IN d) = 0 THEN RAISE EXCEPTION 'Sumber tagihan tidak ditemukan di %', r.proname; END IF;
    EXECUTE replace(d, 'public.invoices', 'public._tagihan_semua');
  END LOOP;
END $$;
