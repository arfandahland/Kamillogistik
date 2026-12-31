\set ON_ERROR_STOP on
-- 259: Driver memuat ke kapal, vendor mengambil di pelabuhan, MV mencatat sampai diterima.
RESET ROLE;
SELECT set_config('t.blp', (SELECT id::text FROM public.branches_partners WHERE code = 'BLP'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment_full(current_setting('t.blp')::uuid,'LAUT','Pengirim BLP','0811','Penerima BLP','0822','Jl. Sudirman No. 1, Balikpapan','{"province":"Kalimantan Timur","regency":"Kota Balikpapan","district":"Balikpapan Kota","village":"Klandasan Ilir","code":"64.71.05.1001"}'::jsonb, 2, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Mesin","extra":{"asuransi":false,"packingKayu":"TIDAK_PERLU","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
  PERFORM set_config('t.blpid', a->>'id', false);
END $$;
RESET ROLE;
DO $$ DECLARE mid uuid; o uuid; drv uuid; mvu uuid; sid uuid := current_setting('t.blpid')::uuid; BEGIN
  SELECT origin_id INTO o FROM public.shipments WHERE id = sid;
  SELECT u.id INTO drv FROM public.users u JOIN public.employee_profiles e ON e.user_id = u.id WHERE e.role = 'DRIVER' AND e.branch_id = o AND u.status = 'ACTIVE' LIMIT 1;
  SELECT u.id INTO mvu FROM public.users u JOIN public.employee_profiles e ON e.user_id = u.id WHERE e.role = 'SUPER_ADMIN' AND u.status = 'ACTIVE' LIMIT 1;
  IF drv IS NULL OR mvu IS NULL THEN RAISE EXCEPTION 'akun uji kurang: driver % super %', drv, mvu; END IF;
  INSERT INTO public.manifests(type, code, origin_id, dest_id, mode, status, driver_user_id) VALUES ('MASTER', 'MF-UJI-BLP', o, current_setting('t.blp')::uuid, 'LAUT', 'OPEN', drv) RETURNING id INTO mid;
  UPDATE public.shipments SET status = 'LOADED', manifest_id = mid WHERE id = sid;
  INSERT INTO public.manifest_items(manifest_id, shipment_item_id) SELECT mid, i.id FROM public.shipment_items i WHERE i.shipment_id = sid;
  PERFORM set_config('t.mid', mid::text, false); PERFORM set_config('t.drv', drv::text, false); PERFORM set_config('t.sa', mvu::text, false);
END $$;
SELECT t.as_user(current_setting('t.drv')::uuid);
SELECT t.fails(format('select public.driver_muat_kapal(%L)', current_setting('t.mid')), 'belum disegel');
SELECT t.fails(format('select public.mv_pelabuhan_list()'), '');
RESET ROLE;
UPDATE public.manifests SET status = 'SEALED' WHERE id = current_setting('t.mid')::uuid;
SELECT t.as_user(current_setting('t.drv')::uuid);
DO $$ DECLARE j jsonb; BEGIN
  j := public.driver_muat_kapal(current_setting('t.mid')::uuid);
  IF (j->>'resi')::int <> 1 THEN RAISE EXCEPTION 'muat: %', j; END IF;
  IF public.driver_manifest_saya()::text LIKE '%MF-UJI-BLP%' THEN RAISE EXCEPTION 'tugas Driver belum selesai'; END IF;
END $$;
SELECT t.as_user(current_setting('t.sa')::uuid);
DO $$ DECLARE sid uuid := current_setting('t.blpid')::uuid; x jsonb; al uuid; BEGIN
  IF NOT public.mv_pelabuhan_list()::text LIKE '%' || sid::text || '%' THEN RAISE EXCEPTION 'resi tidak masuk daftar MV'; END IF;
  PERFORM t.fails(format('select public.mv_pelabuhan_ambil(ARRAY[%L]::uuid[])', sid), 'nama vendor');
  PERFORM t.fails(format('select public.mv_pelabuhan_kabar(%L, %L)', sid, 'Samboja'), 'setelah vendor');
  PERFORM public.mv_pelabuhan_ambil(ARRAY[sid], 'CV Borneo Uji');
  PERFORM public.mv_pelabuhan_kabar(sid, 'Perjalanan ke alamat penerima', 'sopir berangkat');
  SELECT e INTO x FROM jsonb_array_elements(public.mv_pelabuhan_list()) e WHERE e->>'id' = sid::text;
  IF x->>'status' <> 'OUT_FOR_DELIVERY' OR x->>'vendor' <> 'CV Borneo Uji' OR x->>'allocStatus' <> 'BERANGKAT' OR x->>'manifestStatus' <> 'UNLOADED' THEN RAISE EXCEPTION 'status: %', x; END IF;
  al := (x->>'allocId')::uuid;
  PERFORM t.fails(format('select public.mv_selesai_terima(%L, %L, %L)', al, 'Budi', 'data:image/jpeg;base64,/9j/BBBB'), 'belum lunas');
END $$;
RESET ROLE;
UPDATE public.shipments SET lepas_darurat_at = now() WHERE id = current_setting('t.blpid')::uuid;
SELECT t.as_user(current_setting('t.sa')::uuid);
DO $$ DECLARE al uuid; BEGIN
  SELECT (e->>'allocId')::uuid INTO al FROM jsonb_array_elements(public.mv_pelabuhan_list()) e WHERE e->>'id' = current_setting('t.blpid');
  PERFORM public.mv_selesai_terima(al, 'Budi', 'data:image/jpeg;base64,/9j/BBBB');
  IF public.mv_pelabuhan_list()::text LIKE '%' || current_setting('t.blpid') || '%' THEN RAISE EXCEPTION 'resi selesai masih di daftar'; END IF;
END $$;
RESET ROLE;
DO $$ BEGIN
  IF (SELECT status FROM public.shipments WHERE id = current_setting('t.blpid')::uuid) <> 'DELIVERED' THEN RAISE EXCEPTION 'belum DELIVERED'; END IF;
  IF NOT (SELECT (x->>'vendor')::boolean AND (x->>'tanpaCabang')::boolean FROM (SELECT public.public_track_extra(resi_no) AS x FROM public.shipments WHERE id = current_setting('t.blpid')::uuid) q) THEN
    RAISE EXCEPTION 'lacak publik tidak menandai vendor'; END IF;
END $$;
SELECT 'kota_tanpa_gerai lulus' AS hasil;
