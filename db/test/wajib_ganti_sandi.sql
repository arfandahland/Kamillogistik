\set ON_ERROR_STOP on
-- 235: akun baru atau direset admin wajib ganti sandi; sesudah diganti kewajiban hilang.
RESET ROLE;
SELECT set_config('t.wsb', id::text, false) FROM public.branches_partners WHERE code='JKT';
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN PERFORM set_config('t.ws', (public.owner_create_staff('sandi.baru@uji.id','Sandi Baru','DRIVER',current_setting('t.wsb')::uuid,'Sandi1234'))->>'userId', false); END $$;
SELECT t.as_user(current_setting('t.ws')::uuid);
DO $$ BEGIN ASSERT public.perlu_ganti_sandi(), '235: akun baru wajib ganti'; END $$;
RESET ROLE;
UPDATE auth.users SET encrypted_password = extensions.crypt('Punyaku987', extensions.gen_salt('bf', 10)) WHERE id = current_setting('t.ws')::uuid;
SELECT t.as_user(current_setting('t.ws')::uuid);
DO $$ BEGIN ASSERT NOT public.perlu_ganti_sandi(), '235: sesudah diganti tidak wajib'; END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
SELECT public.owner_set_password(current_setting('t.ws')::uuid, 'Reset12345');
SELECT t.as_user(current_setting('t.ws')::uuid);
DO $$ BEGIN ASSERT public.perlu_ganti_sandi(), '235: direset admin wajib lagi'; END $$;
RESET ROLE;
