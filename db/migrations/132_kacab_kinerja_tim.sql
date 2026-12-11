-- Kinerja tim cabang dipindah dari Kepala gudang ke Kepala Cabang (hanya dilihat).
CREATE OR REPLACE FUNCTION public.kacab_kinerja_tim() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  r text := public.require_role(ARRAY['KEPALA_CABANG','SUPER_ADMIN','OWNER']);
  b uuid := public.my_branch();
  today date := (now() AT TIME ZONE 'Asia/Makassar')::date;
  t0 timestamptz := (today::timestamp AT TIME ZONE 'Asia/Makassar');
  d7 timestamptz := ((today - 6)::timestamp AT TIME ZONE 'Asia/Makassar');
BEGIN
  IF b IS NULL THEN RETURN '[]'::jsonb; END IF;
  RETURN coalesce((SELECT jsonb_agg(to_jsonb(a) ORDER BY a."hariIni" DESC, a.minggu DESC) FROM (
    SELECT u.full_name AS nama, e.role, count(l.id) FILTER (WHERE l.server_ts >= t0) AS "hariIni", count(l.id) FILTER (WHERE l.server_ts >= d7) AS minggu
    FROM public.employee_profiles e JOIN public.users u ON u.id = e.user_id AND u.status = 'ACTIVE'
    LEFT JOIN public.tracking_logs l ON l.user_id = e.user_id AND l.server_ts >= d7
    WHERE e.branch_id = b AND e.role NOT IN ('KEPALA_CABANG') GROUP BY u.full_name, e.role ORDER BY 3 DESC, 4 DESC LIMIT 100) a), '[]'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.kacab_kinerja_tim() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.kacab_kinerja_tim() TO authenticated;
