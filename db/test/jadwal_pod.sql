\set ON_ERROR_STOP on
-- 111: jadwal kapal (Kasir ikat manifest), pilihan packing/asuransi wajib, biaya lain-lain tersimpan, kondisi barang saat terima, data dokumen POD.
RESET ROLE;
SELECT set_config('t.b_mks', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false);
CREATE OR REPLACE FUNCTION t.mf(p uuid) RETURNS jsonb LANGUAGE sql SECURITY DEFINER AS $f$ SELECT to_jsonb(m) FROM public.manifests m WHERE id = p $f$;
GRANT EXECUTE ON FUNCTION t.mf(uuid) TO PUBLIC;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
-- Ketentuan wajib saat membuat resi
SELECT t.fails($$select public.create_shipment_full(current_setting('t.b_mks')::uuid,'LAUT','A','0811','B','0822','Jl. Perintis No. 1, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL, '{"contents":"Mesin uji","extra":{"suratJalanKembali":false,"caraBayar":"TRANSFER","rincian":[{"nama":"Mesin uji","qty":1}]}}'::jsonb)$$, 'packing kayu');
SELECT t.fails($$select public.create_shipment_full(current_setting('t.b_mks')::uuid,'LAUT','A','0811','B','0822','Jl. Perintis No. 1, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL, '{"contents":"Mesin uji","extra":{"packingKayu":"TOLAK","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER","rincian":[{"nama":"Mesin uji","qty":1}]}}'::jsonb)$$, 'asuransi');
SELECT t.fails($$select public.create_shipment_full(current_setting('t.b_mks')::uuid,'LAUT','A','0811','B','0822','Jl. Perintis No. 1, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL, '{"contents":"Mesin uji","extra":{"asuransi":false,"packingKayu":"TOLAK","ketentuanSetuju":false,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER","rincian":[{"nama":"Mesin uji","qty":1}]}}'::jsonb)$$, 'diberi tahu');
DO $$ DECLARE r jsonb; e jsonb; BEGIN
  r := public.create_shipment_full(current_setting('t.b_mks')::uuid,'LAUT','Pengirim Pilihan','0811','Penerima Pilihan','0822','Jl. Perintis No. 1, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Mesin","extra":{"asuransi":false,"packingKayu":"TOLAK","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER","rincian":[{"nama":"Mesin","qty":1}],"biayaLain":[{"ket":"Packing kayu","jumlah":150000}]}}'::jsonb);
  PERFORM set_config('t.rp', r->>'id', false);
  e := (public.staff_get_shipment(current_setting('t.rp')::uuid))->'details'->'extra';
  ASSERT (e->>'asuransi')::boolean = false, 'asuransi ditolak tercatat sebagai false: ' || e::text;
  ASSERT e->>'packingKayu' = 'TOLAK' AND (e->>'ketentuanVer')::int = 1 AND (e->>'ketentuanSetuju')::boolean, 'pilihan tersimpan: ' || e::text;
  ASSERT jsonb_array_length(e->'biayaLain') = 1 AND (e->'biayaLain'->0->>'jumlah')::bigint = 150000, 'biaya lain tersimpan: ' || e::text;
END $$;
-- Koreksi pilihan layanan
SELECT t.fails($$select public.resi_set_ketentuan(current_setting('t.rp')::uuid, 'YA', true, true, 1)$$, 'nilai barang');
DO $$ BEGIN PERFORM public.resi_set_ketentuan(current_setting('t.rp')::uuid, 'YA', false, true, 1);
  ASSERT ((public.staff_get_shipment(current_setting('t.rp')::uuid))->'details'->'extra'->>'packingKayu') = 'YA', 'koreksi packing'; END $$;
-- Jadwal kapal
SELECT t.fails($$select public.jadwal_kapal_save('K', NULL, 'MKS', now() + interval '3 days')$$, 'Nama kapal');
SELECT t.fails($$select public.jadwal_kapal_save('KM Sinar', 'V1', 'MKS', now() + interval '3 days', now() + interval '2 days')$$, 'ETA');
DO $$ DECLARE j jsonb; m jsonb; mid uuid; sid uuid; x jsonb; BEGIN
  j := public.jadwal_kapal_save('KM Sinar Laut', 'V.12', 'MKS', now() + interval '3 days', now() + interval '8 days', now() + interval '2 days', 'Tanjung Priok', 'Soekarno-Hatta', 'uji');
  sid := (j->>'id')::uuid;
  PERFORM set_config('t.sid_j', sid::text, false);
  m := public.manifest_create('MKS', 'LAUT', NULL, NULL, NULL, NULL, 'uji jadwal');
  mid := (m->>'id')::uuid; PERFORM set_config('t.mid_j', mid::text, false);
  PERFORM public.manifest_set_jadwal(mid, sid);
  x := jsonb_build_object('c', t.mf(mid)->>'carrier_name', 'v', t.mf(mid)->>'voyage_no', 'p', t.mf(mid)->>'port_unload');
  ASSERT x->>'c' = 'KM Sinar Laut' AND x->>'v' = 'V.12' AND x->>'p' = 'Soekarno-Hatta', 'manifest menyalin jadwal: ' || x::text;
  -- ubah manual dari manifest tidak menimpa kapal terjadwal
  PERFORM public.manifest_update(mid, 'CONT1', 'Kapal Lain', now() + interval '9 days', now() + interval '12 days', 'x');
  ASSERT (t.mf(mid)->>'carrier_name') = 'KM Sinar Laut', 'kapal terjadwal tidak tertimpa';
  -- ubah jadwal merambat ke manifest
  PERFORM public.jadwal_kapal_save('KM Sinar Laut', 'V.12', 'MKS', now() + interval '4 days', now() + interval '9 days', NULL, 'Tanjung Priok', 'Soekarno-Hatta', 'mundur', sid);
  ASSERT ((t.mf(mid)->>'eta')::timestamptz) > now() + interval '8 days 12 hours', 'ETA merambat';
  ASSERT jsonb_array_length(public.jadwal_kapal_list('AKTIF')) >= 1, 'daftar jadwal';
  -- tutup lalu ikat manifest lain harus gagal
  PERFORM public.jadwal_kapal_status(sid, 'CLOSED');
END $$;
SELECT t.fails($$select public.jadwal_kapal_status(current_setting('t.sid_j')::uuid, 'ARRIVED')$$, 'tidak bisa diubah');
SELECT t.fails($$select public.manifest_set_jadwal((public.manifest_create('MKS','LAUT',NULL,NULL,NULL,NULL,'dua')->>'id')::uuid, current_setting('t.sid_j')::uuid)$$, 'ditutup');
DO $$ BEGIN PERFORM public.jadwal_kapal_status(current_setting('t.sid_j')::uuid, 'OPEN'); END $$;
-- Jadwal tampil di publik (tanpa login)
RESET ROLE;
SELECT t.as_anon();
DO $$ BEGIN ASSERT jsonb_array_length(public.jadwal_kapal_publik()) >= 1, 'jadwal publik'; END $$;
RESET ROLE;
-- Resi diikat ke manifest lalu cek publik menampilkan jadwal
UPDATE public.shipments SET manifest_id = current_setting('t.mid_j')::uuid WHERE id = current_setting('t.rp')::uuid;
DO $$ DECLARE rn text; x jsonb; BEGIN
  SELECT resi_no INTO rn FROM public.shipments WHERE id = current_setting('t.rp')::uuid;
  x := public.public_track_extra(rn);
  ASSERT x->'jadwal'->>'kapal' = 'KM Sinar Laut' AND (x->'jadwal'->>'terjadwal')::boolean, 'lacak publik memuat jadwal: ' || x::text;
END $$;
-- Dokumen POD
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE d jsonb; BEGIN
  d := public.pod_dokumen(current_setting('t.rp')::uuid);
  ASSERT d->'pilihan'->>'packingKayu' = 'YA' AND (d->'pilihan'->>'asuransi')::boolean = false, 'dokumen memuat pilihan: ' || d::text;
  ASSERT jsonb_array_length(d->'biayaLain') = 1 AND d->'jadwal'->>'kapal' = 'KM Sinar Laut', 'dokumen memuat biaya dan jadwal';
END $$;
RESET ROLE;
SELECT 'jadwal_pod OK' AS hasil;
