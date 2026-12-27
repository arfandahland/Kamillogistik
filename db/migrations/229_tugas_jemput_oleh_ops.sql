-- 229 (keputusan pemilik, Des 2026): tugas jemput ditugaskan Manajer Operasional (peran KEPALA_OPS), tidak diambil sendiri oleh Driver.
-- Menggantikan "Ambil tugas" dari migrasi 112. Tugas yang sudah diambil sebelum migrasi ini tetap milik Driver tersebut.
CREATE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $p$
DECLARE d text; o regprocedure;
BEGIN
  SELECT p.oid::regprocedure INTO o FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = n;
  d := pg_get_functiondef(o);
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', n, a; END IF;
  EXECUTE replace(d, a, b);
END $p$;

-- 1. Driver hanya melihat jemputan yang ditugaskan kepadanya.
SELECT pg_temp._ganti('driver_tugas', $a$AND (s.pickup_driver_id IS NULL OR s.pickup_driver_id = me)$a$, $b$AND s.pickup_driver_id = me$b$);
DROP FUNCTION public.driver_ambil_jemput(uuid, boolean);

-- 2. Driver tidak bisa mencatat "sudah dijemput" untuk barang yang bukan tugasnya.
CREATE FUNCTION public._gate_jemput() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF OLD.status = 'CREATED' AND NEW.status = 'PICKED_UP' AND OLD.pickup_type = 'PICKUP' AND OLD.pickup_driver_id IS DISTINCT FROM auth.uid()
     AND EXISTS (SELECT 1 FROM public.employee_profiles e WHERE e.user_id = auth.uid() AND e.role IN ('DRIVER','CONTAINER_DRIVER')) THEN
    RAISE EXCEPTION 'Tugas jemput ini belum ditugaskan kepada Anda. Minta Kepala Operasional menugaskannya.'; END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public._gate_jemput() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER trg_gate_jemput BEFORE UPDATE OF status ON public.shipments FOR EACH ROW EXECUTE FUNCTION public._gate_jemput();

-- 3. Papan jemput untuk Manajer Operasional.
CREATE FUNCTION public.ops_jemput_papan() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','KEPALA_OPS']);
  b := public.my_branch();
  RETURN jsonb_build_object(
    'jemput', coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY (x."driverId" IS NOT NULL), x."jadwal" NULLS LAST, x."dibuat") FROM (
      SELECT s.id, s.resi_no AS "resiNo", s.sender_name AS pengirim, s.pickup_address AS alamat, o.city AS asal, d.city AS tujuan,
             (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id) AS koli,
             s.extra->>'jadwalJemput' AS jadwal, s.extra->>'waktuJemput' AS waktu, s.created_at AS dibuat,
             s.pickup_driver_id AS "driverId", u.full_name AS "driverNama"
      FROM public.shipments s
      JOIN public.branches_partners o ON o.id = s.origin_id
      JOIN public.branches_partners d ON d.id = s.dest_id
      LEFT JOIN public.users u ON u.id = s.pickup_driver_id
      WHERE s.status = 'CREATED' AND s.pickup_type = 'PICKUP' AND (b IS NULL OR s.origin_id = b)
        AND NOT EXISTS (SELECT 1 FROM public.shipment_allocations al WHERE al.shipment_id = s.id AND al.vendor_id IS NOT NULL AND NOT al.internal_fleet)
      LIMIT 200) x), '[]'::jsonb),
    'driver', coalesce((SELECT jsonb_agg(jsonb_build_object('id', u.id, 'nama', u.full_name, 'cabang', p.city,
        'resi', (SELECT count(*) FROM public.shipments s WHERE s.pickup_driver_id = u.id AND s.status = 'CREATED')) ORDER BY u.full_name)
      FROM public.employee_profiles ep JOIN public.users u ON u.id = ep.user_id LEFT JOIN public.branches_partners p ON p.id = ep.branch_id
      WHERE ep.role = 'DRIVER' AND u.status = 'ACTIVE' AND (b IS NULL OR ep.branch_id = b)), '[]'::jsonb));
END $$;

CREATE FUNCTION public.ops_tugaskan_jemput(p_shipment uuid, p_driver uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; b uuid := public.my_branch(); nama text;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','KEPALA_OPS']);
  SELECT * INTO s FROM public.shipments WHERE id = p_shipment FOR UPDATE;
  IF NOT FOUND OR (b IS NOT NULL AND s.origin_id IS DISTINCT FROM b) THEN RAISE EXCEPTION 'Resi tidak ditemukan atau bukan dari cabang Anda.'; END IF;
  IF s.status <> 'CREATED' OR s.pickup_type <> 'PICKUP' THEN RAISE EXCEPTION 'Barang ini sudah dijemput atau tidak perlu dijemput.'; END IF;
  IF p_driver IS NOT NULL THEN
    SELECT u.full_name INTO nama FROM public.employee_profiles ep JOIN public.users u ON u.id = ep.user_id
      WHERE ep.role = 'DRIVER' AND u.status = 'ACTIVE' AND u.id = p_driver AND ep.branch_id = s.origin_id;
    IF nama IS NULL THEN RAISE EXCEPTION 'Driver tidak ditemukan di cabang asal barang.'; END IF;
  END IF;
  UPDATE public.shipments SET pickup_driver_id = p_driver, updated_at = now() WHERE id = s.id;
  PERFORM public.log_audit('ops_tugaskan_jemput', 'shipments', s.id, NULL, jsonb_build_object('resi', s.resi_no, 'driver', p_driver));
  RETURN jsonb_build_object('ok', true, 'driverNama', nama, 'resi', s.resi_no);
END $$;

REVOKE ALL ON FUNCTION public.ops_jemput_papan(), public.ops_tugaskan_jemput(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ops_jemput_papan(), public.ops_tugaskan_jemput(uuid, uuid) TO authenticated;
