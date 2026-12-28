\set ON_ERROR_STOP on
-- 250: Driver tidak melihat resi antar-sendiri maupun jemputan milik Driver lain.
RESET ROLE;
DO $$
DECLARE d uuid; b uuid; lain uuid; s uuid; dibuat int := 0;
BEGIN
  SELECT e.user_id, e.branch_id INTO d, b FROM public.employee_profiles e JOIN public.users u ON u.id = e.user_id AND u.status = 'ACTIVE' WHERE e.role = 'DRIVER' AND e.branch_id IS NOT NULL LIMIT 1;
  SELECT id INTO lain FROM public.users WHERE id <> d LIMIT 1;
  SELECT id INTO s FROM public.shipments WHERE origin_id = b AND status = 'CREATED' AND current_holder_user_id IS DISTINCT FROM d
    AND NOT EXISTS (SELECT 1 FROM public.handover_events h WHERE h.shipment_id = shipments.id AND h.to_user_id = d) LIMIT 1;
  IF s IS NULL THEN RAISE EXCEPTION 'data uji: tidak ada resi baru di cabang driver'; END IF;
  SET LOCAL session_replication_role = replica;
  PERFORM set_config('request.jwt.claim.sub', d::text, true);
  UPDATE public.shipments SET pickup_type = 'DROPOFF', pickup_driver_id = NULL WHERE id = s;
  ASSERT NOT public.can_see(s), 'resi antar-sendiri tidak terlihat Driver';
  ASSERT public.staff_list_shipments()::text NOT LIKE '%' || s::text || '%', 'tidak muncul di daftar';
  UPDATE public.shipments SET pickup_type = 'PICKUP' WHERE id = s;
  ASSERT public.can_see(s), 'jemputan belum ditugaskan terlihat';
  UPDATE public.shipments SET pickup_driver_id = lain WHERE id = s;
  ASSERT NOT public.can_see(s), 'jemputan Driver lain tidak terlihat';
  UPDATE public.shipments SET pickup_driver_id = d WHERE id = s;
  ASSERT public.can_see(s), 'jemputan saya terlihat';
  RAISE EXCEPTION USING ERRCODE = 'P9999';
EXCEPTION WHEN SQLSTATE 'P9999' THEN RAISE NOTICE 'DRIVER RESI JEMPUT LOLOS';
END $$;
