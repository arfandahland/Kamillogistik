-- 242: Dashboard Pemilik (arahan pemilik, 28 Des 2026): omset harian, mingguan, bulanan, masalah belum selesai, dan nilai tiap cabang.
-- Nilai = 100 dikurangi: kendala ×5 (maks 30), klaim ×10 (maks 20), selisih kas ×10 (maks 30), invoice lewat tempo ×2 (maks 20), barang diam >3 hari ×2 (maks 20).
CREATE OR REPLACE FUNCTION public.owner_rapor_cabang() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE hari date := (now() AT TIME ZONE 'Asia/Makassar')::date; minggu date; bulan date; lalu date; hasil jsonb;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER']);
  minggu := date_trunc('week', hari)::date; bulan := date_trunc('month', hari)::date; lalu := (bulan - interval '1 month')::date;
  WITH kirim AS (
    SELECT s.id, s.resi_no, s.status::text AS st, s.updated_at,
           CASE WHEN s.status::text IN ('ARRIVED_DEST_PORT','AT_DEST_HUB','OUT_FOR_DELIVERY','DELIVERED') THEN s.dest_id ELSE s.origin_id END AS pegang,
           s.origin_id
      FROM public.shipments s WHERE s.status::text <> 'CANCELLED'
  ), jual AS (
    SELECT s.origin_id AS cab, (coalesce(nullif(s.extra->'tagihanKasir'->>'at', '')::timestamptz, s.created_at) AT TIME ZONE 'Asia/Makassar')::date AS tgl,
           (s.extra->'tagihanKasir'->>'total')::bigint - coalesce((s.extra->'tagihanKasir'->>'ppn')::bigint, 0) AS nilai
      FROM public.shipments s WHERE s.extra->'tagihanKasir'->>'total' IS NOT NULL AND s.status::text <> 'CANCELLED'
    UNION ALL
    SELECT s.origin_id, (i.created_at AT TIME ZONE 'Asia/Makassar')::date, i.total - coalesce((i.calc_snapshot->>'ppn')::bigint, 0)
      FROM public.invoices i JOIN public.shipments s ON s.id = i.shipment_id
     WHERE i.status <> 'VOID' AND s.status::text <> 'CANCELLED' AND s.extra->'tagihanKasir'->>'total' IS NULL
  ), omset AS (
    SELECT cab, coalesce(sum(nilai) FILTER (WHERE tgl = hari), 0) AS h, coalesce(sum(nilai) FILTER (WHERE tgl BETWEEN minggu AND hari), 0) AS mg,
           coalesce(sum(nilai) FILTER (WHERE tgl BETWEEN bulan AND hari), 0) AS bl, coalesce(sum(nilai) FILTER (WHERE tgl >= lalu AND tgl < bulan), 0) AS bll
      FROM jual WHERE tgl >= least(lalu, minggu) GROUP BY cab
  ), kendala AS (
    SELECT k.pegang AS cab, count(*) AS n FROM public.shipment_issues i JOIN kirim k ON k.id = i.shipment_id WHERE i.status = 'OPEN' GROUP BY 1
  ), klaim AS (
    SELECT k.pegang AS cab, count(*) AS n FROM public.claims c JOIN kirim k ON k.id = c.shipment_id WHERE c.status NOT IN ('SELESAI','DITOLAK') GROUP BY 1
  ), kas AS (
    SELECT branch_id AS cab, count(*) AS n FROM public.cash_closings WHERE status = 'SELISIH' GROUP BY 1
  ), telat AS (
    SELECT s.origin_id AS cab, count(*) AS n FROM public.invoices i JOIN public.shipments s ON s.id = i.shipment_id
     WHERE i.status IN ('UNPAID','PARTIAL') AND i.due_date < hari AND s.status::text <> 'CANCELLED' GROUP BY 1
  ), diam AS (
    SELECT pegang AS cab, count(*) AS n, (array_agg(jsonb_build_object('id', id, 'resiNo', resi_no) ORDER BY updated_at))[1:3] AS contoh
      FROM kirim WHERE st IN ('PICKED_UP','AT_ORIGIN_HUB','SORTED_INVOICED','LOADED','AT_DEST_HUB') AND updated_at < now() - interval '3 days' GROUP BY 1
  ), semua AS (
    SELECT bp.id, bp.name, coalesce(o.h, 0) AS h, coalesce(o.mg, 0) AS mg, coalesce(o.bl, 0) AS bl, coalesce(o.bll, 0) AS bll,
           coalesce(a.n, 0) AS kendala, coalesce(b.n, 0) AS klaim, coalesce(c.n, 0) AS kas, coalesce(d.n, 0) AS telat, coalesce(e.n, 0) AS diam,
           coalesce(to_jsonb(e.contoh), '[]'::jsonb) AS contoh
      FROM public.branches_partners bp
      LEFT JOIN omset o ON o.cab = bp.id LEFT JOIN kendala a ON a.cab = bp.id LEFT JOIN klaim b ON b.cab = bp.id
      LEFT JOIN kas c ON c.cab = bp.id LEFT JOIN telat d ON d.cab = bp.id LEFT JOIN diam e ON e.cab = bp.id
     WHERE bp.status = 'ACTIVE' AND (bp.type = 'HUB' OR o.cab IS NOT NULL OR a.n > 0 OR b.n > 0 OR c.n > 0 OR d.n > 0 OR e.n > 0)
  )
  SELECT jsonb_build_object('tanggal', hari, 'cabang', coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'nama', x.name,
      'hari', x.h, 'minggu', x.mg, 'bulan', x.bl, 'bulanLalu', x.bll,
      'kendala', x.kendala, 'klaim', x.klaim, 'selisihKas', x.kas, 'lewatTempo', x.telat, 'diam', x.diam, 'contohDiam', x.contoh,
      'nilai', greatest(0, 100 - least(30, x.kendala * 5) - least(20, x.klaim * 10) - least(30, x.kas * 10) - least(20, x.telat * 2) - least(20, x.diam * 2)))
      ORDER BY greatest(0, 100 - least(30, x.kendala * 5) - least(20, x.klaim * 10) - least(30, x.kas * 10) - least(20, x.telat * 2) - least(20, x.diam * 2)), x.name), '[]'::jsonb))
    INTO hasil FROM semua x;
  RETURN hasil;
END $$;
REVOKE ALL ON FUNCTION public.owner_rapor_cabang() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_rapor_cabang() TO authenticated;
