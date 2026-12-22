-- 206: Rekap pajak untuk Finance: PPN keluaran (dari tagihan resi), PPN masukan (dari pengeluaran bernota PPN), dan laba rugi ringkas per periode.
-- Estimasi bahan pelaporan, bukan pengganti pembukuan atau faktur pajak resmi (Coretax). NPWP pelanggan tidak ditampilkan di sini.
CREATE OR REPLACE FUNCTION public.finance_pajak_rekap(p_dari date, p_sampai date)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE hasil jsonb; pl jsonb;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','FINANCE']);
  IF p_dari IS NULL OR p_sampai IS NULL OR p_sampai < p_dari THEN RAISE EXCEPTION 'Rentang tanggal tidak benar.'; END IF;
  IF p_sampai - p_dari > 366 THEN RAISE EXCEPTION 'Rentang tanggal paling lama 1 tahun.'; END IF;
  pl := public.profit_report(p_dari, p_sampai);
  WITH kasir AS (
    SELECT s.id AS shipment_id, s.resi_no, NULL::text AS invoice_no, s.company_id,
           (coalesce(nullif(s.extra->'tagihanKasir'->>'at', '')::timestamptz, s.created_at) AT TIME ZONE 'Asia/Makassar')::date AS tgl,
           (s.extra->'tagihanKasir'->>'total')::bigint AS total, coalesce((s.extra->'tagihanKasir'->>'ppn')::bigint, 0) AS ppn
      FROM public.shipments s
     WHERE s.extra->'tagihanKasir'->>'total' IS NOT NULL AND s.status::text <> 'CANCELLED'
  ), inv AS (
    SELECT i.shipment_id, s.resi_no, i.invoice_no, i.company_id, (i.created_at AT TIME ZONE 'Asia/Makassar')::date AS tgl, i.total,
           coalesce((i.calc_snapshot->>'ppn')::bigint, 0) AS ppn
      FROM public.invoices i JOIN public.shipments s ON s.id = i.shipment_id
     WHERE i.status <> 'VOID' AND s.status::text <> 'CANCELLED' AND s.extra->'tagihanKasir'->>'total' IS NULL
  ), semua AS (
    SELECT * FROM kasir UNION ALL SELECT * FROM inv
  ), dalam AS (
    SELECT x.*, c.name AS perusahaan FROM semua x LEFT JOIN public.companies c ON c.id = x.company_id WHERE x.tgl BETWEEN p_dari AND p_sampai
  ), pgl AS (
    SELECT * FROM public.pengeluaran p WHERE p.status = 'AKTIF' AND p.tanggal BETWEEN p_dari AND p_sampai
  )
  SELECT jsonb_build_object(
    'keluaran', jsonb_build_object(
      'jumlahResi', (SELECT count(*) FROM dalam), 'jumlahBerPpn', (SELECT count(*) FROM dalam WHERE ppn > 0),
      'total', (SELECT coalesce(sum(total), 0) FROM dalam), 'ppn', (SELECT coalesce(sum(ppn), 0) FROM dalam),
      'dpp', (SELECT coalesce(sum(total - ppn), 0) FROM dalam),
      'dppBerPpn', (SELECT coalesce(sum(total - ppn), 0) FROM dalam WHERE ppn > 0),
      'items', coalesce((SELECT jsonb_agg(jsonb_build_object('resiNo', d.resi_no, 'invoiceNo', d.invoice_no, 'tgl', d.tgl, 'pelanggan', coalesce(d.perusahaan, 'Perorangan'),
          'dpp', d.total - d.ppn, 'ppn', d.ppn, 'total', d.total) ORDER BY d.tgl, d.resi_no) FROM dalam d WHERE d.ppn > 0), '[]'::jsonb)),
    'masukan', jsonb_build_object(
      'ppn', (SELECT coalesce(sum(ppn), 0) FROM pgl), 'jumlah', (SELECT count(*) FROM pgl WHERE ppn > 0),
      'items', coalesce((SELECT jsonb_agg(jsonb_build_object('tgl', g.tanggal, 'cabang', bp.name, 'kategori', g.kategori, 'vendor', g.vendor, 'noNota', g.no_nota,
          'ppn', g.ppn, 'jumlah', g.jumlah) ORDER BY g.tanggal, g.created_at) FROM pgl g JOIN public.branches_partners bp ON bp.id = g.branch_id WHERE g.ppn > 0), '[]'::jsonb)),
    'labaRugi', jsonb_build_object(
      'pendapatanDpp', (SELECT coalesce(sum(total - ppn), 0) FROM dalam),
      'hpp', coalesce((pl->'total'->>'hpp')::bigint, 0), 'biayaManifest', coalesce((pl->'total'->>'biayaManifest')::bigint, 0),
      'pengeluaran', (SELECT coalesce(sum(jumlah), 0) FROM pgl),
      'perKategori', coalesce((SELECT jsonb_agg(jsonb_build_object('kategori', k, 'jumlah', j) ORDER BY j DESC) FROM (SELECT kategori AS k, sum(jumlah) AS j FROM pgl GROUP BY kategori) q), '[]'::jsonb))
  ) INTO hasil;
  RETURN hasil;
END $$;
REVOKE ALL ON FUNCTION public.finance_pajak_rekap(date, date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.finance_pajak_rekap(date, date) TO authenticated;
