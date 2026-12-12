-- 156: (1) foto serah terima barang boleh diunggah dari galeri (dengan alasan); hanya kondisi tiba wajib kamera.
-- (2) saat alokasi diselesaikan, surat jalan kembali otomatis muncul (SJ balik) di divisi MV.
-- (3) resi yang diserahkan ke vendor mitra lepas dari tugas driver sendiri.
DO $$ DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.mv_doc_add(uuid,text,text,text,timestamptz,numeric,numeric,text)'::regprocedure);
  IF position($p$IF p_kind IN ('SERAH_BARANG','KONDISI_TIBA') AND p_source = 'UNGGAH' THEN$p$ IN d) = 0 THEN RAISE EXCEPTION 'pola foto tidak ditemukan'; END IF;
  n := replace(d, $p$IF p_kind IN ('SERAH_BARANG','KONDISI_TIBA') AND p_source = 'UNGGAH' THEN$p$, $p$IF p_kind = 'KONDISI_TIBA' AND p_source = 'UNGGAH' THEN$p$);
  n := replace(n, 'Foto serah terima dan kondisi barang wajib diambil langsung dengan kamera.', 'Foto kondisi barang tiba wajib diambil langsung dengan kamera.');
  EXECUTE n;
END $$;

CREATE OR REPLACE FUNCTION public._sj_dari_alokasi() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE hari int := coalesce((SELECT value FROM public.mv_settings WHERE key = 'sj_days'), 14);
BEGIN
  IF NEW.mode = 'DARAT' AND NEW.status = 'BERANGKAT' AND OLD.status IS DISTINCT FROM 'BERANGKAT' THEN
    INSERT INTO public.sj_returns(shipment_id, allocation_id, branch_id) VALUES (NEW.shipment_id, NEW.id, NEW.branch_id) ON CONFLICT (shipment_id) DO NOTHING;
  ELSIF NEW.mode = 'DARAT' AND NEW.status = 'TIBA' AND OLD.status IS DISTINCT FROM 'TIBA' THEN
    INSERT INTO public.sj_returns(shipment_id, allocation_id, branch_id, arrived_at, due_at) VALUES (NEW.shipment_id, NEW.id, NEW.branch_id, now(), now() + make_interval(days => hari))
      ON CONFLICT (shipment_id) DO UPDATE SET arrived_at = now(), due_at = now() + make_interval(days => hari), updated_at = now() WHERE public.sj_returns.arrived_at IS NULL;
  ELSIF NEW.status = 'SELESAI' AND OLD.status IS DISTINCT FROM 'SELESAI' AND (NEW.mode = 'DARAT' OR (NEW.vendor_id IS NOT NULL AND NOT NEW.internal_fleet)) THEN
    -- penyelesaian: surat jalan kembali otomatis muncul di SJ balik (semua moda yang memakai vendor mitra)
    INSERT INTO public.sj_returns(shipment_id, allocation_id, branch_id, arrived_at, due_at) VALUES (NEW.shipment_id, NEW.id, NEW.branch_id, now(), now() + make_interval(days => hari))
      ON CONFLICT (shipment_id) DO UPDATE SET arrived_at = coalesce(public.sj_returns.arrived_at, now()), due_at = coalesce(public.sj_returns.due_at, now() + make_interval(days => hari)), updated_at = now();
  END IF;
  RETURN NEW;
END $$;
-- isi yang sudah selesai sebelumnya
INSERT INTO public.sj_returns(shipment_id, allocation_id, branch_id, arrived_at, due_at)
SELECT a.shipment_id, a.id, a.branch_id, now(), now() + interval '14 days' FROM public.shipment_allocations a
WHERE a.status = 'SELESAI' AND (a.mode = 'DARAT' OR (a.vendor_id IS NOT NULL AND NOT a.internal_fleet)) ON CONFLICT (shipment_id) DO NOTHING;

-- driver: resi yang sudah diserahkan ke vendor mitra bukan tanggung jawab driver
DO $$ DECLARE d text; n text; ex text := $p$ AND NOT EXISTS (SELECT 1 FROM public.shipment_allocations al WHERE al.shipment_id = s.id AND al.vendor_id IS NOT NULL AND NOT al.internal_fleet)$p$;
BEGIN
  d := pg_get_functiondef('public.driver_tugas()'::regprocedure);
  IF position($p$AND (s.pickup_driver_id IS NULL OR s.pickup_driver_id = me)$p$ IN d) = 0 OR position($p$s.status = 'PICKED_UP' AND s.current_holder_user_id = me$p$ IN d) = 0 OR position($p$s.status = 'OUT_FOR_DELIVERY' AND s.current_holder_user_id = me$p$ IN d) = 0 THEN RAISE EXCEPTION 'pola driver_tugas tidak ditemukan'; END IF;
  n := replace(d, $p$AND (s.pickup_driver_id IS NULL OR s.pickup_driver_id = me)$p$, $p$AND (s.pickup_driver_id IS NULL OR s.pickup_driver_id = me)$p$ || ex);
  n := replace(n, $p$s.status = 'PICKED_UP' AND s.current_holder_user_id = me$p$, $p$s.status = 'PICKED_UP' AND s.current_holder_user_id = me$p$ || ex);
  n := replace(n, $p$s.status = 'OUT_FOR_DELIVERY' AND s.current_holder_user_id = me$p$, $p$s.status = 'OUT_FOR_DELIVERY' AND s.current_holder_user_id = me$p$ || ex);
  EXECUTE n;
END $$;
