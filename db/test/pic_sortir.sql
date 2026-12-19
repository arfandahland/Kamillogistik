\set ON_ERROR_STOP on
-- Sortir PIC per resi (migrasi 149): PIC asal wajib menyortir semua barang sebelum Berlayar; salah barang ditolak.
RESET ROLE;
INSERT INTO staff_invites(email, full_name, role, branch_id) VALUES
 ('pic-jkt-sr@x.id','PIC Curah Jakarta','DEPO',(SELECT id FROM branches_partners WHERE code='JKT')),
 ('pic-mks-sr@x.id','PIC Kontainer Makassar','DEPO',(SELECT id FROM branches_partners WHERE code='MKS'));
INSERT INTO staff_invites(email, full_name, role, branch_id) VALUES ('ops-sr@x.id','Ops Sortir','KEPALA_OPS',(SELECT id FROM branches_partners WHERE code='JKT'));
INSERT INTO auth.users(id,email) VALUES ('00000000-0000-0000-0000-0000000000d1','pic-jkt-sr@x.id'),('00000000-0000-0000-0000-0000000000d2','pic-mks-sr@x.id'),('00000000-0000-0000-0000-0000000000d3','ops-sr@x.id');
UPDATE employee_profiles SET depo_jenis = 'CURAH' WHERE user_id = '00000000-0000-0000-0000-0000000000d1';
UPDATE employee_profiles SET depo_jenis = 'KONTAINER' WHERE user_id = '00000000-0000-0000-0000-0000000000d2';

SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim S','0811','Penerima S','0822','Makassar',2,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.sa', a->>'id', false); PERFORM set_config('t.sra', a->>'resiNo', false);
END $$;
RESET ROLE;
DO $$ DECLARE mid uuid; BEGIN
  INSERT INTO manifests(origin_id, dest_id, status, mode, sj_tujuan, pic_user_id, pic_diterima_at, pic_diserahkan_at, code)
  VALUES ((SELECT id FROM branches_partners WHERE code='JKT'), (SELECT id FROM branches_partners WHERE code='MKS'), 'SEALED', 'LAUT', 'CURAH',
          '00000000-0000-0000-0000-0000000000d1', now(), now(), 'MNF-TEST-SORTIR') RETURNING id INTO mid;
  UPDATE shipments SET manifest_id = mid WHERE id = current_setting('t.sa')::uuid;
  INSERT INTO manifest_items(manifest_id, shipment_item_id) SELECT mid, id FROM shipment_items WHERE shipment_id = current_setting('t.sa')::uuid;
  PERFORM set_config('t.sm', mid::text, false);
END $$;

-- Orang lain (bukan PIC yang ditugaskan) ditolak
SELECT t.as_user('00000000-0000-0000-0000-0000000000d2');
SELECT t.fails($$select public.pic_sortir_scan(current_setting('t.sm')::uuid, 'APA-SAJA')$$, 'tidak diserahkan');
SELECT t.as_user('00000000-0000-0000-0000-0000000000d1');
DO $$ DECLARE r jsonb; BEGIN
  r := public.pic_sortir_scan(current_setting('t.sm')::uuid, 'KODE-SALAH-999');
  ASSERT (r->>'asing')::boolean, 'barang di luar manifest diterima dan ditandai asing: ' || r::text;
  r := public.pic_sortir_scan(current_setting('t.sm')::uuid, 'KODE-SALAH-999');
  ASSERT (r->>'asing')::boolean, 'pindai ulang tidak menggandakan';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-0000000000d3');
DO $$ DECLARE l jsonb; BEGIN
  l := public.ops_asing_list();
  ASSERT jsonb_array_length(l) = 1, 'Kepala Operasional melihat barang asing: ' || l::text;
  PERFORM public.ops_asing_tindak((l->0->>'id')::uuid, 'Masuk manifest lain, dikonfirmasi ke Kasir');
  ASSERT jsonb_array_length(public.ops_asing_list()) = 0, 'sudah ditindak hilang dari daftar';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-0000000000d1');
DO $$ BEGIN ASSERT (SELECT count(*) FROM public.asing_manifest(current_setting('t.sm')::uuid) x, jsonb_array_elements(x)) = 1, 'satu catatan asing'; END $$;
-- Berlayar sebelum disortir ditolak
SELECT t.fails($$select public.manifest_depart(current_setting('t.sm')::uuid, 'Kapal Uji', now(), NULL, true)$$, 'Sortir dulu');
SELECT t.fails($$select public.pic_sortir_semua(current_setting('t.sm')::uuid, 'pendek')$$, 'minimal 10 huruf');
DO $$ DECLARE r jsonb; BEGIN
  r := public.pic_sortir_scan(current_setting('t.sm')::uuid, current_setting('t.sra'));
  ASSERT (r->>'disortir')::int = (r->>'total')::int AND (r->>'total')::int = 2, 'pindai resi menyortir semua barang resi: ' || r::text;
  r := public.pic_sortir_status(current_setting('t.sm')::uuid);
  ASSERT (r->>'disortir')::int = 2, 'status sortir';
  r := public.pic_sortir_semua(current_setting('t.sm')::uuid, 'Barang dipindai massal lewat forklift');
  ASSERT (r->>'total')::int = 2, 'semua sesuai';
  PERFORM public.manifest_depart(current_setting('t.sm')::uuid, 'Kapal Uji', now(), NULL, true);
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT status FROM public.manifests WHERE id = current_setting('t.sm')::uuid) = 'IN_TRANSIT', 'berlayar setelah sortir';
END $$;

-- Kunci kontainer (migrasi 176): PIC Kontainer wajib mengunci sebelum Berlayar; buka kunci wajib alasan.
RESET ROLE;
DO $$ DECLARE mid uuid; BEGIN
  INSERT INTO manifests(origin_id, dest_id, status, mode, sj_tujuan, pic_user_id, pic_diterima_at, pic_diserahkan_at, code)
  VALUES ((SELECT id FROM branches_partners WHERE code='MKS'), (SELECT id FROM branches_partners WHERE code='JKT'), 'SEALED', 'LAUT', 'KONTAINER',
          '00000000-0000-0000-0000-0000000000d2', now(), now(), 'MNF-TEST-KUNCI') RETURNING id INTO mid;
  PERFORM set_config('t.km', mid::text, false);
END $$;
SELECT t.as_user('00000000-0000-0000-0000-0000000000d2');
SELECT t.fails($$select public.manifest_depart(current_setting('t.km')::uuid, 'Kapal Uji', now(), NULL, true)$$, 'Kunci kontainer dulu');
SELECT t.fails($$select public.pic_kunci_kontainer(current_setting('t.km')::uuid, 'MSKU1234567', 'AUTO-MNF-1', NULL)$$, 'segel asli');
SELECT t.fails($$select public.pic_kunci_kontainer(current_setting('t.km')::uuid, 'AB', 'SEG12345', NULL)$$, 'nomor kontainer');
SELECT t.as_user('00000000-0000-0000-0000-0000000000d1');
SELECT t.fails($$select public.pic_kunci_kontainer(current_setting('t.km')::uuid, 'MSKU1234567', 'SEG12345', NULL)$$, 'tidak diserahkan');
SELECT t.as_user('00000000-0000-0000-0000-0000000000d2');
DO $$ DECLARE r jsonb; BEGIN
  r := public.pic_kunci_kontainer(current_setting('t.km')::uuid, 'msku1234567', 'SEG12345', NULL);
  ASSERT (r->>'terkunci')::boolean AND r->>'kontainer' = 'MSKU1234567', 'kunci berhasil: ' || r::text;
END $$;
SELECT t.fails($$select public.pic_kunci_kontainer(current_setting('t.km')::uuid, 'MSKU1234567', 'SEG12345', NULL)$$, 'sudah dikunci');
SELECT t.fails($$select public.pic_buka_kunci(current_setting('t.km')::uuid, 'pendek')$$, 'minimal 10 huruf');
DO $$ BEGIN
  PERFORM public.pic_buka_kunci(current_setting('t.km')::uuid, 'Isi kontainer perlu dikoreksi');
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT coalesce((SELECT moda_detail->>'kunciAt' FROM public.manifests WHERE id = current_setting('t.km')::uuid), '') = '', 'kunci terbuka'; END $$;
SELECT t.as_user('00000000-0000-0000-0000-0000000000d2');
DO $$ BEGIN
  PERFORM public.pic_kunci_kontainer(current_setting('t.km')::uuid, 'MSKU1234567', 'SEG12345', NULL);
  PERFORM public.manifest_depart(current_setting('t.km')::uuid, 'Kapal Uji', now(), NULL, true);
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT status FROM public.manifests WHERE id = current_setting('t.km')::uuid) = 'IN_TRANSIT', 'berlayar setelah dikunci'; END $$;
