-- Lanjutan 254: ringkasan Keuangan, umur piutang, dan dashboard Pemilik, Kepala Cabang, serta Kepala Gudang
-- masih membaca faktur saja, sehingga tagihan dan uang yang dicatat Kasir tidak terhitung.
CREATE OR REPLACE VIEW public._tagihan_semua WITH (security_invoker = true) AS
  SELECT i.id, i.shipment_id, i.total, i.status::text AS status, i.due_date, i.created_at,
         (SELECT coalesce(sum(pa.amount), 0) FROM public.payment_allocations pa WHERE pa.invoice_id = i.id) AS dibayar,
         i.company_id, i.invoice_no AS nomor, i.public_token, i.tempo_days, 'FAKTUR'::text AS sumber
    FROM public.invoices i
  UNION ALL
  SELECT k.id, k.id, k.total,
         CASE WHEN k.gate OR k.bayar >= k.total THEN 'PAID' WHEN k.bayar > 0 THEN 'PARTIAL' ELSE 'UNPAID' END,
         NULL::date, k.tgl, CASE WHEN k.gate THEN k.total ELSE least(k.bayar, k.total) END,
         k.company_id, k.resi_no, NULL::text, NULL::int, 'KASIR'
    FROM (SELECT s.id, s.company_id, s.resi_no, (s.extra->'tagihanKasir'->>'total')::bigint AS total,
                 coalesce(nullif(s.extra->'tagihanKasir'->>'at', '')::timestamptz, s.created_at) AS tgl,
                 EXISTS (SELECT 1 FROM public.shipment_pay_gate g WHERE g.shipment_id = s.id) AS gate,
                 (SELECT coalesce(sum(p.amount), 0) FROM public.shipment_payments sp JOIN public.payments p ON p.id = sp.payment_id
                   WHERE sp.shipment_id = s.id AND p.voided_at IS NULL) AS bayar
            FROM public.shipments s
           WHERE s.status::text <> 'CANCELLED' AND s.extra->'tagihanKasir'->>'total' IS NOT NULL
             AND NOT EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = s.id AND v.status <> 'VOID')) k;
REVOKE ALL ON public._tagihan_semua FROM PUBLIC, anon, authenticated;

-- Uang masuk, tiap rupiah sekali: yang sudah dialokasikan ke faktur, ditambah sisa pembayaran Kasir yang belum.
CREATE OR REPLACE VIEW public._uang_masuk WITH (security_invoker = true) AS
  SELECT p.id AS payment_id, i.shipment_id, i.id AS invoice_id, i.invoice_no AS nomor,
         p.method, p.reference, p.paid_at, p.recorded_by, a.amount::bigint AS amount
    FROM public.payment_allocations a JOIN public.payments p ON p.id = a.payment_id JOIN public.invoices i ON i.id = a.invoice_id
   WHERE p.voided_at IS NULL
  UNION ALL
  SELECT p.id, s.id, NULL::uuid, s.resi_no, p.method, p.reference, p.paid_at, p.recorded_by, (p.amount - x.dipakai)::bigint
    FROM public.shipment_payments sp JOIN public.payments p ON p.id = sp.payment_id JOIN public.shipments s ON s.id = sp.shipment_id
    CROSS JOIN LATERAL (SELECT coalesce(sum(a.amount), 0) AS dipakai FROM public.payment_allocations a WHERE a.payment_id = p.id) x
   WHERE p.voided_at IS NULL AND p.amount > x.dipakai;
REVOKE ALL ON public._uang_masuk FROM PUBLIC, anon, authenticated;

CREATE FUNCTION pg_temp._ganti(p_fn text, p_lama text, p_baru text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef(oid) INTO STRICT d FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = p_fn;
  IF position(p_lama IN d) = 0 THEN RAISE EXCEPTION 'Potongan tidak ditemukan di %: %', p_fn, p_lama; END IF;
  EXECUTE replace(d, p_lama, p_baru);
END $$;

-- Ringkasan Keuangan
SELECT pg_temp._ganti('finance_overview', 'i.total - public.invoice_paid(i.id) AS outst FROM public.invoices i', 'i.total - i.dibayar AS outst FROM public._tagihan_semua i');
SELECT pg_temp._ganti('finance_overview', 'public.invoices WHERE', 'public._tagihan_semua WHERE');
SELECT pg_temp._ganti('finance_overview',
  '(SELECT coalesce(sum(a.amount), 0) FROM public.payment_allocations a JOIN public.payments p ON p.id = a.payment_id WHERE p.paid_at >= t0 AND p.paid_at < t1)',
  '(SELECT coalesce(sum(amount), 0) FROM public._uang_masuk WHERE paid_at >= t0 AND paid_at < t1)');
SELECT pg_temp._ganti('finance_overview',
  'SELECT p.method, sum(a.amount) amt, count(*) n FROM public.payment_allocations a JOIN public.payments p ON p.id = a.payment_id
    WHERE p.paid_at >= t0 AND p.paid_at < t1 GROUP BY p.method',
  'SELECT method, sum(amount) amt, count(*) n FROM public._uang_masuk
    WHERE paid_at >= t0 AND paid_at < t1 GROUP BY method');
SELECT pg_temp._ganti('finance_overview',
  'SELECT (p.paid_at AT TIME ZONE ''Asia/Makassar'')::date AS day, sum(a.amount) amt FROM public.payment_allocations a JOIN public.payments p ON p.id = a.payment_id WHERE p.paid_at >= t0 AND p.paid_at < t1 GROUP BY 1',
  'SELECT (paid_at AT TIME ZONE ''Asia/Makassar'')::date AS day, sum(amount) amt FROM public._uang_masuk WHERE paid_at >= t0 AND paid_at < t1 GROUP BY 1');
DO $$
DECLARE d text; a int; b int;
BEGIN
  SELECT pg_get_functiondef(oid) INTO STRICT d FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = 'finance_overview';
  a := position('SELECT coalesce(jsonb_agg(jsonb_build_object(''invoiceId''' IN d);
  b := position('RETURN jsonb_build_object(''generatedAt''' IN d);
  IF a = 0 OR b <= a THEN RAISE EXCEPTION 'Daftar pembayaran terbaru tidak ditemukan.'; END IF;
  EXECUTE left(d, a - 1)
    || 'SELECT coalesce(jsonb_agg(jsonb_build_object(''invoiceId'', m.invoice_id, ''shipmentId'', m.shipment_id, ''invoiceNo'', m.nomor, ''method'', m.method, ''amount'', m.amount, ''reference'', m.reference, ''at'', m.paid_at, ''by'', u.full_name) ORDER BY m.paid_at DESC), ''[]''::jsonb) INTO recent
  FROM (SELECT * FROM public._uang_masuk ORDER BY paid_at DESC LIMIT 10) m LEFT JOIN public.users u ON u.id = m.recorded_by;
  '
    || substr(d, b);
END $$;

-- Umur piutang. Tagihan Kasir tidak punya jatuh tempo (dibayar paling lambat saat barang diserahkan): dihitung belum jatuh tempo.
SELECT pg_temp._ganti('piutang_umur', 'i.invoice_no, i.public_token,', 'i.nomor AS invoice_no, i.public_token,');
SELECT pg_temp._ganti('piutang_umur', 'i.total - coalesce((SELECT sum(pa.amount) FROM public.payment_allocations pa JOIN public.payments p ON p.id = pa.payment_id
                                  WHERE pa.invoice_id = i.id AND p.voided_at IS NULL), 0) AS sisa', 'i.total - i.dibayar AS sisa');
SELECT pg_temp._ganti('piutang_umur', 'coalesce(i.due_date::date, (i.created_at AT TIME ZONE ''Asia/Makassar'')::date + coalesce(i.tempo_days, 0)) AS jatuh_tempo',
  'CASE WHEN i.sumber = ''KASIR'' THEN hari ELSE coalesce(i.due_date::date, (i.created_at AT TIME ZONE ''Asia/Makassar'')::date + coalesce(i.tempo_days, 0)) END AS jatuh_tempo');
SELECT pg_temp._ganti('piutang_umur', 'public.invoices i', 'public._tagihan_semua i');

-- Dashboard Pemilik
SELECT pg_temp._ganti('owner_dashboard', 'coalesce(sum(total), 0) FROM public.invoices WHERE status IN (''UNPAID'',''PARTIAL'')', 'coalesce(sum(total - dibayar), 0) FROM public.invoices WHERE status IN (''UNPAID'',''PARTIAL'')');
SELECT pg_temp._ganti('owner_dashboard', '''amount'', coalesce(sum(total), 0)', '''amount'', coalesce(sum(total - dibayar), 0)');
SELECT pg_temp._ganti('owner_dashboard', 'public.invoices', 'public._tagihan_semua');

-- Kepala Cabang dan Kepala Gudang
SELECT pg_temp._ganti('kacab_dashboard', '''belumLunas'', (SELECT coalesce(sum(i.total), 0)', '''belumLunas'', (SELECT coalesce(sum(i.total - i.dibayar), 0)');
SELECT pg_temp._ganti('kacab_dashboard', 'public.invoices', 'public._tagihan_semua');
SELECT pg_temp._ganti('hub_dashboard', '''belumLunas'', coalesce(sum(i.total)', '''belumLunas'', coalesce(sum(i.total - i.dibayar)');
SELECT pg_temp._ganti('hub_dashboard', '''jatuhTempo'', coalesce(sum(i.total)', '''jatuhTempo'', coalesce(sum(i.total - i.dibayar)');
SELECT pg_temp._ganti('hub_dashboard', 'public.invoices', 'public._tagihan_semua');

-- Ringkasan harian Pemilik
SELECT pg_temp._ganti('owner_daily_summary', 'coalesce(sum(total), 0) FROM public.invoices WHERE status IN (''UNPAID'',''PARTIAL'')', 'coalesce(sum(total - dibayar), 0) FROM public.invoices WHERE status IN (''UNPAID'',''PARTIAL'')');
SELECT pg_temp._ganti('owner_daily_summary', 'public.invoices', 'public._tagihan_semua');
SELECT pg_temp._ganti('owner_daily_summary', 'FROM public.payments WHERE ', 'FROM public.payments WHERE voided_at IS NULL AND ');
