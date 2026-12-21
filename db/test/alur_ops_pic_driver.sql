\set ON_ERROR_STOP on
-- Alur serah antar peran setelah manifest disegel Kasir: Kepala Operasional menyerahkan ke PIC, PIC menerima,
-- Kepala Operasional menugaskan Driver, Driver melihat dan memindai manifestnya, Kepala gudang tujuan melihat barang masuk.
-- Tiap serah terima harus terlihat oleh peran berikutnya dan tertutup bagi peran yang bukan tugasnya.
RESET ROLE;
INSERT INTO staff_invites(email, full_name, role, branch_id) VALUES
 ('ops-alur@x.id','Ops Alur','KEPALA_OPS',(SELECT id FROM branches_partners WHERE code='JKT')),
 ('pic-alur@x.id','PIC Alur','DEPO',(SELECT id FROM branches_partners WHERE code='JKT')),
 ('pic-mks-alur@x.id','PIC Makassar Alur','DEPO',(SELECT id FROM branches_partners WHERE code='MKS')),
 ('drv-alur@x.id','Driver Alur','DRIVER',(SELECT id FROM branches_partners WHERE code='JKT')),
 ('drv2-alur@x.id','Driver Lain Alur','DRIVER',(SELECT id FROM branches_partners WHERE code='JKT')),
 ('hub-mks-alur@x.id','Kepala Gudang MKS Alur','HUB_MANAGER',(SELECT id FROM branches_partners WHERE code='MKS'));
INSERT INTO auth.users(id,email) VALUES
 ('00000000-0000-0000-0000-0000000000c1','ops-alur@x.id'),('00000000-0000-0000-0000-0000000000c2','pic-alur@x.id'),
 ('00000000-0000-0000-0000-0000000000c6','pic-mks-alur@x.id'),('00000000-0000-0000-0000-0000000000c3','drv-alur@x.id'),
 ('00000000-0000-0000-0000-0000000000c4','drv2-alur@x.id'),('00000000-0000-0000-0000-0000000000c5','hub-mks-alur@x.id');
UPDATE employee_profiles SET depo_jenis = 'CURAH' WHERE user_id IN ('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-0000000000c6');

-- Kasir Jakarta menerbitkan resi; resi sudah ditimbang dan masuk manifest bersegel jalur curah
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim Alur','0811','Penerima Alur','0822','Makassar',1,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.alur_s', a->>'id', false);
END $$;
RESET ROLE;
INSERT INTO manifests(type, origin_id, dest_id, status, code, mode, sj_tujuan, sealed_at, created_by)
 VALUES ('MASTER', (SELECT id FROM branches_partners WHERE code='JKT'), (SELECT id FROM branches_partners WHERE code='MKS'), 'SEALED', 'MNF-JKT-MKS-L-261215-0900-91-AL', 'LAUT', 'CURAH', now(), '00000000-0000-0000-0000-000000000002');
SELECT set_config('t.alur_m', (SELECT id::text FROM manifests WHERE code = 'MNF-JKT-MKS-L-261215-0900-91-AL'), false);
UPDATE shipments SET manifest_id = current_setting('t.alur_m')::uuid, status = 'LOADED' WHERE id = current_setting('t.alur_s')::uuid;

-- 1. Kepala Operasional melihat tugas serah; Driver tidak berhak
SELECT t.as_user('00000000-0000-0000-0000-0000000000c3');
SELECT t.fails($$select public.ops_tugas_serah()$$, 'izin');
SELECT t.fails($$select public.ops_serah_manifest(current_setting('t.alur_m')::uuid)$$, 'izin');
SELECT t.as_user('00000000-0000-0000-0000-0000000000c1');
DO $$ BEGIN ASSERT public.ops_tugas_serah()::text LIKE '%MNF-JKT-MKS-L-261215-0900-91-AL%', 'Kepala Ops melihat manifest bersegel yang menunggu diserahkan'; END $$;

-- 2. Serah ke PIC (pilihan eksplisit; pemilihan otomatis memakai PIC pertama sesuai jalur dan cabang asal)
DO $$ DECLARE r jsonb; BEGIN
  r := public.ops_serah_manifest(current_setting('t.alur_m')::uuid, '00000000-0000-0000-0000-0000000000c2');
  ASSERT r->>'picNama' = 'PIC Alur', 'PIC yang dipilih menerima serah: ' || (r->>'picNama');
END $$;
SELECT t.fails($$select public.ops_serah_manifest(current_setting('t.alur_m')::uuid)$$, 'sudah diserahkan');

-- 3. PIC yang dituju melihat manifest; PIC cabang lain tidak
SELECT t.as_user('00000000-0000-0000-0000-0000000000c2');
DO $$ BEGIN
  ASSERT public.pic_manifest_saya()::text LIKE '%MNF-JKT-MKS-L-261215-0900-91-AL%', 'PIC melihat manifest yang diserahkan kepadanya';
  ASSERT (public.manifest_get(current_setting('t.alur_m')::uuid)->>'id') = current_setting('t.alur_m'), 'PIC bisa membuka detail manifest';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-0000000000c6');
DO $$ BEGIN ASSERT public.pic_manifest_saya()::text NOT LIKE '%MNF-JKT-MKS-L-261215-0900-91-AL%', 'PIC cabang lain tidak melihat manifest ini'; END $$;
SELECT t.fails($$select public.pic_terima_manifest(current_setting('t.alur_m')::uuid)$$, 'tidak diserahkan kepada Anda');
SELECT t.as_user('00000000-0000-0000-0000-0000000000c2');
SELECT t.fails($$select public.pic_terima_manifest(current_setting('t.alur_m')::uuid)$$, 'Bukti serah terima wajib');
SELECT t.fails($$select public.pic_terima_manifest(current_setting('t.alur_m')::uuid, NULL, 'pendek')$$, 'Bukti serah terima wajib');
DO $$ BEGIN ASSERT (public.pic_terima_manifest(current_setting('t.alur_m')::uuid, NULL, 'Dari Driver Alur, segel utuh, muatan lengkap')->>'ok')::boolean, 'PIC menerima manifest dengan catatan'; END $$;
DO $$ BEGIN ASSERT public.manifest_get(current_setting('t.alur_m')::uuid)->>'picTerimaCatatan' LIKE 'Dari Driver Alur%', 'catatan bukti tampil di detail manifest';
  ASSERT (public.manifest_muatan(current_setting('t.alur_m')::uuid)->>'kg')::numeric >= 0, 'muatan dihitung';
  ASSERT (public.manifest_set_ukuran(current_setting('t.alur_m')::uuid, '20')->>'kapKg')::numeric = 24000, 'ukuran 20 kaki: kapasitas 24 ton'; END $$;
SELECT t.fails($$select public.manifest_set_ukuran(current_setting('t.alur_m')::uuid, '99')$$, 'Ukuran kontainer');
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT pic_diterima_at FROM manifests WHERE id = current_setting('t.alur_m')::uuid) IS NOT NULL, 'waktu terima PIC tercatat'; END $$;

-- 4. Kepala Operasional menugaskan Driver; hanya Driver itu yang melihat dan memindai manifestnya
SELECT t.as_user('00000000-0000-0000-0000-0000000000c4');
SELECT t.fails($$select public.ops_tugaskan_driver(current_setting('t.alur_m')::uuid, '00000000-0000-0000-0000-0000000000c3')$$, 'izin');
SELECT t.as_user('00000000-0000-0000-0000-0000000000c1');
DO $$ DECLARE r jsonb; BEGIN
  r := public.ops_tugaskan_driver(current_setting('t.alur_m')::uuid, '00000000-0000-0000-0000-0000000000c3');
  ASSERT r->>'driverNama' = 'Driver Alur', 'Driver ditugaskan';
  ASSERT public.ops_driver_papan()::text LIKE '%Driver Alur%', 'papan Kepala Ops menampilkan beban Driver';
END $$;
SELECT t.fails($$select public.ops_tugaskan_driver(current_setting('t.alur_m')::uuid, '00000000-0000-0000-0000-0000000000c5')$$, 'Driver tidak ditemukan');
SELECT t.as_user('00000000-0000-0000-0000-0000000000c3');
DO $$ BEGIN
  ASSERT public.driver_manifest_saya()::text LIKE '%MNF-JKT-MKS-L-261215-0900-91-AL%', 'Driver melihat manifest yang ditugaskan (beranda)';
  ASSERT (public.manifest_get(current_setting('t.alur_m')::uuid)->>'id') = current_setting('t.alur_m'), 'Driver membuka detail manifest ditugaskan (tidak lagi "bukan tugas Anda")';
  ASSERT (public.manifest_find('MNF-JKT-MKS-L-261215-0900-91-AL')->>'id') = current_setting('t.alur_m'), 'Driver memindai kode manifest';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-0000000000c4');
DO $$ BEGIN ASSERT public.driver_manifest_saya()::text NOT LIKE '%MNF-JKT-MKS-L-261215-0900-91-AL%', 'Driver lain tidak melihatnya'; END $$;
SELECT t.fails($$select public.manifest_get(current_setting('t.alur_m')::uuid)$$, 'bukan tugas Anda');

-- 5. Dialihkan ke Driver lain, lalu dicabut
SELECT t.as_user('00000000-0000-0000-0000-0000000000c1');
DO $$ BEGIN PERFORM public.ops_tugaskan_driver(current_setting('t.alur_m')::uuid, '00000000-0000-0000-0000-0000000000c4'); END $$;
SELECT t.as_user('00000000-0000-0000-0000-0000000000c3');
SELECT t.fails($$select public.manifest_get(current_setting('t.alur_m')::uuid)$$, 'bukan tugas Anda');
SELECT t.as_user('00000000-0000-0000-0000-0000000000c4');
DO $$ BEGIN ASSERT (public.manifest_get(current_setting('t.alur_m')::uuid)->>'id') = current_setting('t.alur_m'), 'Driver pengganti bisa membuka'; END $$;
SELECT t.as_user('00000000-0000-0000-0000-0000000000c1');
DO $$ BEGIN ASSERT public.ops_tugaskan_driver(current_setting('t.alur_m')::uuid, NULL)->>'driverNama' IS NULL, 'penugasan dicabut'; END $$;
SELECT t.as_user('00000000-0000-0000-0000-0000000000c4');
SELECT t.fails($$select public.manifest_get(current_setting('t.alur_m')::uuid)$$, 'bukan tugas Anda');

-- 6. Kepala gudang tujuan melihat barang masuk: belum berangkat, lalu dalam perjalanan; gudang asal tidak melihatnya sebagai masuk
SELECT t.as_user('00000000-0000-0000-0000-0000000000c5');
DO $$ BEGIN ASSERT public.gudang_masuk()::text LIKE '%"fase": "belum_berangkat"%', 'gudang tujuan melihat barang akan tiba (belum berangkat)'; END $$;
RESET ROLE;
UPDATE manifests SET status = 'IN_TRANSIT', departed_at = now() WHERE id = current_setting('t.alur_m')::uuid;
UPDATE shipments SET status = 'IN_TRANSIT_SEA' WHERE id = current_setting('t.alur_s')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-0000000000c5');
DO $$ BEGIN ASSERT public.gudang_masuk()::text LIKE '%"fase": "dalam_perjalanan"%', 'barang berubah menjadi dalam perjalanan setelah berangkat'; END $$;
SELECT t.as_user('00000000-0000-0000-0000-00000000000f');
DO $$ BEGIN ASSERT public.gudang_masuk()::text NOT LIKE '%MNF-JKT-MKS-L-261215-0900-91-AL%', 'gudang asal tidak memuatnya di barang masuk'; END $$;
RESET ROLE;
\echo 'ALUR OPS PIC DRIVER LOLOS'

-- 168: Driver mencatat data pengirim + foto; Kasir cabang melihat dan menghubungkan ke resi; peran lain tertutup.
SELECT t.as_user('00000000-0000-0000-0000-0000000000c3');
SELECT t.fails($$select public.driver_intake_create('Budi','','','','')$$, 'Foto barang');
SELECT t.fails($$select public.driver_intake_create('B','','','','data:image/png;base64,AAAA')$$, 'nama pengirim');
SELECT (public.driver_intake_create('Budi Jemput','0811','Jl. Mawar 1','Dus besar','data:image/png;base64,AAAA'))->>'ok' AS drv_ok;
SELECT t.fails($$select public.driver_intake_create('Budi','','','','data:image/png;base64,AAAA','','','','abc')$$, 'Tanda tangan');
SELECT (public.driver_intake_create('Citra Jemput','0822','Jl. Melati 2','','data:image/png;base64,AAAA','Ani Penerima','0833','Jl. Kenanga 9','data:image/png;base64,BBBB'))->>'ok' AS drv2_ok;
SELECT t.fails($$select public.driver_intake_set(gen_random_uuid(),'BATAL')$$, 'izin');
SELECT t.as_user('00000000-0000-0000-0000-0000000000c4');
DO $$ BEGIN ASSERT jsonb_array_length((public.driver_intake_list('BARU'))->'items') = 0, 'driver lain tidak melihat catatan driver ini'; END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE i uuid; BEGIN
  ASSERT jsonb_array_length((public.driver_intake_list('BARU'))->'items') = 2, 'Kasir melihat 2 catatan driver';
  ASSERT (SELECT bool_or(x->>'penerima' = 'Ani Penerima') FROM jsonb_array_elements((public.driver_intake_list('BARU'))->'items') x), 'penerima tampil';
  ASSERT (SELECT bool_or(x->>'ttd' = 'data:image/png;base64,BBBB') FROM jsonb_array_elements((public.driver_intake_list('BARU', NULL, true))->'items') x), 'ttd tampil';
  FOR i IN SELECT (x->>'id')::uuid FROM jsonb_array_elements((public.driver_intake_list('BARU'))->'items') x LOOP
    PERFORM public.driver_intake_set(i, 'BATAL');
  END LOOP;
  ASSERT jsonb_array_length((public.driver_intake_list('BARU'))->'items') = 0, 'catatan dibatalkan hilang dari antrean baru';
END $$;
RESET ROLE;
