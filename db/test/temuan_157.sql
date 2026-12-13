\set ON_ERROR_STOP on
RESET ROLE;
DO $$
BEGIN
  IF has_function_privilege('anon', 'public.login_guard_ok(text)', 'EXECUTE') THEN RAISE EXCEPTION 'login_guard_ok masih bisa dipanggil anonim'; END IF;
  IF NOT has_function_privilege('authenticated', 'public.login_guard_ok(text)', 'EXECUTE') THEN RAISE EXCEPTION 'login_guard_ok harus bisa dipanggil pengguna masuk'; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'shipments_qc_kendala') THEN RAISE EXCEPTION 'penjaga QC kendala tidak ada'; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'manifests_handover_tutup') THEN RAISE EXCEPTION 'penutup serah terima tidak ada'; END IF;
END $$;
-- QC RUSAK lewat jalur mana pun membuka kendala
DO $$
DECLARE s uuid; n int;
BEGIN
  SELECT id INTO s FROM public.shipments WHERE origin_qc_status IS NULL AND status NOT IN ('DELIVERED','CANCELLED') LIMIT 1;
  IF s IS NOT NULL THEN
    UPDATE public.shipments SET origin_qc_status = 'RUSAK', origin_qc_note = 'uji' WHERE id = s;
    SELECT count(*) INTO n FROM public.shipment_issues WHERE shipment_id = s AND kind = 'RUSAK' AND status = 'OPEN';
    IF n <> 1 THEN RAISE EXCEPTION 'QC RUSAK tidak membuka kendala (n=%)', n; END IF;
    DELETE FROM public.shipment_issues WHERE shipment_id = s AND note = 'QC gudang asal: barang rusak - uji';
    UPDATE public.shipments SET origin_qc_status = NULL, origin_qc_note = NULL WHERE id = s;
  END IF;
END $$;
SELECT 'temuan_157 OK';
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = '_hitung_berat_tagih') THEN RAISE EXCEPTION 'fungsi berat tagih tidak ada'; END IF;
  IF pg_get_functiondef('public.gudang_asal_proses'::regproc) NOT LIKE '%_hitung_berat_tagih%' THEN RAISE EXCEPTION 'gudang_asal_proses tidak mengisi berat tagih'; END IF;
  PERFORM public._hitung_berat_tagih(s.id) FROM public.shipments s WHERE s.berat_tagih_kg IS NULL AND s.status <> 'CANCELLED'
    AND EXISTS (SELECT 1 FROM public.shipment_items i WHERE i.shipment_id = s.id)
    AND NOT EXISTS (SELECT 1 FROM public.shipment_items i WHERE i.shipment_id = s.id AND i.weight_kg IS NULL);
  IF EXISTS (SELECT 1 FROM public.shipments s WHERE s.berat_tagih_kg IS NULL AND s.status <> 'CANCELLED' AND EXISTS (SELECT 1 FROM public.shipment_items i WHERE i.shipment_id = s.id) AND NOT EXISTS (SELECT 1 FROM public.shipment_items i WHERE i.shipment_id = s.id AND i.weight_kg IS NULL)) THEN
    RAISE EXCEPTION 'berat tagih tidak terisi oleh fungsi hitung'; END IF;
END $$;
SELECT 'berat_tagih OK';
DO $$ BEGIN
  IF pg_get_functiondef('public.manifest_depart'::regproc) NOT LIKE '%sailing_schedules ss WHERE ss.id = m.schedule_id%' THEN RAISE EXCEPTION 'manifest_depart tidak mengikuti jadwal kapal'; END IF;
END $$;
SELECT 'pengangkut OK';
