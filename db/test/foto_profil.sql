\set ON_ERROR_STOP on
-- 236: petugas menyimpan fotonya sendiri; isi selain gambar JPEG kecil ditolak.
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT public.foto_profil_simpan('data:image/jpeg;base64,/9j/4AAQ');
SELECT t.fails($$SELECT public.foto_profil_simpan('data:text/html;base64,PGI+')$$, 'Foto tidak bisa dipakai');
DO $$ BEGIN ASSERT public.foto_profil('00000000-0000-0000-0000-000000000002') LIKE 'data:image/jpeg%', '236: foto tersimpan'; END $$;
RESET ROLE;
