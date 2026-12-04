\set ON_ERROR_STOP on
-- 097: peringatan keterlambatan: resi di perjalanan yang ETA manifestnya sudah lewat.
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');   -- kasir Jakarta
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Telat A','0811','Penerima Telat','0822','Makassar',2,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.ta', a->>'id', false);
  ASSERT jsonb_array_length(public.shipment_late_list()) = 0, 'belum ada manifest, belum terlambat';
END $$;
RESET ROLE;
DO $$ DECLARE s public.shipments; mid uuid; BEGIN
  SELECT * INTO s FROM public.shipments WHERE id = current_setting('t.ta')::uuid;
  INSERT INTO public.manifests(type, origin_id, dest_id, status, code, mode, eta)
  VALUES ('MASTER', s.origin_id, s.dest_id, 'IN_TRANSIT', 'M-TELAT-1', 'LAUT', now() + interval '2 days') RETURNING id INTO mid;
  UPDATE public.shipments SET manifest_id = mid, status = 'IN_TRANSIT_SEA' WHERE id = s.id;
  PERFORM set_config('t.tm', mid::text, false);
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ BEGIN ASSERT jsonb_array_length(public.shipment_late_list()) = 0, 'ETA masih ke depan: tidak terlambat'; END $$;
RESET ROLE;
UPDATE public.manifests SET eta = now() - interval '3 days 2 hours' WHERE id = current_setting('t.tm')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE r jsonb; BEGIN
  r := public.shipment_late_list();
  ASSERT jsonb_array_length(r) = 1, 'satu resi terlambat';
  ASSERT (r->0->>'telatHari')::int = 4, 'telat dibulatkan ke atas menjadi 4 hari';
  ASSERT r->0->>'manifest' = 'M-TELAT-1', 'kode manifest ikut';
END $$;
RESET ROLE;
UPDATE public.shipments SET status = 'DELIVERED' WHERE id = current_setting('t.ta')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ BEGIN ASSERT jsonb_array_length(public.shipment_late_list()) = 0, 'resi terkirim tidak lagi terlambat'; END $$;
SELECT t.as_anon();
SELECT t.fails($$select public.shipment_late_list()$$, 'permission denied');
\echo 'PERINGATAN TERLAMBAT LOLOS'
