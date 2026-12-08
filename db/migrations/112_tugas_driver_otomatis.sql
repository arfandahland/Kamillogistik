-- 112: Tugas Driver otomatis dari resi.
--  * Resi baru dengan cara masuk "dijemput" (PICKUP) langsung menjadi tugas jemput bagi semua driver cabang pengirim, tanpa penugasan manual.
--  * Driver boleh "mengambil" tugas supaya dua driver tidak menjemput barang yang sama (kolom pickup_driver_id, boleh dilepas lagi).
--  * driver_tugas() menyatukan: perlu dijemput, sudah dijemput (antar ke gudang), antar ke penerima, dan serah terima yang menunggu.
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS pickup_driver_id uuid REFERENCES public.users(id);
CREATE INDEX IF NOT EXISTS shipments_pickup_driver ON public.shipments(pickup_driver_id) WHERE pickup_driver_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.driver_tugas() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE me uuid := auth.uid(); b uuid := public.my_branch();
BEGIN
  PERFORM public.require_role(ARRAY['DRIVER']);
  RETURN jsonb_build_object(
    'jemput', coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x."jadwal" NULLS LAST, x."dibuat") FROM (
      SELECT s.id, s.resi_no AS "resiNo", s.sender_name AS pengirim, s.sender_phone AS "hpPengirim", s.pickup_address AS alamat,
             s.receiver_name AS penerima, d.city AS tujuan, s.contents AS isi,
             (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id) AS jumlah,
             s.extra->>'jadwalJemput' AS jadwal, s.extra->>'waktuJemput' AS waktu, s.created_at AS dibuat,
             (s.pickup_driver_id = me) AS "saya", (s.extra->>'caraBayar' = 'COD') AS cod
      FROM public.shipments s JOIN public.branches_partners d ON d.id = s.dest_id
      WHERE s.status = 'CREATED' AND s.pickup_type = 'PICKUP' AND s.origin_id = b AND (s.pickup_driver_id IS NULL OR s.pickup_driver_id = me)
      LIMIT 100) x), '[]'::jsonb),
    'keGudang', coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x."dibuat") FROM (
      SELECT s.id, s.resi_no AS "resiNo", s.sender_name AS pengirim, o.city AS asal, s.created_at AS dibuat
      FROM public.shipments s JOIN public.branches_partners o ON o.id = s.origin_id
      WHERE s.status = 'PICKED_UP' AND s.current_holder_user_id = me LIMIT 100) x), '[]'::jsonb),
    'antar', coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x."dibuat") FROM (
      SELECT s.id, s.resi_no AS "resiNo", s.receiver_name AS penerima, s.receiver_phone AS "hpPenerima", s.receiver_address AS alamat,
             (s.extra->>'caraBayar' = 'COD') AS cod, s.created_at AS dibuat
      FROM public.shipments s
      WHERE s.status = 'OUT_FOR_DELIVERY' AND s.current_holder_user_id = me LIMIT 100) x), '[]'::jsonb),
    'menunggu', (SELECT count(*) FROM public.handover_events WHERE to_user_id = me AND state = 'PENDING_ACK'));
END $$;

-- Driver mengambil satu tugas jemput (atau melepasnya kembali ke antrean cabang)
CREATE OR REPLACE FUNCTION public.driver_ambil_jemput(p_id uuid, p_ambil boolean DEFAULT true) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; me uuid := auth.uid();
BEGIN
  PERFORM public.require_role(ARRAY['DRIVER']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR s.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Tugas tidak ditemukan atau bukan dari cabang Anda.'; END IF;
  IF s.status <> 'CREATED' OR s.pickup_type <> 'PICKUP' THEN RAISE EXCEPTION 'Barang ini sudah dijemput atau tidak perlu dijemput.'; END IF;
  IF p_ambil THEN
    IF s.pickup_driver_id IS NOT NULL AND s.pickup_driver_id <> me THEN RAISE EXCEPTION 'Tugas ini sudah diambil driver lain.'; END IF;
    UPDATE public.shipments SET pickup_driver_id = me WHERE id = p_id;
  ELSE
    IF s.pickup_driver_id IS DISTINCT FROM me THEN RAISE EXCEPTION 'Tugas ini bukan milik Anda.'; END IF;
    UPDATE public.shipments SET pickup_driver_id = NULL WHERE id = p_id;
  END IF;
  PERFORM public.log_audit(CASE WHEN p_ambil THEN 'driver_ambil_jemput' ELSE 'driver_lepas_jemput' END, 'shipments', p_id, NULL, NULL);
  RETURN jsonb_build_object('ok', true);
END $$;

REVOKE ALL ON FUNCTION public.driver_tugas(), public.driver_ambil_jemput(uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.driver_tugas(), public.driver_ambil_jemput(uuid, boolean) TO authenticated;
