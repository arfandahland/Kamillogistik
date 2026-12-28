\set ON_ERROR_STOP on
-- 245: Konten mengubah sebagian profil web dan tidak wajib absen.
RESET ROLE;
SELECT set_config('t.b245', (SELECT id::text FROM branches_partners WHERE code='SUB'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
SELECT set_config('t.kn', (public.owner_create_staff('konten.245@uji.id','Konten 245','KONTEN',current_setting('t.b245')::uuid,'Sandi1234'))->>'userId', false);
SELECT set_config('t.lp', public.landing_simpan(NULL,'uji-245','Profil Uji',NULL,'Lama',NULL,NULL,false,NULL,false,'{}','[]','{}',true)->>'id', false);
RESET ROLE;
DO $$ BEGIN ASSERT NOT EXISTS (SELECT 1 FROM public.hr_employees WHERE user_id = current_setting('t.kn')::uuid AND status = 'ACTIVE'), 'konten tidak wajib absen'; END $$;
SELECT t.as_user(current_setting('t.kn')::uuid);
SELECT public.konten_profil_simpan(current_setting('t.lp')::uuid, 'Baru', 'Cerita', '{"instagram":"https://instagram.com/uji"}', '[{"label":"Toko","url":"https://contoh.id"}]', NULL);
DO $$ DECLARE a jsonb; BEGIN
  SELECT e INTO a FROM jsonb_array_elements(public.konten_profil_list()) e WHERE e->>'id' = current_setting('t.lp');
  ASSERT a->>'ringkasan' = 'Baru' AND a->>'nama' = 'Profil Uji' AND a->'sosial'->>'instagram' IS NOT NULL, 'tersimpan: ' || a::text;
END $$;
SELECT t.fails(format($$select public.konten_profil_simpan(%L, 'x', 'y', '{"instagram":"javascript:alert(1)"}', '[]', NULL)$$, current_setting('t.lp')), 'https');
SELECT t.fails(format($$select public.landing_hapus(%L)$$, current_setting('t.lp')), 'izin');
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.konten_profil_list()$$, 'izin');
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
SELECT public.landing_hapus(current_setting('t.lp')::uuid);
RESET ROLE;
SELECT 'KONTEN PROFIL LOLOS' AS hasil;
