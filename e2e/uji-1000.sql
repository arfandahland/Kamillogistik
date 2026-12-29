-- UJI 1000 RESI: hanya lewat fungsi aplikasi, di database uji hasil e2e/setup.sh. Tiap panggilan dicatat waktu dan galatnya.
-- Jalankan sekali pada database baru:  su postgres -c "psql -d $(cat e2e/.dbname) -v ON_ERROR_STOP=1 -f e2e/uji-1000.sql"
\set ON_ERROR_STOP on
CREATE TABLE public.uji_log(fn text, ms numeric, galat text);
CREATE FUNCTION public.uji(p_user text, p_fn text, p_sql text) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE t0 timestamptz := clock_timestamp(); r jsonb;
BEGIN
  PERFORM set_config('request.jwt.claim.sub', (SELECT id::text FROM public.users WHERE email = p_user), false);
  BEGIN EXECUTE 'SELECT to_jsonb(' || p_sql || ')' INTO r;
  EXCEPTION WHEN OTHERS THEN INSERT INTO public.uji_log VALUES (p_fn, extract(epoch from clock_timestamp() - t0) * 1000, SQLERRM); RETURN NULL; END;
  INSERT INTO public.uji_log VALUES (p_fn, extract(epoch from clock_timestamp() - t0) * 1000, NULL);
  RETURN r;
END $$;

DO $$
DECLARE jkt uuid; mks uuid; x record;
BEGIN
  SELECT id INTO jkt FROM public.branches_partners WHERE code = 'JKT';
  SELECT id INTO mks FROM public.branches_partners WHERE code = 'MKS';
  FOR x IN SELECT * FROM (VALUES ('picj@uji.id','DEPO',jkt),('picm@uji.id','DEPO',mks),('hubm@uji.id','HUB_MANAGER',mks),('drvm@uji.id','DRIVER',mks),('fin@uji.id','FINANCE',NULL::uuid)) v(email, peran, cabang) LOOP
    IF NOT EXISTS (SELECT 1 FROM public.users WHERE email = x.email) THEN
      PERFORM public.uji('owner@uji.id', 'owner_create_staff', format('public.owner_create_staff(%L,%L,%L,%L,%L)', x.email, 'Uji ' || split_part(x.email,'@',1), x.peran, x.cabang, 'Test1234'));
    END IF;
  END LOOP;
  UPDATE public.employee_profiles SET depo_jenis = 'KONTAINER' WHERE role = 'DEPO';
  INSERT INTO public.companies(name, npwp, alamat_pajak, top_days) SELECT 'PT Uji Pelanggan ' || g, lpad((1000000000000000 + g)::text, 16, '0'), 'Jalan Industri ' || g || ', Jakarta', (ARRAY[0,7,14,30,14])[g] FROM generate_series(1,5) g;
END $$;

DO $$
DECLARE i int; r jsonb; sid uuid; koli int; berat numeric; ppn boolean; pt uuid; total bigint; mid uuid; m int; resi text; ids uuid[]; codes text[]; kl int[];
        area jsonb := '{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Masale","code":"73.71.11.1001"}';
        mks uuid := (SELECT id FROM public.branches_partners WHERE code = 'MKS');
BEGIN
  FOR m IN 1..20 LOOP
    r := public.uji('kasir@uji.id', 'manifest_create', format($q$public.manifest_create('MKS','LAUT','MSKU%s','KM Uji %s', now() + interval '1 day', now() + interval '6 days', 'uji 1000')$q$, lpad(m::text,7,'0'), m));
    mid := (r->>'id')::uuid; codes := '{}'; kl := '{}';
    FOR i IN (m-1)*50+1 .. m*50 LOOP
      koli := 1 + (i % 3); berat := 5 + (i % 40); ppn := (i % 10) < 3;
      pt := CASE WHEN i % 4 = 0 THEN (SELECT id FROM public.companies WHERE name = 'PT Uji Pelanggan ' || (1 + i % 5)) END;
      r := public.uji('kasir@uji.id', 'create_shipment_full', format('public.create_shipment_full(%L,%L,%L,%L,%L,%L,%L,%L,%s,NULL,%L,%L,NULL,%L,NULL,%L)',
        mks, 'LAUT', 'Pengirim ' || i, '0812' || lpad(i::text, 8, '0'), 'Penerima ' || i, '0813' || lpad(i::text, 8, '0'), 'Jalan Uji nomor ' || i, area, koli, gen_random_uuid(), 'DROPOFF', pt,
        jsonb_build_object('extra', jsonb_build_object('packingKayu','TIDAK_PERLU','ketentuanSetuju',true,'ketentuanVer',1,'caraBayar', CASE WHEN i % 2 = 0 THEN 'TUNAI' ELSE 'TRANSFER' END,'asuransi',false,'jenisKapal','KONTAINER','tipePelanggan', CASE WHEN pt IS NULL THEN 'RETAIL' ELSE 'KORPORAT' END,'suratJalanKembali', false), 'contents', (ARRAY['Pakaian','Suku cadang','Elektronik','Makanan kering','Perabot'])[1 + i % 5], 'declaredValue', (100000 * (1 + i % 50))::text)));
      CONTINUE WHEN r IS NULL;
      sid := (r->>'id')::uuid; resi := r->>'resiNo';
      PERFORM public.uji('kasir@uji.id', 'resi_set_sumber', format('public.resi_set_sumber(%L,%L,NULL)', sid, (ARRAY['LANGSUNG','OWNER'])[1 + i % 2]));
      IF i % 50 = 0 THEN PERFORM public.uji('kasir@uji.id', 'shipment_cancel', format('public.shipment_cancel(%L,%L)', sid, 'Uji pembatalan')); CONTINUE; END IF;
      PERFORM public.uji('gudang@uji.id', 'record_inspection', format('public.record_inspection(%L,%L,%L,%L,%L,NULL,%L)', sid, 'ORIGIN_HUB', 'barang uji', 'KARDUS', '["BAIK"]', '["data:image/jpeg;base64,AAAA"]'));
      PERFORM public.uji('gudang@uji.id', 'advance_shipment', format('public.advance_shipment(%L,%L)', sid, 'AT_ORIGIN_HUB'));
      PERFORM public.uji('gudang@uji.id', 'measure_shipment', format('public.measure_shipment(%L,%L)', sid, (SELECT jsonb_agg(jsonb_build_object('weightKg', berat)) FROM generate_series(1,koli))));
      r := public.uji('kasir@uji.id', 'resi_set_tagihan', format('public.resi_set_tagihan(%L,%L,%L,%s,%L,%L)', sid, 'KG', 'TERBESAR', 2500 + (i % 8) * 250, '[]', ppn));
      total := (r->>'total')::bigint;
      IF total IS NOT NULL AND i % 4 <> 0 THEN
        PERFORM public.uji('kasir@uji.id', 'kasir_catat_bayar', format('public.kasir_catat_bayar(%L,%L,%s,%L,%L)', sid, (ARRAY['TUNAI','TRANSFER'])[1 + i % 2], total, 'REF-' || i, 'uji'));
      END IF;
      PERFORM public.uji('kasir@uji.id', 'manifest_add', format('public.manifest_add(%L,%L)', mid, resi));
      codes := codes || resi; kl := kl || koli;
    END LOOP;
    CONTINUE WHEN m = 20;  -- manifest ke-20 tetap terbuka
    PERFORM public.uji('kasir@uji.id', 'manifest_seal', format('public.manifest_seal(%L,%L)', mid, 'SEG-' || m));
    CONTINUE WHEN m = 19;  -- tersegel, belum diserahkan
    PERFORM public.uji('ops@uji.id', 'ops_serah_manifest', format('public.ops_serah_manifest(%L,%L)', mid, (SELECT id FROM public.users WHERE email = 'picj@uji.id')));
    PERFORM public.uji('ops@uji.id', 'ops_tugaskan_driver', format('public.ops_tugaskan_driver(%L,%L)', mid, (SELECT id FROM public.users WHERE email = 'kurir@uji.id')));
    PERFORM public.uji('picj@uji.id', 'pic_terima_manifest', format('public.pic_terima_manifest(%L,NULL,%L)', mid, 'Muatan lengkap, segel utuh'));
    PERFORM public.uji('picj@uji.id', 'pic_sortir_semua', format('public.pic_sortir_semua(%L,%L)', mid, 'Uji beban seribu resi'));
    PERFORM public.uji('picj@uji.id', 'pic_kunci_kontainer', format('public.pic_kunci_kontainer(%L,%L,%L,NULL)', mid, 'MSKU' || lpad(m::text,7,'0'), 'SEG-' || m));
    PERFORM public.uji('picj@uji.id', 'manifest_depart', format('public.manifest_depart(%L,%L,now(),now() + interval ''5 days'',true)', mid, 'KM Uji ' || m));
    CONTINUE WHEN m >= 17; -- 17 dan 18 masih berlayar
    PERFORM public.uji('picm@uji.id', 'manifest_arrive', format('public.manifest_arrive(%L)', mid));
    FOR i IN 1..coalesce(array_length(codes,1),0) LOOP
      IF kl[i] > 1 THEN PERFORM public.uji('picm@uji.id', 'manifest_unload_resi', format('public.manifest_unload_resi(%L,%L,%s)', mid, codes[i], kl[i]));
      ELSE PERFORM public.uji('picm@uji.id', 'manifest_scan_unload', format('public.manifest_scan_unload(%L,%L)', mid, codes[i])); END IF;
    END LOOP;
    PERFORM public.uji('picm@uji.id', 'manifest_finish_unload', format('public.manifest_finish_unload(%L)', mid));
    CONTINUE WHEN m = 16;  -- sudah dibongkar, belum diterima gudang
    PERFORM public.uji('hubm@uji.id', 'manifest_set_driver_tujuan', format('public.manifest_set_driver_tujuan(%L,%L)', mid, (SELECT id FROM public.users WHERE email = 'drvm@uji.id')));
    FOR i IN 1..coalesce(array_length(codes,1),0) LOOP
      IF kl[i] > 1 THEN PERFORM public.uji('hubm@uji.id', 'manifest_gudang_hitung', format('public.manifest_gudang_hitung(%L,%L,%s)', mid, codes[i], kl[i]));
      ELSE PERFORM public.uji('hubm@uji.id', 'manifest_gudang_scan', format('public.manifest_gudang_scan(%L,%L)', mid, codes[i])); END IF;
    END LOOP;
    PERFORM public.uji('hubm@uji.id', 'manifest_gudang_terima', format('public.manifest_gudang_terima(%L)', mid));
    CONTINUE WHEN m = 15;  -- di gudang tujuan, belum diantar
    FOR i IN 1..coalesce(array_length(codes,1),0) LOOP
      SELECT id INTO sid FROM public.shipments WHERE resi_no = codes[i];
      r := public.uji('hubm@uji.id', 'start_handover', format('public.start_handover(%L,%L)', sid, (SELECT id FROM public.users WHERE email = 'drvm@uji.id')));
      CONTINUE WHEN r IS NULL;
      PERFORM public.uji('drvm@uji.id', 'accept_handover', format('public.accept_handover(%L)', r->>'id'));
      PERFORM public.uji('drvm@uji.id', 'advance_shipment', format('public.advance_shipment(%L,%L)', sid, 'OUT_FOR_DELIVERY'));
      PERFORM public.uji('drvm@uji.id', 'record_pod', format('public.record_pod(%L,%L,%L,%L,-5.14,119.41,NULL,%L)', sid, 'Penerima ' || i, 'data:image/jpeg;base64,' || repeat('A', 2000), 'data:image/png;base64,' || repeat('B', 1000), 'BAIK'));
    END LOOP;
  END LOOP;
END $$;
SELECT fn AS fungsi, count(*) AS dipanggil, count(galat) AS ditolak, round(avg(ms),1) AS rata_ms, round((percentile_cont(0.95) WITHIN GROUP (ORDER BY ms))::numeric,1) AS p95_ms, round(max(ms),1) AS maks_ms FROM public.uji_log GROUP BY fn ORDER BY min(ctid);
SELECT fn, left(galat,140) AS alasan, count(*) FROM public.uji_log WHERE galat IS NOT NULL GROUP BY 1,2 ORDER BY 3 DESC LIMIT 25;
SELECT status::text, count(*) FROM public.shipments GROUP BY 1 ORDER BY 1;
