-- Kepala Operasional menugaskan manifest (siap kirim) ke Driver tertentu, memantau beban tiap Driver,
-- mengalihkan tugas dengan satu ketukan, dan melihat barang yang mengendap. Driver melihat manifest yang ditugaskan kepadanya.
ALTER TABLE public.manifests
  ADD COLUMN IF NOT EXISTS driver_user_id uuid REFERENCES public.users(id),
  ADD COLUMN IF NOT EXISTS driver_ditugaskan_at timestamptz,
  ADD COLUMN IF NOT EXISTS driver_ditugaskan_oleh uuid REFERENCES public.users(id);
CREATE INDEX IF NOT EXISTS manifests_driver_idx ON public.manifests(driver_user_id) WHERE driver_user_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.ops_driver_papan() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; b uuid;
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','OWNER','KEPALA_OPS']);
  b := public.my_branch();
  RETURN jsonb_build_object(
    'driver', coalesce((SELECT jsonb_agg(jsonb_build_object('id', u.id, 'nama', u.full_name,
        'manifest', (SELECT count(*) FROM public.manifests m WHERE m.driver_user_id = u.id AND m.status IN ('SEALED','IN_TRANSIT')),
        'resi', (SELECT count(*) FROM public.manifests m JOIN public.shipments s ON s.manifest_id = m.id WHERE m.driver_user_id = u.id AND m.status IN ('SEALED','IN_TRANSIT'))) ORDER BY u.full_name)
      FROM public.employee_profiles ep JOIN public.users u ON u.id = ep.user_id
      WHERE ep.role = 'DRIVER' AND u.status = 'ACTIVE' AND (b IS NULL OR ep.branch_id = b)), '[]'::jsonb),
    'manifest', coalesce((SELECT jsonb_agg(jsonb_build_object(
        'id', m.id, 'kode', coalesce(m.code, left(m.id::text, 8)), 'moda', m.mode, 'status', m.status,
        'asal', ob.name, 'tujuan', db.name, 'resi', (SELECT count(*) FROM public.shipments s WHERE s.manifest_id = m.id),
        'driverId', m.driver_user_id, 'driverNama', du.full_name, 'at', m.driver_ditugaskan_at) ORDER BY m.sealed_at NULLS LAST, m.created_at)
      FROM public.manifests m
      LEFT JOIN public.branches_partners ob ON ob.id = m.origin_id
      LEFT JOIN public.branches_partners db ON db.id = m.dest_id
      LEFT JOIN public.users du ON du.id = m.driver_user_id
      WHERE m.type = 'MASTER' AND m.status IN ('SEALED','IN_TRANSIT') AND (b IS NULL OR m.origin_id = b)), '[]'::jsonb),
    'mengendap', (SELECT count(*) FROM public.shipments s WHERE s.status = 'AT_ORIGIN_HUB' AND s.manifest_id IS NULL
        AND s.created_at < now() - interval '3 days' AND (b IS NULL OR s.origin_id = b)));
END $$;

CREATE OR REPLACE FUNCTION public.ops_tugaskan_driver(p_manifest uuid, p_driver uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; b uuid := public.my_branch(); nama text;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','KEPALA_OPS']);
  SELECT * INTO m FROM public.manifests WHERE id = p_manifest FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Manifest tidak ditemukan.'; END IF;
  IF b IS NOT NULL AND m.origin_id IS DISTINCT FROM b THEN RAISE EXCEPTION 'Manifest ini bukan dari cabang Anda.'; END IF;
  IF m.status NOT IN ('SEALED','IN_TRANSIT') THEN RAISE EXCEPTION 'Hanya manifest yang sudah disegel atau sedang berjalan yang bisa ditugaskan.'; END IF;
  IF p_driver IS NULL THEN
    UPDATE public.manifests SET driver_user_id = NULL, driver_ditugaskan_at = NULL, driver_ditugaskan_oleh = NULL, updated_at = now() WHERE id = m.id;
    PERFORM public.log_audit('ops_tugaskan_driver', 'manifests', m.id, NULL, jsonb_build_object('driver', NULL));
    RETURN jsonb_build_object('ok', true, 'driverNama', NULL, 'kode', coalesce(m.code, left(m.id::text, 8)));
  END IF;
  SELECT u.full_name INTO nama FROM public.employee_profiles ep JOIN public.users u ON u.id = ep.user_id
    WHERE ep.role = 'DRIVER' AND u.status = 'ACTIVE' AND u.id = p_driver AND (b IS NULL OR ep.branch_id = b);
  IF nama IS NULL THEN RAISE EXCEPTION 'Driver tidak ditemukan di cabang ini.'; END IF;
  UPDATE public.manifests SET driver_user_id = p_driver, driver_ditugaskan_at = now(), driver_ditugaskan_oleh = auth.uid(), updated_at = now() WHERE id = m.id;
  PERFORM public.log_audit('ops_tugaskan_driver', 'manifests', m.id, NULL, jsonb_build_object('driver', p_driver));
  RETURN jsonb_build_object('ok', true, 'driverNama', nama, 'kode', coalesce(m.code, left(m.id::text, 8)));
END $$;

CREATE OR REPLACE FUNCTION public.driver_manifest_saya() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','DRIVER']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object(
      'id', m.id, 'kode', coalesce(m.code, left(m.id::text, 8)), 'moda', m.mode, 'status', m.status,
      'tujuan', db.name, 'at', m.driver_ditugaskan_at,
      'resi', coalesce((SELECT jsonb_agg(jsonb_build_object('id', s.id, 'resiNo', s.resi_no) ORDER BY s.resi_no) FROM public.shipments s WHERE s.manifest_id = m.id), '[]'::jsonb))
      ORDER BY m.driver_ditugaskan_at DESC)
    FROM public.manifests m LEFT JOIN public.branches_partners db ON db.id = m.dest_id
    WHERE m.driver_user_id = auth.uid() AND m.status IN ('SEALED','IN_TRANSIT')), '[]'::jsonb);
END $$;

REVOKE ALL ON FUNCTION public.ops_driver_papan() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.ops_tugaskan_driver(uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.driver_manifest_saya() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ops_driver_papan() TO authenticated;
GRANT EXECUTE ON FUNCTION public.ops_tugaskan_driver(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.driver_manifest_saya() TO authenticated;
