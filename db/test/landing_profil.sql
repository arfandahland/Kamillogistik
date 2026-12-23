\set ON_ERROR_STOP on
-- 215/217: landing profil: publik hanya melihat yang aktif; hanya Super Admin yang mengelola; tautan wajib https.
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ DECLARE r jsonb; l jsonb; BEGIN
  l := public.landing_list();
  ASSERT jsonb_array_length(l) >= 1 AND l->0->>'slug' = 'prastya', 'profil awal ada: ' || l::text;
  ASSERT l->0->'config'->'tema'->>'glass' = 'true' AND jsonb_array_length(l->0->'config'->'cabang') = 4, 'config awal ada';
  r := public.landing_simpan(NULL, 'tim-baru', 'Tim Baru', 'Mitra', 'ringkas', 'bio', NULL, false, NULL, false, '{"instagram":"https://instagram.com/x","bukan":"https://x.id"}'::jsonb, '[{"label":"Situs","url":"https://kamillogistik.com"}]'::jsonb, '{"cabang":[{"kota":"Jakarta","maps":"https://maps.google.com/x"}]}'::jsonb, true);
  PERFORM set_config('t.lp', r->>'id', false);
  ASSERT (r->>'slug') = 'tim-baru', 'profil dibuat';
END $$;
SELECT t.fails($$select public.landing_simpan(NULL,'tim-baru','Dobel','x','x','x',NULL,false,NULL,false,'{}'::jsonb,'[]'::jsonb,'{}'::jsonb,true)$$, 'sudah dipakai');
SELECT t.fails($$select public.landing_simpan(NULL,'tautan-jelek','Nama Panjang','x','x','x',NULL,false,NULL,false,'{"instagram":"javascript:alert(1)"}'::jsonb,'[]'::jsonb,'{}'::jsonb,true)$$, 'https');
SELECT t.fails($$select public.landing_simpan(NULL,'maps-jelek','Nama Panjang','x','x','x',NULL,false,NULL,false,'{}'::jsonb,'[]'::jsonb,'{"cabang":[{"kota":"X","maps":"javascript:1"}]}'::jsonb,true)$$, 'Maps');
SELECT t.fails($$select public.landing_simpan(NULL,'logo-jelek','Nama Panjang','x','x','x',NULL,false,'data:text/html;base64,AAA',false,'{}'::jsonb,'[]'::jsonb,'{}'::jsonb,true)$$, 'Logo');
SELECT t.fails($$select public.landing_simpan(NULL,'Salah Slug','Nama Panjang','x','x','x',NULL,false,NULL,false,'{}'::jsonb,'[]'::jsonb,'{}'::jsonb,true)$$, 'huruf kecil');
SELECT t.fails($$select public.landing_simpan(NULL,'app','Nama Panjang','x','x','x',NULL,false,NULL,false,'{}'::jsonb,'[]'::jsonb,'{}'::jsonb,true)$$, 'dicadangkan');
RESET ROLE;
DO $$ BEGIN
  ASSERT (public.public_landing('tim-baru')->'sosial') ? 'instagram' AND NOT ((public.public_landing('tim-baru')->'sosial') ? 'bukan'), 'hanya 4 jejaring sosial resmi tersimpan';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
SELECT public.landing_simpan(current_setting('t.lp')::uuid, 'tim-baru', 'Tim Baru', 'Mitra', 'ringkas', 'bio', NULL, false, NULL, false, '{}'::jsonb, '[]'::jsonb, '{}'::jsonb, false);
RESET ROLE;
DO $$ BEGIN ASSERT public.public_landing('tim-baru') IS NULL, 'profil nonaktif tidak tampil di publik'; END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.landing_list()$$, 'izin');
SELECT t.fails($$select public.landing_hapus(current_setting('t.lp')::uuid)$$, 'izin');
RESET ROLE;
SELECT 'LANDING PROFIL LOLOS' AS hasil;
