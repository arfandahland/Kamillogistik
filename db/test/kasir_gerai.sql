\set ON_ERROR_STOP on
-- 208: Kasir gerai bisa pengeluaran, inventaris, dan bayar tujuan di gerainya sendiri (tidak di cabang lain).
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.pengeluaran_add((now() AT TIME ZONE 'Asia/Makassar')::date, 'BBM', 150000, 'Bensin gerai', 'HARIAN', NULL);
  PERFORM set_config('t.gp', a->>'id', false);
  PERFORM public.inventaris_add('Printer label gerai', 'PRINTER_SCANNER', 1, 'BAIK', 'Meja kasir', 'Kasir', NULL, (now() AT TIME ZONE 'Asia/Makassar')::date, 1200000, NULL);
END $$;
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM jsonb_array_elements(public.pengeluaran_list((now() AT TIME ZONE 'Asia/Makassar')::date - 1, (now() AT TIME ZONE 'Asia/Makassar')::date)->'items')) >= 1, 'kasir melihat pengeluaran gerainya';
  PERFORM public.bayar_tujuan_list('belum');
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT branch_id FROM pengeluaran WHERE id = current_setting('t.gp')::uuid) = (SELECT p.branch_id FROM public.pengeluaran p WHERE p.id = current_setting('t.gp')::uuid) AND (SELECT code FROM public.branches_partners WHERE id = (SELECT branch_id FROM public.pengeluaran WHERE id = current_setting('t.gp')::uuid)) = 'JKT', 'tercatat di cabang kasir';
END $$;
-- 209: Kasir gerai tujuan membongkar manifest di gerainya; Kasir cabang lain tidak boleh.
RESET ROLE;
SELECT set_config('t.mks3', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.kmk', (public.owner_create_staff('kasir.mks.gerai@uji.id','Kasir Gerai MKS','MITRA_POS',current_setting('t.mks3')::uuid,'Sandi1234'))->>'userId', false);
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim KG','0811','Penerima KG','0822','Makassar',2,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.kgs', a->>'id', false);
END $$;
RESET ROLE;
DO $$ DECLARE mid uuid; BEGIN
  INSERT INTO manifests(origin_id, dest_id, status, mode, code, arrived_at)
  VALUES ((SELECT id FROM branches_partners WHERE code='JKT'), (SELECT id FROM branches_partners WHERE code='MKS'), 'ARRIVED', 'LAUT', 'MNF-TEST-GERAI', now()) RETURNING id INTO mid;
  UPDATE shipments SET manifest_id = mid, status = 'ARRIVED_DEST_PORT' WHERE id = current_setting('t.kgs')::uuid;
  INSERT INTO manifest_items(manifest_id, shipment_item_id) SELECT mid, id FROM shipment_items WHERE shipment_id = current_setting('t.kgs')::uuid;
  PERFORM set_config('t.kgm', mid::text, false);
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.manifest_finish_unload(current_setting('t.kgm')::uuid, 'bukan gerai tujuan')$$, 'bukan untuk gudang Anda');
SELECT t.as_user(current_setting('t.kmk')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.manifest_finish_unload(current_setting('t.kgm')::uuid, 'Kasir gerai bongkar sendiri');
  ASSERT r IS NOT NULL, 'kasir gerai tujuan bisa menyelesaikan bongkar';
END $$;
RESET ROLE;
SELECT 'KASIR GERAI KEUANGAN LOLOS' AS hasil;
