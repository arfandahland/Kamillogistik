\set ON_ERROR_STOP on
-- 264: Kepala Operasional mencari resi dan manifest cabangnya sendiri saja.
RESET ROLE;
SELECT set_config('t.jk', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false), set_config('t.sb', (SELECT id::text FROM public.branches_partners WHERE code='SUB'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.oj', (public.owner_create_staff('ops.jkt.cr@uji.id','Ops JKT CR','KEPALA_OPS',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.os', (public.owner_create_staff('ops.sub.cr@uji.id','Ops SUB CR','KEPALA_OPS',current_setting('t.sb')::uuid,'Sandi1234'))->>'userId', false);
END $$;
RESET ROLE;
-- Resi milik JKT yang tidak menyentuh Surabaya.
SELECT set_config('t.resi', (SELECT resi_no FROM public.shipments WHERE origin_id = current_setting('t.jk')::uuid AND dest_id <> current_setting('t.sb')::uuid LIMIT 1), false);
SELECT t.as_user(current_setting('t.oj')::uuid);
DO $$ BEGIN
  ASSERT current_setting('t.resi') <> '', 'ada resi uji';
  ASSERT (public.staff_search(current_setting('t.resi'), 20))::text LIKE '%' || current_setting('t.resi') || '%', 'cabang sendiri ketemu';
  ASSERT jsonb_array_length(public.staff_list_shipments(NULL, NULL, 10)) > 0, 'resi terbaru tampil';
END $$;
SELECT t.as_user(current_setting('t.os')::uuid);
DO $$ BEGIN
  ASSERT NOT (public.staff_search(current_setting('t.resi'), 20))::text LIKE '%' || current_setting('t.resi') || '%', 'cabang lain tidak ketemu';
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT NOT has_function_privilege('anon', 'public.staff_search(text,integer)', 'execute'), 'anon tidak boleh cari';
  ASSERT NOT has_function_privilege('anon', 'public.staff_list_shipments(text,text,integer)', 'execute'), 'anon tidak boleh daftar';
END $$;
