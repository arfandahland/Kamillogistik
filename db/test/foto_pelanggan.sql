\set ON_ERROR_STOP on
-- 232: foto hanya terlihat pelanggan bila ditandai petugas.
RESET ROLE;
SELECT set_config('t.fp', (SELECT id::text FROM public.shipments WHERE origin_id = (SELECT branch_id FROM public.employee_profiles WHERE user_id='00000000-0000-0000-0000-000000000002') AND status NOT IN ('CANCELLED','DELIVERED') ORDER BY created_at DESC LIMIT 1), false);
SELECT set_config('t.fr', (SELECT resi_no FROM public.shipments WHERE id = current_setting('t.fp')::uuid), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a uuid; x text; i int; BEGIN
  a := (public.foto_barang_simpan(current_setting('t.fp')::uuid, 'data:image/jpeg;base64,AAAA')->>'id')::uuid;
  PERFORM set_config('t.fa', a::text, false);
  ASSERT public.public_foto_barang(current_setting('t.fr'), a) IS NULL, '232: bawaan tertutup';
  ASSERT NOT (public.public_track_extra(current_setting('t.fr'))->'foto') ? a::text, '232: tidak tampil di lacak';
  PERFORM public.foto_barang_publik(a, true);
  ASSERT public.public_foto_barang(current_setting('t.fr'), a) LIKE 'data:image/jpeg%', '232: tampil setelah ditandai';
  ASSERT public.public_foto_barang('KML-SALAH-0000', a) IS NULL, '232: resi harus cocok';
  ASSERT (public.public_track_extra(current_setting('t.fr'))->'foto') ? a::text, '232: tampil di lacak';
  FOR i IN 1..3 LOOP PERFORM public.foto_barang_publik((public.foto_barang_simpan(current_setting('t.fp')::uuid, 'data:image/jpeg;base64,BBBB')->>'id')::uuid, true); END LOOP;
  PERFORM set_config('t.f5', (public.foto_barang_simpan(current_setting('t.fp')::uuid, 'data:image/jpeg;base64,CCCC')->>'id'), false);
END $$;
SELECT t.fails($$select public.foto_barang_publik(current_setting('t.f5')::uuid, true)$$, 'Paling banyak 4');
DO $$ BEGIN
  PERFORM public.foto_barang_publik(current_setting('t.fa')::uuid, false);
  ASSERT public.public_foto_barang(current_setting('t.fr'), current_setting('t.fa')::uuid) IS NULL, '232: disembunyikan lagi';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-0000000000f5');
SELECT t.fails($$select public.foto_barang_publik(current_setting('t.fa')::uuid, true)$$, 'izin');
RESET ROLE;
