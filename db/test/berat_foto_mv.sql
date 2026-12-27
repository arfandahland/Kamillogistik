\set ON_ERROR_STOP on
-- 190: berat tagih selalu terbesar + minimal zona, foto barang saat timbang, MV menyelesaikan kiriman vendor dengan foto penerima.
RESET ROLE;
SELECT set_config('t.jk', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false), set_config('t.mk', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.ka', (public.owner_create_staff('kasir.bf@uji.id','Kasir BF','MITRA_POS',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.hb', (public.owner_create_staff('hub.bf@uji.id','Hub BF','HUB_MANAGER',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.hm', (public.owner_create_staff('hub.mks.bf@uji.id','Hub MKS BF','HUB_MANAGER',current_setting('t.mk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.fi', (public.owner_create_staff('fin.bf@uji.id','Finance BF','FINANCE',NULL,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.mv', (public.owner_create_staff('mv.bf@uji.id','MV BF','MV',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.mvm', (public.owner_create_staff('mv.mks.bf@uji.id','MV MKS BF','MV',current_setting('t.mk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.dr', (public.owner_create_staff('drv.bf@uji.id','Driver BF','DRIVER',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
END $$;

SELECT t.as_user(current_setting('t.ka')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.create_shipment_full(current_setting('t.mk')::uuid,'LAUT','Budi','0811','Sari','0822','Jl. Perintis No. 1, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Kain","extra":{"asuransi":false,"packingKayu":"TOLAK","rincian":[{"nama":"Kain","qty":1}],"ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
  PERFORM set_config('t.r1', r->>'id', false);
  r := public.create_shipment_full(current_setting('t.mk')::uuid,'LAUT','Budi','0811','Dewi','0833','Jl. Perintis No. 2, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Lemari","extra":{"asuransi":false,"packingKayu":"TOLAK","rincian":[{"nama":"Lemari","qty":1}],"ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
  PERFORM set_config('t.r2', r->>'id', false);
END $$;

-- ===== 1. Berat terbesar dan minimal 50 kg =====
-- r1: timbang 17 kg, kecil -> tagih 50 kg. r2: 40 kg aktual, volume 100x100x100/4000 = 250 kg -> tagih 250 kg walau Kasir kirim AKTUAL.
RESET ROLE;
UPDATE public.shipment_items SET weight_kg = 17, l_cm = 30, w_cm = 30, h_cm = 30 WHERE shipment_id = current_setting('t.r1')::uuid;
UPDATE public.shipment_items SET weight_kg = 40, l_cm = 100, w_cm = 100, h_cm = 100 WHERE shipment_id = current_setting('t.r2')::uuid;
UPDATE public.shipments SET status = 'SORTED_INVOICED' WHERE id IN (current_setting('t.r1')::uuid, current_setting('t.r2')::uuid);
SELECT t.as_user(current_setting('t.ka')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.resi_set_tagihan(current_setting('t.r1')::uuid, 'KG', 'AKTUAL', 3000, '[]'::jsonb, false);
  ASSERT (r->>'qty')::numeric = 50, '17 kg dibulatkan ke minimal 50 kg: ' || r::text;
  ASSERT (r->>'total')::bigint = 150000, 'total 50 x 3000: ' || r::text;
  r := public.resi_set_tagihan(current_setting('t.r2')::uuid, 'KG', 'AKTUAL', 3000, '[]'::jsonb, false);
  ASSERT (r->>'qty')::numeric = 250, 'Kasir memilih AKTUAL tetap ditagih volume terbesar 250 kg: ' || r::text;
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT extra->'tagihanKasir'->>'dasar' FROM public.shipments WHERE id = current_setting('t.r2')::uuid) = 'TERBESAR', 'dasar selalu TERBESAR';
END $$;
SELECT t.as_user(current_setting('t.fi')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.invoice_issue(current_setting('t.r2')::uuid, 'KG', 40, 3000, '[]'::jsonb, NULL, NULL);
  ASSERT (r->>'total')::bigint = 750000, 'Finance mengetik 40 kg tetap ditagih 250 kg terbesar (250 x 3000): ' || r::text;
END $$;

-- 191: terbesar PER BARANG. Resi 2 barang: A = 40 kg (kecil), B = 10 kg tapi volume 100x100x100 = 250 kg.
-- Dulu: terbesar dari jumlah (50 kg aktual vs 250 kg volume) = 250. Sekarang: 40 + 250 = 290 kg.
SELECT t.as_user(current_setting('t.ka')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.create_shipment_full(current_setting('t.mk')::uuid,'LAUT','Budi','0811','Rina','0844','Jl. Perintis No. 3, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 2, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Campur","extra":{"asuransi":false,"packingKayu":"TOLAK","rincian":[{"nama":"Campur","qty":2}],"ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
  PERFORM set_config('t.r3', r->>'id', false);
END $$;
RESET ROLE;
UPDATE public.shipment_items SET weight_kg = 40, l_cm = 10, w_cm = 10, h_cm = 10 WHERE barcode = (SELECT min(barcode) FROM public.shipment_items WHERE shipment_id = current_setting('t.r3')::uuid);
UPDATE public.shipment_items SET weight_kg = 10, l_cm = 100, w_cm = 100, h_cm = 100 WHERE barcode = (SELECT max(barcode) FROM public.shipment_items WHERE shipment_id = current_setting('t.r3')::uuid);
UPDATE public.shipments SET status = 'SORTED_INVOICED' WHERE id = current_setting('t.r3')::uuid;
SELECT t.as_user(current_setting('t.ka')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.resi_set_tagihan(current_setting('t.r3')::uuid, 'KG', 'TERBESAR', 1000, '[]'::jsonb, false);
  ASSERT (r->>'qty')::numeric = 290, 'terbesar per barang: 40 + 250 = 290 kg, bukan 250: ' || r::text;
END $$;
SELECT t.as_user(current_setting('t.fi')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.invoice_issue(current_setting('t.r3')::uuid, 'KG', 1, 1000, '[]'::jsonb, NULL, NULL);
  ASSERT (r->>'total')::bigint = 290000, 'invoice Finance juga 290 kg per barang: ' || r::text;
END $$;
RESET ROLE;

-- 192: Kasir mengubah berat mengikuti surat jalan mitra/korporat (r3: gudang 290 kg).
SELECT t.as_user(current_setting('t.ka')::uuid);
SELECT t.fails($$select public.resi_set_tagihan(current_setting('t.r3')::uuid, 'KG', 'TERBESAR', 1000, '[]'::jsonb, false, 320, NULL)$$, 'alasan');
SELECT t.fails($$select public.resi_set_tagihan(current_setting('t.r3')::uuid, 'KG', 'TERBESAR', 1000, '[]'::jsonb, false, 30, 'SJ mitra 123')$$, 'paling sedikit 50');
DO $$ DECLARE r jsonb; BEGIN
  r := public.resi_set_tagihan(current_setting('t.r3')::uuid, 'KG', 'TERBESAR', 1000, '[]'::jsonb, false, 320, 'Sesuai SJ mitra No. 123');
  ASSERT (r->>'qty')::numeric = 320 AND (r->>'total')::bigint = 320000, 'berat Kasir 320 kg dipakai: ' || r::text;
END $$;
RESET ROLE;
DO $$ DECLARE e jsonb; BEGIN
  e := (SELECT extra->'tagihanKasir' FROM public.shipments WHERE id = current_setting('t.r3')::uuid);
  ASSERT (e->>'beratManual')::boolean AND (e->>'beratGudangKg')::numeric = 290 AND e->>'alasanBerat' = 'Sesuai SJ mitra No. 123', 'berat gudang dan alasan tersimpan: ' || e::text;
END $$;
SELECT t.as_user(current_setting('t.fi')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.invoice_issue(current_setting('t.r3')::uuid, 'KG', 1, 1000, '[]'::jsonb, NULL, NULL);
  ASSERT (r->>'total')::bigint = 320000, 'invoice Finance mengikuti berat Kasir 320 kg: ' || r::text;
END $$;
-- Kasir menyimpan ulang tanpa berat manual: kembali ke berat gudang
SELECT t.as_user(current_setting('t.ka')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.resi_set_tagihan(current_setting('t.r3')::uuid, 'KG', 'TERBESAR', 1000, '[]'::jsonb, false);
  ASSERT (r->>'qty')::numeric = 290, 'tanpa berat manual kembali ke berat gudang: ' || r::text;
END $$;
RESET ROLE;

-- 193: daftar kelompok berat+ukuran yang sudah tercatat di resi (jalan pintas timbang)
SELECT t.as_user(current_setting('t.hb')::uuid);
DO $$ DECLARE g jsonb; BEGIN
  g := public.timbang_kelompok_resi(current_setting('t.r3')::uuid);
  ASSERT jsonb_array_length(g) = 2, 'dua kelompok berbeda di resi r3: ' || g::text;
END $$;
SELECT t.as_user(current_setting('t.dr')::uuid);
SELECT t.fails($$select public.timbang_kelompok_resi(current_setting('t.r3')::uuid)$$, 'izin');
RESET ROLE;

-- ===== 2. Foto barang =====
SELECT t.as_user(current_setting('t.hb')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.foto_barang_simpan(current_setting('t.r1')::uuid, 'data:image/jpeg;base64,/9j/AAAA', NULL, 'Karung kain biru');
  PERFORM set_config('t.f1', r->>'id', false);
END $$;
SELECT t.fails($$select public.foto_barang_simpan(current_setting('t.r1')::uuid, 'bukan-foto', NULL, NULL)$$, 'tidak valid');
-- Kasir melihat daftar dan isi foto; driver yang tidak memegang barang tidak bisa
SELECT t.as_user(current_setting('t.ka')::uuid);
DO $$ DECLARE l jsonb; BEGIN
  l := public.foto_barang_list(current_setting('t.r1')::uuid);
  ASSERT jsonb_array_length(l) = 1 AND l->0->>'catatan' = 'Karung kain biru', 'kasir melihat foto: ' || l::text;
  ASSERT public.foto_barang_ambil(current_setting('t.f1')::uuid) LIKE 'data:image/jpeg%', 'kasir membuka foto';
END $$;
SELECT t.fails($$select public.foto_barang_hapus(current_setting('t.f1')::uuid)$$, 'Hanya pengunggah');
SELECT t.as_user(current_setting('t.dr')::uuid);
DO $$ BEGIN
  ASSERT public.foto_barang_ambil(current_setting('t.f1')::uuid) IS NULL, 'driver yang tidak memegang barang tidak bisa membuka foto';
  ASSERT jsonb_array_length(public.foto_barang_list(current_setting('t.r1')::uuid)) = 0, 'driver: daftar kosong';
END $$;
SELECT t.as_user(current_setting('t.hb')::uuid);
DO $$ BEGIN PERFORM public.foto_barang_hapus(current_setting('t.f1')::uuid); END $$;

-- ===== 3. MV menyelesaikan kiriman vendor =====
SELECT t.as_user(current_setting('t.mv')::uuid);
DO $$ DECLARE a jsonb; BEGIN
  PERFORM set_config('t.vd', (public.mv_vendor_save(NULL,'PT Vendor BF','LAUT','Pak V','081234567890',NULL,'Makassar',NULL,NULL,NULL))->>'id', false);
  a := public.mv_alloc_save(current_setting('t.r1')::uuid, current_setting('t.vd')::uuid, false, NULL, NULL, NULL, NULL);
  PERFORM set_config('t.al', a->>'id', false);
END $$;
SELECT t.fails($$select public.mv_selesai_terima(current_setting('t.al')::uuid, 'Sari', 'data:image/jpeg;base64,/9j/AAAA', NULL)$$, 'berangkat dulu');
DO $$ BEGIN PERFORM public.mv_alloc_status(current_setting('t.al')::uuid, 'BERANGKAT'); END $$;
SELECT t.fails($$select public.mv_selesai_terima(current_setting('t.al')::uuid, 'Sari', NULL, NULL)$$, 'Foto penerima');
-- MV cabang lain tidak boleh
SELECT t.as_user(current_setting('t.mvm')::uuid);
SELECT t.fails($$select public.mv_selesai_terima(current_setting('t.al')::uuid, 'Sari', 'data:image/jpeg;base64,/9j/AAAA', NULL)$$, 'bukan tanggung jawab');
SELECT t.as_user(current_setting('t.mv')::uuid);
SELECT t.bayar();  -- 228: lunas dulu sebelum barang keluar
DO $$ DECLARE r jsonb; BEGIN
  r := public.mv_selesai_terima(current_setting('t.al')::uuid, 'Sari', 'data:image/jpeg;base64,/9j/AAAA', NULL);
  ASSERT r->>'status' = 'DELIVERED', 'selesai: ' || r::text;
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT status FROM public.shipments WHERE id = current_setting('t.r1')::uuid) = 'DELIVERED', 'resi diterima';
  ASSERT (SELECT source FROM public.proof_of_deliveries WHERE shipment_id = current_setting('t.r1')::uuid) = 'MV', 'bukti terima dari MV';
  ASSERT (SELECT status FROM public.shipment_allocations WHERE id = current_setting('t.al')::uuid) = 'SELESAI', 'alokasi selesai';
END $$;
\echo 'BERAT FOTO MV LOLOS'
