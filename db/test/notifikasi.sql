\set ON_ERROR_STOP on
-- 252: kejadian menghasilkan notifikasi untuk orang yang tepat; tiap orang hanya melihat miliknya.
RESET ROLE;
DO $$
DECLARE d uuid; lain uuid; k uuid; b uuid; s uuid; n int; j jsonb;
BEGIN
  SELECT e.user_id, e.branch_id INTO d, b FROM public.employee_profiles e JOIN public.users u ON u.id = e.user_id AND u.status = 'ACTIVE' WHERE e.role = 'DRIVER' AND e.branch_id IS NOT NULL LIMIT 1;
  SELECT e.user_id INTO lain FROM public.employee_profiles e JOIN public.users u ON u.id = e.user_id AND u.status = 'ACTIVE' WHERE e.user_id <> d LIMIT 1;
  SELECT id INTO s FROM public.shipments WHERE pickup_driver_id IS DISTINCT FROM d LIMIT 1;
  DELETE FROM public.notif_app;
  PERFORM set_config('request.jwt.claim.sub', lain::text, true);
  UPDATE public.shipments SET pickup_driver_id = d WHERE id = s;
  SELECT count(*) INTO n FROM public.notif_app WHERE user_id = d AND judul = 'Jemputan baru untuk Anda';
  ASSERT n = 1, 'driver diberi tahu tepat sekali, dapat ' || n;
  ASSERT NOT EXISTS (SELECT 1 FROM public.notif_app WHERE user_id = lain), 'pelaku tidak diberi tahu';
  PERFORM set_config('request.jwt.claim.sub', d::text, true);
  j := public.notif_saya();
  ASSERT (j->>'belum')::int = 1, 'belum dibaca 1';
  PERFORM public.notif_tandai_dibaca();
  ASSERT (public.notif_saya()->>'belum')::int = 0, 'sudah dibaca';
  PERFORM set_config('request.jwt.claim.sub', lain::text, true);
  ASSERT public.notif_saya()->'daftar' = '[]'::jsonb, 'orang lain tidak melihat';
  ASSERT NOT has_table_privilege('authenticated', 'public.notif_app', 'SELECT'), 'tabel tertutup';
  ASSERT NOT has_function_privilege('authenticated', 'public._notif_user(uuid,text,text,text)', 'EXECUTE'), 'pengirim tertutup';
  RAISE EXCEPTION USING ERRCODE = 'P9999';
EXCEPTION WHEN SQLSTATE 'P9999' THEN RAISE NOTICE 'NOTIFIKASI LOLOS';
END $$;
