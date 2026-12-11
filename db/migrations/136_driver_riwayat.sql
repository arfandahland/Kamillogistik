-- Rekap dan riwayat Driver: hitungan hari ini / 7 hari / 30 hari dan daftar kegiatan terbaru dari tracking_logs milik driver itu sendiri.
CREATE OR REPLACE FUNCTION public.driver_riwayat(p_days integer DEFAULT 30) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  u uuid := auth.uid();
  today date := (now() AT TIME ZONE 'Asia/Makassar')::date;
  t0 timestamptz := (today::timestamp AT TIME ZONE 'Asia/Makassar');
  d7 timestamptz := ((today - 6)::timestamp AT TIME ZONE 'Asia/Makassar');
  dn timestamptz := ((today - greatest(least(coalesce(p_days, 30), 90), 1) + 1)::timestamp AT TIME ZONE 'Asia/Makassar');
BEGIN
  PERFORM public.require_role(ARRAY['DRIVER']);
  RETURN jsonb_build_object(
    'hariIni', (SELECT count(*) FROM public.tracking_logs WHERE user_id = u AND server_ts >= t0),
    'minggu', (SELECT count(*) FROM public.tracking_logs WHERE user_id = u AND server_ts >= d7),
    'antarHariIni', (SELECT count(*) FROM public.tracking_logs WHERE user_id = u AND status = 'DELIVERED' AND server_ts >= t0),
    'antarMinggu', (SELECT count(*) FROM public.tracking_logs WHERE user_id = u AND status = 'DELIVERED' AND server_ts >= d7),
    'antarTotal', (SELECT count(*) FROM public.tracking_logs WHERE user_id = u AND status = 'DELIVERED' AND server_ts >= dn),
    'riwayat', coalesce((SELECT jsonb_agg(to_jsonb(a) ORDER BY a.waktu DESC) FROM (
      SELECT l.shipment_id AS id, s.resi_no AS "resiNo", l.status, l.note AS catatan, l.server_ts AS waktu
      FROM public.tracking_logs l JOIN public.shipments s ON s.id = l.shipment_id
      WHERE l.user_id = u AND l.server_ts >= dn ORDER BY l.server_ts DESC LIMIT 300) a), '[]'::jsonb));
END $$;
REVOKE ALL ON FUNCTION public.driver_riwayat(integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.driver_riwayat(integer) TO authenticated;
