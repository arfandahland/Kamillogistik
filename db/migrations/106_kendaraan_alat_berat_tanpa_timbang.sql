-- 106: Kendaraan dan alat berat tidak ditimbang atau diukur Petugas Gudang.
-- Saat resi dibuat dengan kategori KENDARAAN atau ALAT_BERAT, status langsung SORTED_INVOICED (siap kirim) dan unit masuk
-- daftar stok Kepala gudang pengirim. Tagihan diterbitkan Finance Pusat dari data Kasir (biasanya borongan).

CREATE OR REPLACE FUNCTION pg_temp.ganti(p_name text, p_dari text, p_ke text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE n int; d text; o oid;
BEGIN
  SELECT count(*), min(p.oid) INTO n, o FROM pg_proc p WHERE p.proname = p_name AND p.pronamespace = 'public'::regnamespace;
  IF n <> 1 THEN RAISE EXCEPTION 'Fungsi % ditemukan % kali (harus 1).', p_name, n; END IF;
  d := pg_get_functiondef(o);
  IF position(p_ke IN d) > 0 AND position(p_dari IN d) = 0 THEN RETURN; END IF;
  IF position(p_dari IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', p_name, p_dari; END IF;
  EXECUTE replace(d, p_dari, p_ke);
END $$;

SELECT pg_temp.ganti('create_shipment_full',
  $q$INSERT INTO public.tracking_logs(shipment_id, status, location, user_id) VALUES (sid, 'CREATED', bname, auth.uid());$q$,
  $q$INSERT INTO public.tracking_logs(shipment_id, status, location, user_id) VALUES (sid, 'CREATED', bname, auth.uid());
  IF coalesce(btrim(p_vehicle->>'kategori'), '') IN ('KENDARAAN','ALAT_BERAT') THEN
    UPDATE public.shipments SET status = 'SORTED_INVOICED' WHERE id = sid;
    INSERT INTO public.tracking_logs(shipment_id, status, location, user_id) VALUES (sid, 'SORTED_INVOICED', bname, auth.uid());
    PERFORM public.log_audit('lewati_timbang', 'shipments', sid, NULL, jsonb_build_object('kategori', btrim(p_vehicle->>'kategori')));
  END IF;$q$);
