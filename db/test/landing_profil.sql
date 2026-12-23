\set ON_ERROR_STOP on
-- 215: landing page profil: publik hanya melihat yang aktif, Super Admin/Pemilik mengelola, tautan wajib https.
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ DECLARE r jsonb; l jsonb; BEGIN
  l := public.landing_list();
  ASSERT jsonb_array_length(l) >= 1 AND l->0->>'slug' = 'prastya', 'profil awal ada: ' || l::text;
  r := public.landing_simpan(NULL, 'tim-baru', 'Tim Baru', 'Mitra', 'ringkas', 'bio', NULL, false, '{"instagram":"https://instagram.com/x","bukan":"https://x.id"}'::jsonb, '[{"label":"Situs","url":"https://kamillogistik.com"}]'::jsonb, true);
  PERFORM set_config('t.lp', r->>'id', false);
  ASSERT (r->>'slug') = 'tim-baru', 'profil dibuat';
END $$;
SELECT t.fails($$select public.landing_simpan(NULL,'tim-baru','Dobel','x','x','x',NULL,false,'{}'::jsonb,'[]'::jsonb,true)$$, 'sudah dipakai');
SELECT t.fails($$select public.landing_simpan(NULL,'tautan-jelek','Nama Panjang','x','x','x',NULL,false,'{"instagram":"javascript:alert(1)"}'::jsonb,'[]'::jsonb,true)$$, 'https');
SELECT t.fails($$select public.landing_simpan(NULL,'Salah Slug','Nama Panjang','x','x','x',NULL,false,'{}'::jsonb,'[]'::jsonb,true)$$, 'huruf kecil');
SELECT t.fails($$select public.landing_simpan(NULL,'app','Nama Panjang','x','x','x',NULL,false,'{}'::jsonb,'[]'::jsonb,true)$$, 'dicadangkan');
RESET ROLE;
DO $$ BEGIN
  ASSERT (public.public_landing('tim-baru')->'sosial') ? 'instagram' AND NOT ((public.public_landing('tim-baru')->'sosial') ? 'bukan'), 'hanya 4 jejaring sosial resmi tersimpan';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
SELECT public.landing_simpan(current_setting('t.lp')::uuid, 'tim-baru', 'Tim Baru', 'Mitra', 'ringkas', 'bio', NULL, false, '{}'::jsonb, '[]'::jsonb, false);
RESET ROLE;
DO $$ BEGIN ASSERT public.public_landing('tim-baru') IS NULL, 'profil nonaktif tidak tampil di publik'; END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.landing_list()$$, 'izin');
SELECT t.fails($$select public.landing_hapus(current_setting('t.lp')::uuid)$$, 'izin');
RESET ROLE;
SELECT 'LANDING PROFIL LOLOS' AS hasil;
