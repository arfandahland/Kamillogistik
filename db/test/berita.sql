\set ON_ERROR_STOP on
-- 246: artikel berita.
RESET ROLE;
SELECT set_config('t.kn246', (SELECT id::text FROM users WHERE email = 'konten.245@uji.id'), false);
SELECT t.as_user(current_setting('t.kn246')::uuid);
SELECT set_config('t.br', public.berita_simpan(NULL, 'Jadwal Kapal Akhir Tahun!', 'Ringkasan artikel uji untuk pembaca.', repeat('Isi artikel uji. ', 10), NULL, false)->>'id', false);
SELECT set_config('t.br2', public.berita_simpan(NULL, 'Jadwal Kapal Akhir Tahun!', 'Ringkasan artikel uji untuk pembaca.', repeat('Isi artikel uji. ', 10), NULL, true)->>'slug', false);
SELECT t.fails($$select public.berita_simpan(NULL, 'Pendek', 'x', 'y', NULL, true)$$, 'Judul');
RESET ROLE;
DO $$ BEGIN
  ASSERT current_setting('t.br2') = 'jadwal-kapal-akhir-tahun-2', 'slug unik: ' || current_setting('t.br2');
  ASSERT public.public_berita('jadwal-kapal-akhir-tahun') IS NULL, 'draf tidak tampil';
  ASSERT public.public_berita(current_setting('t.br2'))->>'judul' = 'Jadwal Kapal Akhir Tahun!', 'terbit tampil';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.berita_kelola()$$, 'izin');
SELECT t.as_user(current_setting('t.kn246')::uuid);
SELECT public.berita_simpan(current_setting('t.br')::uuid, 'Judul baru yang lain', 'Ringkasan artikel uji untuk pembaca.', repeat('Isi artikel uji. ', 10), NULL, true);
SELECT public.berita_hapus(current_setting('t.br')::uuid);
DO $$ BEGIN ASSERT jsonb_array_length(public.berita_kelola()) = 1, 'sisa satu'; END $$;
SELECT t.as_user(current_setting('t.kn246')::uuid);
SELECT set_config('t.br3', public.berita_simpan(NULL, 'Artikel dengan isian SEO', 'Ringkasan artikel uji untuk pembaca.', repeat('Isi artikel uji. ', 10), NULL, true, 'cargo uji', 'Judul pencarian', '[["Tanya?","Jawab."]]')->>'slug', false);
RESET ROLE;
DO $$ DECLARE a jsonb := public.public_berita(current_setting('t.br3')); BEGIN
  ASSERT a->>'kataKunci' = 'cargo uji' AND a->>'judulSeo' = 'Judul pencarian' AND jsonb_array_length(a->'faq') = 1, 'isian SEO: ' || a::text;
END $$;
RESET ROLE;
SELECT 'BERITA LOLOS' AS hasil;
