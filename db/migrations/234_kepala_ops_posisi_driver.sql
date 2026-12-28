-- 234: Kepala Operasional melihat posisi driver cabangnya (dialah yang menugaskan Driver).
CREATE OR REPLACE FUNCTION public.driver_posisi_list() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; b uuid := public.my_branch();
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','OWNER','HUB_MANAGER','CS_SALES','KEPALA_OPS']);
  RETURN coalesce((SELECT jsonb_agg(x ORDER BY (x->>'at') DESC) FROM (
    SELECT jsonb_build_object('nama', u.full_name, 'role', e.role, 'lat', d.lat, 'lng', d.lng, 'akurasi', d.akurasi_m, 'at', d.at, 'menit', round(extract(epoch FROM now() - d.at) / 60)) AS x
    FROM public.driver_posisi d JOIN public.users u ON u.id = d.user_id JOIN public.employee_profiles e ON e.user_id = d.user_id
    WHERE d.at > now() - interval '12 hours' AND (r NOT IN ('HUB_MANAGER','KEPALA_OPS') OR b IS NULL OR e.branch_id = b)) q), '[]'::jsonb);
END $$;
