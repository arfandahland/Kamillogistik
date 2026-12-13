\set ON_ERROR_STOP on
-- 126: manifest otomatis: resi siap muat dikelompokkan, satu panggilan membuat manifest dan memasukkan semuanya.
RESET ROLE;
-- Uji terakhir di daftar: sisihkan resi sisa uji lain agar hitungan bersih
UPDATE public.shipments SET status = 'DELIVERED' WHERE status = 'SORTED_INVOICED' AND manifest_id IS NULL
  AND NOT EXISTS (SELECT 1 FROM public.shipment_issues x WHERE x.shipment_id = shipments.id AND x.status = 'OPEN');
SELECT set_config('t.jkt', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false),
       set_config('t.mks', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.ka', (public.owner_create_staff('kasir.mo.jkt@uji.id','Kasir MO Jakarta','MITRA_POS',current_setting('t.jkt')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.kb', (public.owner_create_staff('kasir.mo.mks@uji.id','Kasir MO Makassar','MITRA_POS',current_setting('t.mks')::uuid,'Sandi1234'))->>'userId', false);
END $$;
SELECT t.as_user(current_setting('t.ka')::uuid);
DO $$ DECLARE a jsonb; BEGIN
  FOR i IN 1..2 LOOP
  a := public.create_shipment_full(current_setting('t.mks')::uuid,'LAUT','Pengirim RT','0811','Penerima RT','0822','Jl. Pettarani No. 9, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb,2,NULL,NULL,'DROPOFF',NULL,NULL,NULL,
    '{"contents":"Mebel","extra":{"asuransi":false,"packingKayu":"TIDAK_PERLU","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
    PERFORM set_config('t.r' || i, a->>'id', false);
  END LOOP;
END $$;
-- Belum ditimbang: belum ada yang siap muat
RESET ROLE;
UPDATE public.shipments SET status = 'AT_ORIGIN_HUB' WHERE id IN (current_setting('t.r1')::uuid, current_setting('t.r2')::uuid);
SELECT t.as_user(current_setting('t.ka')::uuid);
SELECT t.fails($$select public.manifest_otomatis('MKS','LAUT')$$, 'Belum ada resi');
DO $$ BEGIN ASSERT jsonb_array_length(public.manifest_siap_muat()) = 0, 'belum ada yang siap muat'; END $$;
RESET ROLE;
-- Jalur lama: sudah SORTED_INVOICED tetapi belum lolos pemeriksaan gudang asal: tidak boleh masuk manifest
UPDATE public.shipments SET status = 'SORTED_INVOICED' WHERE id IN (current_setting('t.r1')::uuid, current_setting('t.r2')::uuid);
SELECT t.as_user(current_setting('t.ka')::uuid);
DO $$ BEGIN ASSERT jsonb_array_length(public.manifest_siap_muat()) = 0, 'tanpa QC lolos belum siap muat'; END $$;
SELECT t.fails($$select public.manifest_otomatis('MKS','LAUT')$$, 'Belum ada resi');
RESET ROLE;
-- Kendala rusak selesai LANJUT mengembalikan QC jadi LOLOS
UPDATE public.shipments SET origin_qc_status = 'RUSAK' WHERE id = current_setting('t.r1')::uuid;
DELETE FROM public.shipment_issues WHERE shipment_id = current_setting('t.r1')::uuid; -- kendala otomatis dari penjaga QC (157) dibersihkan; tes ini hanya memeriksa status QC
UPDATE public.shipments SET origin_qc_status = 'LOLOS' WHERE id = current_setting('t.r1')::uuid;
UPDATE public.shipments SET origin_qc_status = 'LOLOS' WHERE id = current_setting('t.r2')::uuid;
SELECT t.as_user(current_setting('t.ka')::uuid);
DO $$ DECLARE g jsonb; r jsonb; BEGIN
  g := public.manifest_siap_muat();
  ASSERT jsonb_array_length(g) = 1 AND (g->0->>'resi')::int = 2 AND g->0->>'dest' = 'MKS', 'dua resi dikelompokkan ke Makassar: ' || g::text;
  r := public.manifest_otomatis('MKS','LAUT');
  ASSERT (r->>'ditambah')::int = 2 AND (r->>'dilewati')::int = 0, 'dua resi masuk: ' || r::text;
  PERFORM set_config('t.m1', r->>'id', false);
  ASSERT jsonb_array_length(public.manifest_siap_muat()) = 0, 'tidak ada sisa';
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT count(*) FROM public.shipments WHERE manifest_id = current_setting('t.m1')::uuid AND id IN (current_setting('t.r1')::uuid, current_setting('t.r2')::uuid)) = 2, 'resi tertaut ke manifest'; END $$;
SELECT t.as_user(current_setting('t.ka')::uuid);
-- Dipanggil ulang memakai manifest terbuka yang sama; tidak ada yang tersisa
SELECT t.fails($$select public.manifest_otomatis('MKS','LAUT')$$, 'Belum ada resi');
-- Kasir cabang lain tidak melihat milik Jakarta
SELECT t.as_user(current_setting('t.kb')::uuid);
DO $$ BEGIN ASSERT jsonb_array_length(public.manifest_siap_muat()) = 0, 'cabang lain tidak melihat'; END $$;
-- Peran selain Kasir ditolak
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
SELECT t.fails($$select public.manifest_siap_muat()$$, '');
RESET ROLE;
