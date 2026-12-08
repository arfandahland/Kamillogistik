\set ON_ERROR_STOP on
-- 107: resi terusan (Jakarta → Makassar → kota akhir) bernomor baru, tertaut ke resi induk.
RESET ROLE;
SELECT set_config('t.jkt', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false),
       set_config('t.mks', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false),
       set_config('t.akhir', (SELECT id::text FROM public.branches_partners WHERE type='MITRA' AND status='ACTIVE' ORDER BY name LIMIT 1), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.kj2', (public.owner_create_staff('kasir.rt.jkt@uji.id','Kasir RT Jakarta','MITRA_POS',current_setting('t.jkt')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.km2', (public.owner_create_staff('kasir.rt.mks@uji.id','Kasir RT Makassar','MITRA_POS',current_setting('t.mks')::uuid,'Sandi1234'))->>'userId', false);
END $$;
SELECT t.as_user(current_setting('t.kj2')::uuid);
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment_full(current_setting('t.mks')::uuid,'LAUT','Pengirim RT','0811','Penerima RT','0822','Jl. Pettarani No. 9, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb,2,NULL,NULL,'DROPOFF',NULL,NULL,NULL,
    '{"contents":"Mebel","extra":{"asuransi":false,"packingKayu":"TIDAK_PERLU","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
  PERFORM set_config('t.ri', a->>'id', false);
END $$;
RESET ROLE;
UPDATE public.shipments SET status = 'AT_DEST_HUB' WHERE id = current_setting('t.ri')::uuid;
-- Hanya cabang tempat barang berada, dan hanya setelah barang tiba
SELECT t.as_user(current_setting('t.kj2')::uuid);
SELECT t.fails($$select public.shipment_forward_child(current_setting('t.ri')::uuid, current_setting('t.akhir')::uuid, 'DARAT', 50000)$$, 'tempat barang berada');
SELECT t.as_user(current_setting('t.km2')::uuid);
SELECT t.fails($$select public.shipment_forward_child(current_setting('t.ri')::uuid, current_setting('t.mks')::uuid, 'DARAT', 0)$$, 'berbeda');
SELECT t.fails($$select public.shipment_forward_child(current_setting('t.ri')::uuid, current_setting('t.akhir')::uuid, 'KERETA', 0)$$, 'jalur');
SELECT t.fails($$select public.shipment_forward_child(current_setting('t.ri')::uuid, current_setting('t.akhir')::uuid, 'DARAT', -5)$$, 'Biaya');
DO $$ BEGIN PERFORM set_config('t.rc', (public.shipment_forward_child(current_setting('t.ri')::uuid, current_setting('t.akhir')::uuid, 'DARAT', 75000, 'lewat travel'))->>'id', false); END $$;
RESET ROLE;
DO $$ DECLARE r jsonb := jsonb_build_object('id', current_setting('t.rc')); c public.shipments; p public.shipments; BEGIN
  SELECT * INTO c FROM public.shipments WHERE id = (r->>'id')::uuid;
  SELECT * INTO p FROM public.shipments WHERE id = current_setting('t.ri')::uuid;
  ASSERT c.resi_no <> p.resi_no AND c.resi_no LIKE 'KML-%' AND right(c.resi_no, 2) = public.resi_check(left(c.resi_no, length(c.resi_no) - 3)), 'nomor resi baru dan sah: ' || c.resi_no;
  ASSERT c.parent_id = p.id AND c.forward_fee = 75000 AND c.origin_id = p.dest_id AND c.dest_id = current_setting('t.akhir')::uuid, 'tertaut ke induk, biaya tercatat';
  ASSERT c.status = 'SORTED_INVOICED' AND c.extra->>'terusanDari' = p.resi_no, 'siap dimuat, menyebut induk';
  ASSERT p.closed_at IS NOT NULL AND p.close_note LIKE '%' || c.resi_no || '%', 'induk ditutup dengan nomor terusan';
  ASSERT (SELECT count(*) FROM public.shipment_items WHERE shipment_id = c.id) = 2, 'jumlah koli ikut';
END $$;
SELECT t.as_user(current_setting('t.km2')::uuid);
SELECT t.fails($$select public.shipment_forward_child(current_setting('t.ri')::uuid, current_setting('t.akhir')::uuid, 'DARAT', 0)$$, 'tiba');
RESET ROLE;
SELECT 'resi_terusan OK' AS hasil;
