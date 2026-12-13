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
