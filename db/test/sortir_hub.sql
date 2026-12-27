\set ON_ERROR_STOP on
-- 224: sortir di hub Makassar. Armada Kamil ditutup driver; MV ditutup divisi MV; alarm umur barang; FCL langsung.
RESET ROLE;
SELECT set_config('t.jk', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false), set_config('t.mk', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false), set_config('t.tl', (SELECT id::text FROM public.branches_partners WHERE code='TTL'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.kj', (public.owner_create_staff('kasir.so@uji.id','Kasir SO','MITRA_POS',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.hm', (public.owner_create_staff('gudang.so@uji.id','Gudang SO','HUB_MANAGER',current_setting('t.mk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.dr', (public.owner_create_staff('driver.so@uji.id','Driver SO','DRIVER',current_setting('t.mk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.mm', (public.owner_create_staff('mv.so@uji.id','MV SO','MV',current_setting('t.mk')::uuid,'Sandi1234'))->>'userId', false);
END $$;
SELECT t.as_user(current_setting('t.mm')::uuid);
DO $$ BEGIN PERFORM set_config('t.vk', (public.mv_vendor_save(NULL,'PT Truk Sortir','DARAT','Pak T','081234567892',NULL,'Makassar',NULL,NULL,NULL))->>'id', false); END $$;
SELECT t.as_user(current_setting('t.kj')::uuid);
DO $$ DECLARE r jsonb; k int; BEGIN
  FOR k IN 1..3 LOOP
    r := public.create_shipment_full(current_setting('t.tl')::uuid,'LAUT','Pengirim SO','0811','Penerima SO '||k,'0822','Jl. Sortir No. 1','{"province":"Gorontalo","regency":"Kota Gorontalo","district":"Kota Barat","village":"Buladu","code":"75.71.01.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
      '{"contents":"Kain","extra":{"asuransi":false,"packingKayu":"TOLAK","rincian":[{"nama":"Kain","qty":1}],"ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":true,"caraBayar":"TRANSFER"}}'::jsonb);
    PERFORM set_config('t.r'||k, r->>'id', false);
  END LOOP;
END $$;
-- resi 3 ditandai FCL langsung: tidak boleh masuk manifest yang menuju hub
DO $$ BEGIN PERFORM public.resi_set_fcl(current_setting('t.r3')::uuid); END $$;
RESET ROLE;
UPDATE branches_partners SET transit_hub_id = current_setting('t.mk')::uuid WHERE id = current_setting('t.tl')::uuid;
UPDATE shipments SET status = 'SORTED_INVOICED', origin_qc_status = 'LOLOS' WHERE id IN (current_setting('t.r1')::uuid, current_setting('t.r2')::uuid, current_setting('t.r3')::uuid);
SELECT set_config('t.n3', (SELECT resi_no FROM shipments WHERE id = current_setting('t.r3')::uuid), false);
SELECT t.as_user(current_setting('t.kj')::uuid);
DO $$ DECLARE m jsonb; BEGIN
  m := public.manifest_create('MKS', 'LAUT');
  PERFORM t.fails(format('SELECT public.manifest_add(%L::uuid, %L)', m->>'id', current_setting('t.n3')), '');
END $$;
RESET ROLE;
-- resi 1 dan 2 tiba dan dibongkar di Makassar enam hari lalu
UPDATE shipments SET dest_id = current_setting('t.mk')::uuid, final_dest_id = current_setting('t.tl')::uuid, status = 'AT_DEST_HUB' WHERE id IN (current_setting('t.r1')::uuid, current_setting('t.r2')::uuid);
INSERT INTO tracking_logs(shipment_id, status, location, user_id, server_ts)
SELECT x::uuid, 'AT_DEST_HUB', (SELECT name FROM branches_partners WHERE id = current_setting('t.mk')::uuid), current_setting('t.hm')::uuid, now() - interval '6 days'
FROM unnest(ARRAY[current_setting('t.r1'), current_setting('t.r2')]) x;
UPDATE shipments SET qc_status = 'LOLOS' WHERE id IN (current_setting('t.r1')::uuid, current_setting('t.r2')::uuid);
SELECT t.as_user(current_setting('t.hm')::uuid);
SELECT t.bayar();  -- 228: lunas dulu sebelum barang keluar
DO $$ DECLARE l jsonb; a jsonb; BEGIN
  l := public.sortir_list();
  ASSERT (l->>'hub')::boolean AND jsonb_array_length(l->'resi') >= 2, 'antrean sortir berisi dua resi: ' || l::text;
  a := public.sortir_tertahan();
  ASSERT (a->>'merah')::int >= 2, 'barang 6 hari tercatat merah: ' || a::text;
  PERFORM t.fails(format('SELECT public.sortir_kirim(ARRAY[%L::uuid], ''ARMADA'', NULL)', current_setting('t.r1')), 'driver');
  PERFORM public.sortir_kirim(ARRAY[current_setting('t.r1')::uuid], 'ARMADA', current_setting('t.dr')::uuid);
  PERFORM public.sortir_kirim(ARRAY[current_setting('t.r2')::uuid], 'MV');
  PERFORM t.fails(format('SELECT public.sortir_kirim(ARRAY[%L::uuid], ''MV'')', current_setting('t.r2')), 'sudah disortir');
  PERFORM public.sortir_batal(current_setting('t.r2')::uuid);
  PERFORM public.sortir_kirim(ARRAY[current_setting('t.r2')::uuid], 'MV');
  ASSERT (public.sortir_tertahan()->>'merah')::int >= 1, 'umur barang tidak kembali nol setelah diserahkan ke MV';
END $$;
-- driver melihat tugas antar lalu menutup dengan foto dan tanda tangan
SELECT t.as_user(current_setting('t.dr')::uuid);
DO $$ DECLARE d jsonb; BEGIN
  d := public.driver_tugas();
  ASSERT EXISTS (SELECT 1 FROM jsonb_array_elements(d->'antar') x WHERE x->>'id' = current_setting('t.r1')), 'resi sortir muncul di tugas antar: ' || d::text;
  PERFORM public.record_pod(current_setting('t.r1')::uuid, 'Penerima SO 1', 'data:image/jpeg;base64,/9j/4AAQSkZJRg==', 'data:image/png;base64,' || repeat('A', 500), NULL, NULL, NULL, 'BAIK');
END $$;
-- MV Makassar memilih vendor truk dan menutup
SELECT t.as_user(current_setting('t.mm')::uuid);
DO $$ DECLARE q jsonb; a jsonb; BEGIN
  q := public.sortir_mv_antrean();
  ASSERT EXISTS (SELECT 1 FROM jsonb_array_elements(q) x WHERE x->>'id' = current_setting('t.r2') AND x->>'allocId' IS NULL), 'antrean MV: ' || q::text;
  a := public.mv_alloc_add_leg(current_setting('t.r2')::uuid, current_setting('t.vk')::uuid, false, 'Antar dari hub');
  PERFORM set_config('t.al', a->>'id', false);
  PERFORM public.mv_sj_serah(current_setting('t.al')::uuid, 'Sopir Truk');
  PERFORM public.mv_selesai_terima(current_setting('t.al')::uuid, 'Penerima SO 2', 'data:image/jpeg;base64,/9j/4AAQSkZJRg==', NULL);
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM shipments WHERE id IN (current_setting('t.r1')::uuid, current_setting('t.r2')::uuid) AND status = 'DELIVERED') = 2, 'dua resi selesai';
  ASSERT (SELECT final_dest_id IS NULL AND dest_id = current_setting('t.tl')::uuid FROM shipments WHERE id = current_setting('t.r3')::uuid), 'FCL tetap langsung ke tujuan';
END $$;
UPDATE branches_partners SET transit_hub_id = NULL WHERE id = current_setting('t.tl')::uuid;
SELECT 'SORTIR HUB LOLOS' AS hasil;
