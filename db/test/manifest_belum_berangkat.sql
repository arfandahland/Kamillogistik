\set ON_ERROR_STOP on
-- 263: pengingat manifest disegel belum berangkat, hanya sisi asal, merah setelah 24 jam.
RESET ROLE;
SELECT set_config('t.jk', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false), set_config('t.mk', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.oj', (public.owner_create_staff('ops.jkt.bb@uji.id','Ops JKT BB','KEPALA_OPS',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.om', (public.owner_create_staff('ops.mks.bb@uji.id','Ops MKS BB','KEPALA_OPS',current_setting('t.mk')::uuid,'Sandi1234'))->>'userId', false);
END $$;
RESET ROLE;
INSERT INTO public.manifests (type, mode, origin_id, dest_id, code, status, sealed_at, created_by)
 SELECT type, mode, current_setting('t.jk')::uuid, current_setting('t.mk')::uuid, 'MNF-UJI-BB-1', 'SEALED', now() - interval '30 hours', created_by FROM public.manifests LIMIT 1;
INSERT INTO public.manifests (type, mode, origin_id, dest_id, code, status, sealed_at, created_by)
 SELECT type, mode, current_setting('t.jk')::uuid, current_setting('t.mk')::uuid, 'MNF-UJI-BB-2', 'SEALED', now() - interval '2 hours', created_by FROM public.manifests LIMIT 1;
SELECT t.as_user(current_setting('t.oj')::uuid);
DO $$ DECLARE j jsonb; BEGIN
  j := public.manifest_belum_berangkat();
  ASSERT (SELECT (x->>'telat')::boolean FROM jsonb_array_elements(j) x WHERE x->>'code' = 'MNF-UJI-BB-1'), 'lewat 24 jam ditandai';
  ASSERT NOT (SELECT (x->>'telat')::boolean FROM jsonb_array_elements(j) x WHERE x->>'code' = 'MNF-UJI-BB-2'), 'baru disegel belum telat';
END $$;
SELECT t.as_user(current_setting('t.om')::uuid);
DO $$ BEGIN
  ASSERT NOT (public.manifest_belum_berangkat())::text LIKE '%MNF-UJI-BB%', 'cabang tujuan tidak diingatkan';
END $$;
RESET ROLE;
DELETE FROM public.manifests WHERE code LIKE 'MNF-UJI-BB-%';
DO $$ BEGIN ASSERT NOT has_function_privilege('anon', 'public.manifest_belum_berangkat()', 'execute'), 'anon tidak boleh'; END $$;
