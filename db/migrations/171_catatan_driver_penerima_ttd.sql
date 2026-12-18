-- 171: Catatan Driver lebih lengkap: data penerima (nama, HP, alamat) dan tanda tangan pengirim sebagai bukti serah barang saat jemput.
-- Fungsi lama (5 argumen) tetap ada; fungsi baru 9 argumen dipakai aplikasi.
ALTER TABLE public.driver_intakes
  ADD COLUMN IF NOT EXISTS receiver_name text CHECK (receiver_name IS NULL OR length(receiver_name) <= 120),
  ADD COLUMN IF NOT EXISTS receiver_phone text CHECK (receiver_phone IS NULL OR length(receiver_phone) <= 30),
  ADD COLUMN IF NOT EXISTS receiver_address text CHECK (receiver_address IS NULL OR length(receiver_address) <= 300),
  ADD COLUMN IF NOT EXISTS sender_signature text;

CREATE OR REPLACE FUNCTION public.driver_intake_create(p_sender text, p_phone text, p_address text, p_note text, p_photo text,
  p_receiver text, p_receiver_phone text, p_receiver_address text, p_signature text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE b uuid := public.my_branch(); iid uuid; c text;
BEGIN
  PERFORM public.require_role(ARRAY['DRIVER']);
  IF b IS NULL THEN RAISE EXCEPTION 'Akun Anda belum terhubung ke cabang.'; END IF;
  IF coalesce(length(trim(p_sender)), 0) < 2 THEN RAISE EXCEPTION 'Isi nama pengirim.'; END IF;
  IF p_photo IS NULL OR p_photo !~ '^data:image/(jpeg|png|webp);base64,' OR length(p_photo) > 2000000 THEN
    RAISE EXCEPTION 'Foto barang wajib dilampirkan.'; END IF;
  IF nullif(p_signature, '') IS NOT NULL AND (p_signature !~ '^data:image/png;base64,' OR length(p_signature) > 400000) THEN
    RAISE EXCEPTION 'Tanda tangan tidak valid. Ulangi tanda tangannya.'; END IF;
  c := 'DR-' || to_char((now() AT TIME ZONE 'Asia/Makassar')::date, 'YYMMDD') || '-' || lpad(nextval('public.driver_intake_seq')::text, 4, '0');
  INSERT INTO public.driver_intakes(code, branch_id, sender_name, sender_phone, address, note, photo, created_by, receiver_name, receiver_phone, receiver_address, sender_signature)
  VALUES (c, b, trim(p_sender), nullif(trim(coalesce(p_phone, '')), ''), nullif(left(trim(coalesce(p_address, '')), 300), ''), nullif(left(trim(coalesce(p_note, '')), 300), ''), p_photo, auth.uid(),
          nullif(left(trim(coalesce(p_receiver, '')), 120), ''), nullif(left(trim(coalesce(p_receiver_phone, '')), 30), ''), nullif(left(trim(coalesce(p_receiver_address, '')), 300), ''), nullif(p_signature, ''))
  RETURNING id INTO iid;
  PERFORM public.log_audit('driver_intake_create', 'driver_intakes', iid, NULL, jsonb_build_object('kode', c));
  RETURN jsonb_build_object('ok', true, 'id', iid, 'code', c);
END $$;

CREATE OR REPLACE FUNCTION public.driver_intake_list(p_status text DEFAULT NULL, p_id uuid DEFAULT NULL, p_photos boolean DEFAULT false) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO '' AS $$
DECLARE r text; b uuid := public.my_branch();
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','OWNER','MITRA_POS','DRIVER']);
  RETURN jsonb_build_object(
    'counts', (SELECT coalesce(jsonb_object_agg(status, n), '{}'::jsonb) FROM (SELECT status, count(*) n FROM public.driver_intakes
               WHERE (r IN ('SUPER_ADMIN','OWNER') OR branch_id = b) AND (r <> 'DRIVER' OR created_by = auth.uid()) GROUP BY status) c),
    'items', coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x."createdAt" DESC) FROM (
      SELECT i.id, i.code, i.sender_name AS pengirim, i.sender_phone AS hp, i.address AS alamat, i.note AS catatan, i.status, i.shipment_id AS "shipmentId",
             (SELECT s.resi_no FROM public.shipments s WHERE s.id = i.shipment_id) AS "resiNo", i.created_at AS "createdAt",
             (SELECT u.full_name FROM public.users u WHERE u.id = i.created_by) AS driver, CASE WHEN p_photos OR p_id IS NOT NULL THEN i.photo END AS foto,
             i.receiver_name AS penerima, i.receiver_phone AS "hpPenerima", i.receiver_address AS "alamatPenerima",
             CASE WHEN p_photos OR p_id IS NOT NULL THEN i.sender_signature END AS ttd
      FROM public.driver_intakes i
      WHERE (r IN ('SUPER_ADMIN','OWNER') OR i.branch_id = b) AND (r <> 'DRIVER' OR i.created_by = auth.uid())
        AND (p_status IS NULL OR i.status = p_status) AND (p_id IS NULL OR i.id = p_id)
      ORDER BY i.created_at DESC LIMIT CASE WHEN p_id IS NULL THEN 100 ELSE 1 END) x), '[]'::jsonb));
END $$;

REVOKE ALL ON FUNCTION public.driver_intake_create(text,text,text,text,text,text,text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.driver_intake_create(text,text,text,text,text,text,text,text,text) TO authenticated;
