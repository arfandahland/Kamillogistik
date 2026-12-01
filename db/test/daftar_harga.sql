\set ON_ERROR_STOP on
-- 093: daftar harga publik di database.
RESET ROLE;
INSERT INTO public.price_list(no, origin, region, sheet, city, rate, min_kg, eta) VALUES (1,'JKT','Sulawesi Selatan','Jakarta - All Sulawesi','Makassar',3500,50,'4-6'),(2,'JKT','Sulawesi Selatan','Jakarta - All Sulawesi','Maros',4000,50,'4-6'),(3,'MKS','Riau','Makassar - Sumatera','Pekan Baru',7000,100,'10');
INSERT INTO public.price_list_notes(origin, sheet, layanan, lines) VALUES ('JKT','Jakarta - All Sulawesi','Door to door',ARRAY['Harga dapat dinego','Belum termasuk asuransi']);
SELECT t.as_anon();
DO $$ DECLARE j jsonb; BEGIN j := public.public_price_list_v2(); ASSERT jsonb_array_length(j->'rows') = 3, 'publik membaca baris aktif'; ASSERT j->'rows'->0->>3 = 'Makassar' AND (j->'rows'->0->>4)::int = 3500 AND j->'rows'->0->>7 = 'Jakarta - All Sulawesi', 'urutan, isi, dan kelompok benar'; ASSERT jsonb_array_length(j->'notes') = 1 AND jsonb_array_length(j->'notes'->0->3) = 2, 'catatan per kelompok'; END $$;
SELECT t.fails($$select public.price_list_admin('JKT')$$, 'permission denied');
SELECT t.fails($$select * from public.price_list$$, 'permission denied');
SELECT t.as_user('00000000-0000-0000-0000-000000000002');   -- kasir
SELECT t.fails($$select public.price_list_admin('JKT')$$, 'izin');
SELECT t.fails($$select public.price_list_save(gen_random_uuid(), 3000, 50, '4', true)$$, 'izin');
SELECT t.as_user('00000000-0000-0000-0000-000000000001');   -- super admin
DO $$ DECLARE a jsonb; id1 uuid; BEGIN
  a := public.price_list_admin('jkt'); ASSERT jsonb_array_length(a) = 2, 'admin melihat per kota asal';
  id1 := (a->0->>'id')::uuid;
  PERFORM public.price_list_save(id1, 3600, 60, '5-7', true);
  PERFORM set_config('t.pl', id1::text, false);
END $$;
SELECT t.fails($$select public.price_list_save(current_setting('t.pl')::uuid, 50, 50, '4', true)$$, 'Tarif per kg');
SELECT t.fails($$select public.price_list_save(current_setting('t.pl')::uuid, 3600, 0, '4', true)$$, 'Minimal berat');
SELECT t.fails($$select public.price_list_save(current_setting('t.pl')::uuid, 3600, 50, 'abc', true)$$, 'Estimasi');
DO $$ DECLARE r jsonb; BEGIN
  r := public.price_list_add('SUB','Bali','Denpasar',2500,50,'2-3'); ASSERT (r->>'no')::int = 4, 'nomor berlanjut';
END $$;
SELECT t.fails($$select public.price_list_add('SUB','Bali','Denpasar',2500,50,'2-3')$$, 'sudah ada');
SELECT t.fails($$select public.price_list_add('XXX','Bali','Kuta',2500,50,'2-3')$$, 'tidak dikenal');
SELECT t.as_user('00000000-0000-0000-0000-0000000000a1');   -- pemilik: boleh lihat, tidak boleh ubah
DO $$ BEGIN ASSERT jsonb_array_length(public.price_list_admin('JKT')) = 2, 'pemilik melihat'; END $$;
SELECT t.fails($$select public.price_list_save(current_setting('t.pl')::uuid, 3700, 50, '4', true)$$, 'izin');
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN PERFORM public.price_list_save(current_setting('t.pl')::uuid, 3600, 60, '5-7', false); END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM public.price_list_notes_save('JKT','Jakarta - All Sulawesi','Dijemput dan diantar',ARRAY['Baris satu','  ','Baris dua']);
  ASSERT (public.price_list_notes_admin('jkt')->0->>'layanan') = 'Dijemput dan diantar' AND jsonb_array_length(public.price_list_notes_admin('jkt')->0->'lines') = 2, 'catatan tersimpan, baris kosong dibuang';
END $$;
SELECT t.fails($$select public.price_list_notes_save('JKT','tidak ada','Layanan',ARRAY['a'])$$, 'tidak ditemukan');
SELECT t.as_user('00000000-0000-0000-0000-0000000000a1');
SELECT t.fails($$select public.price_list_notes_save('JKT','Jakarta - All Sulawesi','Layanan',ARRAY['a'])$$, 'izin');
SELECT t.as_anon();
DO $$ BEGIN ASSERT jsonb_array_length(public.public_price_list_v2()->'rows') = 3, 'baris nonaktif tidak tampil di publik (3 dari 4)'; END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT count(*) FROM public.audit_logs WHERE action IN ('price_list_save','price_list_add')) >= 3, 'tercatat di catatan aktivitas'; END $$;
