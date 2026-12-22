\set ON_ERROR_STOP on
-- 210: manifest fleksibel untuk Sulawesi dan Indonesia Timur (lewat hub Makassar atau langsung ke kota akhir), rute asli dipulihkan saat dikeluarkan.
RESET ROLE;
SELECT set_config('t.tt', (SELECT id::text FROM public.branches_partners WHERE code='TTX'), false), set_config('t.mk', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim MF1','0811','Penerima MF1','0822','Makassar',1,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.f1', a->>'id', false);
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim MF2','0811','Penerima MF2','0822','Makassar',1,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.f2', a->>'id', false);
END $$;
RESET ROLE;
-- f1: tujuan Ternate (hub Makassar). f2: tujuan akhir Ternate lewat Makassar (dest = hub).
UPDATE shipments SET status='SORTED_INVOICED', origin_qc_status='LOLOS', mode='LAUT', dest_id = current_setting('t.tt')::uuid, final_dest_id = NULL WHERE id = current_setting('t.f1')::uuid;
UPDATE shipments SET status='SORTED_INVOICED', origin_qc_status='LOLOS', mode='LAUT', dest_id = current_setting('t.mk')::uuid, final_dest_id = current_setting('t.tt')::uuid WHERE id = current_setting('t.f2')::uuid;
SELECT set_config('t.n1', (SELECT resi_no FROM public.shipments WHERE id = current_setting('t.f1')::uuid), false), set_config('t.n2', (SELECT resi_no FROM public.shipments WHERE id = current_setting('t.f2')::uuid), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE m1 jsonb; m2 jsonb; BEGIN
  m1 := public.manifest_create('MKS', 'LAUT');
  PERFORM set_config('t.m1', m1->>'id', false);
  PERFORM public.manifest_add(current_setting('t.m1')::uuid, current_setting('t.n1'));
  m2 := public.manifest_create('TTX', 'LAUT');
  PERFORM set_config('t.m2', m2->>'id', false);
  PERFORM public.manifest_add(current_setting('t.m2')::uuid, current_setting('t.n2'));
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT dest_id = current_setting('t.mk')::uuid AND final_dest_id = current_setting('t.tt')::uuid AND manifest_id = current_setting('t.m1')::uuid FROM shipments WHERE id = current_setting('t.f1')::uuid), 'lewat hub: dest = Makassar, tujuan akhir Ternate';
  ASSERT (SELECT dest_id = current_setting('t.tt')::uuid AND final_dest_id IS NULL AND manifest_id = current_setting('t.m2')::uuid FROM shipments WHERE id = current_setting('t.f2')::uuid), 'langsung: dest = Ternate';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT public.manifest_remove(current_setting('t.m1')::uuid, current_setting('t.f1')::uuid);
SELECT public.manifest_cancel(current_setting('t.m2')::uuid);
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT dest_id = current_setting('t.tt')::uuid AND final_dest_id IS NULL AND manifest_id IS NULL FROM shipments WHERE id = current_setting('t.f1')::uuid), 'rute asli f1 pulih';
  ASSERT (SELECT dest_id = current_setting('t.mk')::uuid AND final_dest_id = current_setting('t.tt')::uuid AND manifest_id IS NULL FROM shipments WHERE id = current_setting('t.f2')::uuid), 'rute asli f2 pulih';
END $$;
-- kota yang tidak ada hubungannya tetap ditolak
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ BEGIN PERFORM set_config('t.m3', (public.manifest_create('SUB', 'LAUT'))->>'id', false); END $$;
SELECT t.fails($$select public.manifest_add(current_setting('t.m3')::uuid, current_setting('t.n1'))$$, 'bukan tujuan manifest');
RESET ROLE;
SELECT 'MANIFEST FLEKSIBEL LOLOS' AS hasil;
