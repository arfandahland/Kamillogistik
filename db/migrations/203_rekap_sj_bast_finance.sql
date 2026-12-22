-- 203: Rekap Surat Jalan balik dan BAST untuk pencocokan Finance (Bu Fira).
-- Patokan SJ wajib kembali = pilihan Kasir saat membuat resi (extra.suratJalanKembali).
-- Dibandingkan dengan: SJ yang sudah diterima MV / diserahkan ke Finance (sj_returns) dan lembar BAST bertanda tangan yang sudah difoto (proof_of_deliveries.lembar_foto).
CREATE OR REPLACE FUNCTION public.finance_sj_bast_rekap(p_dari date, p_sampai date, p_cabang uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE hasil jsonb;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','FINANCE']);
  IF p_dari IS NULL OR p_sampai IS NULL OR p_sampai < p_dari THEN RAISE EXCEPTION 'Rentang tanggal tidak benar.'; END IF;
  IF p_sampai - p_dari > 366 THEN RAISE EXCEPTION 'Rentang tanggal paling lama 1 tahun.'; END IF;
  WITH dasar AS (
    SELECT s.id, s.resi_no, (s.created_at AT TIME ZONE 'Asia/Makassar')::date AS tgl, o.city AS asal, d.city AS tujuan, s.status::text AS status,
           CASE WHEN s.extra->>'suratJalanKembali' = 'true' THEN true WHEN s.extra->>'suratJalanKembali' = 'false' THEN false END AS sj_wajib,
           r.status AS sj_status, r.received_at AS sj_terima_mv, r.handed_at AS sj_serah_finance, hr.number AS sj_serah_no,
           (s.status::text = 'DELIVERED') AS terkirim, (p.lembar_foto IS NOT NULL) AS bast_ada, p.lembar_at AS bast_at
    FROM public.shipments s
    JOIN public.branches_partners o ON o.id = s.origin_id JOIN public.branches_partners d ON d.id = s.dest_id
    LEFT JOIN public.sj_returns r ON r.shipment_id = s.id LEFT JOIN public.sj_receipts hr ON hr.id = r.hand_receipt
    LEFT JOIN public.proof_of_deliveries p ON p.shipment_id = s.id
    WHERE (s.created_at AT TIME ZONE 'Asia/Makassar')::date BETWEEN p_dari AND p_sampai
      AND (p_cabang IS NULL OR s.origin_id = p_cabang) AND s.status::text <> 'CANCELLED'
  ), per_hari AS (
    SELECT tgl, count(*) AS resi,
           count(*) FILTER (WHERE sj_wajib) AS sj_wajib,
           count(*) FILTER (WHERE sj_wajib AND sj_status IN ('DITERIMA_MV','DISERAHKAN_FINANCE')) AS sj_terima_mv,
           count(*) FILTER (WHERE sj_wajib AND sj_status = 'DISERAHKAN_FINANCE') AS sj_serah_finance,
           count(*) FILTER (WHERE terkirim) AS terkirim,
           count(*) FILTER (WHERE terkirim AND bast_ada) AS bast_ada
    FROM dasar GROUP BY tgl)
  SELECT jsonb_build_object(
    'harian', coalesce((SELECT jsonb_agg(to_jsonb(h) ORDER BY h.tgl DESC) FROM per_hari h), '[]'::jsonb),
    'rincian', coalesce((SELECT jsonb_agg(jsonb_build_object('id', x.id, 'resiNo', x.resi_no, 'tgl', x.tgl, 'asal', x.asal, 'tujuan', x.tujuan, 'status', x.status,
        'sjWajib', x.sj_wajib, 'sjStatus', x.sj_status, 'sjTerimaMv', x.sj_terima_mv, 'sjSerahFinance', x.sj_serah_finance, 'sjSerahNo', x.sj_serah_no,
        'terkirim', x.terkirim, 'bastAda', x.bast_ada, 'bastAt', x.bast_at,
        'kurangSj', (coalesce(x.sj_wajib, false) AND coalesce(x.sj_status, '') <> 'DISERAHKAN_FINANCE'),
        'kurangBast', (x.terkirim AND NOT x.bast_ada)) ORDER BY x.tgl DESC, x.resi_no) FROM dasar x
        WHERE (coalesce(x.sj_wajib, false) AND coalesce(x.sj_status, '') <> 'DISERAHKAN_FINANCE') OR (x.terkirim AND NOT x.bast_ada)), '[]'::jsonb)
  ) INTO hasil;
  RETURN hasil;
END $$;
REVOKE ALL ON FUNCTION public.finance_sj_bast_rekap(date, date, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.finance_sj_bast_rekap(date, date, uuid) TO authenticated;
