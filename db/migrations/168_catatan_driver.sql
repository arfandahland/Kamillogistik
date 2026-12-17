-- 168: Catatan sekilas dari Driver ke Kasir. Driver saat jemput hanya mengisi data pengirim dan foto barang; Kasir melengkapi
-- (berat, ukuran, tarif, rute) di form Resi Baru. Tabel hanya diakses lewat fungsi.
CREATE SEQUENCE IF NOT EXISTS public.driver_intake_seq;
CREATE TABLE IF NOT EXISTS public.driver_intakes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  branch_id uuid NOT NULL REFERENCES public.branches_partners(id),
  sender_name text NOT NULL CHECK (length(sender_name) BETWEEN 2 AND 120),
  sender_phone text CHECK (sender_phone IS NULL OR length(sender_phone) <= 30),
  address text CHECK (address IS NULL OR length(address) <= 300),
  note text CHECK (note IS NULL OR length(note) <= 300),
  photo text NOT NULL,
  status text NOT NULL DEFAULT 'BARU' CHECK (status IN ('BARU','DIPROSES','BATAL')),
  shipment_id uuid REFERENCES public.shipments(id) ON DELETE SET NULL,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  handled_at timestamptz
);
ALTER TABLE public.driver_intakes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.driver_intakes FROM PUBLIC, anon, authenticated;
CREATE INDEX IF NOT EXISTS driver_intakes_cabang_status ON public.driver_intakes(branch_id, status, created_at DESC);

CREATE OR REPLACE FUNCTION public.driver_intake_create(p_sender text, p_phone text, p_address text, p_note text, p_photo text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE b uuid := public.my_branch(); iid uuid; c text;
BEGIN
  PERFORM public.require_role(ARRAY['DRIVER']);
  IF b IS NULL THEN RAISE EXCEPTION 'Akun Anda belum terhubung ke cabang.'; END IF;
  IF coalesce(length(trim(p_sender)), 0) < 2 THEN RAISE EXCEPTION 'Isi nama pengirim.'; END IF;
  IF p_photo IS NULL OR p_photo !~ '^data:image/(jpeg|png|webp);base64,' OR length(p_photo) > 2000000 THEN
    RAISE EXCEPTION 'Foto barang wajib dilampirkan.'; END IF;
  c := 'DR-' || to_char((now() AT TIME ZONE 'Asia/Makassar')::date, 'YYMMDD') || '-' || lpad(nextval('public.driver_intake_seq')::text, 4, '0');
  INSERT INTO public.driver_intakes(code, branch_id, sender_name, sender_phone, address, note, photo, created_by)
  VALUES (c, b, trim(p_sender), nullif(trim(coalesce(p_phone, '')), ''), nullif(left(trim(coalesce(p_address, '')), 300), ''), nullif(left(trim(coalesce(p_note, '')), 300), ''), p_photo, auth.uid())
  RETURNING id INTO iid;
  PERFORM public.log_audit('driver_intake_create', 'driver_intakes', iid, NULL, jsonb_build_object('kode', c));
  RETURN jsonb_build_object('ok', true, 'id', iid, 'code', c);
END $$;

-- Daftar: Kasir dan Super Admin/Pemilik melihat semua cabangnya; Driver hanya catatannya sendiri. p_photos=false menghemat data untuk daftar dan hitungan.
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
             (SELECT u.full_name FROM public.users u WHERE u.id = i.created_by) AS driver, CASE WHEN p_photos OR p_id IS NOT NULL THEN i.photo END AS foto
      FROM public.driver_intakes i
      WHERE (r IN ('SUPER_ADMIN','OWNER') OR i.branch_id = b) AND (r <> 'DRIVER' OR i.created_by = auth.uid())
        AND (p_status IS NULL OR i.status = p_status) AND (p_id IS NULL OR i.id = p_id)
      ORDER BY i.created_at DESC LIMIT CASE WHEN p_id IS NULL THEN 100 ELSE 1 END) x), '[]'::jsonb));
END $$;

-- Kasir: hubungkan dengan resi yang sudah dibuat (DIPROSES) atau batalkan (BATAL).
CREATE OR REPLACE FUNCTION public.driver_intake_set(p_id uuid, p_action text, p_shipment uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE r text; b uuid := public.my_branch(); i public.driver_intakes;
BEGIN
  r := public.require_role(ARRAY['MITRA_POS','SUPER_ADMIN']);
  SELECT * INTO i FROM public.driver_intakes WHERE id = p_id AND (r = 'SUPER_ADMIN' OR branch_id = b);
  IF NOT FOUND THEN RAISE EXCEPTION 'Catatan driver tidak ditemukan di cabang Anda.'; END IF;
  IF i.status <> 'BARU' THEN RAISE EXCEPTION 'Catatan ini sudah diproses.'; END IF;
  IF p_action = 'RESI' THEN
    IF p_shipment IS NULL THEN RAISE EXCEPTION 'Resi belum dipilih.'; END IF;
    UPDATE public.driver_intakes SET status = 'DIPROSES', shipment_id = p_shipment, handled_at = now() WHERE id = p_id;
  ELSIF p_action = 'BATAL' THEN
    UPDATE public.driver_intakes SET status = 'BATAL', handled_at = now() WHERE id = p_id;
  ELSE RAISE EXCEPTION 'Aksi tidak dikenal.'; END IF;
  PERFORM public.log_audit('driver_intake_' || lower(p_action), 'driver_intakes', p_id, NULL, jsonb_build_object('resi', p_shipment));
  RETURN jsonb_build_object('ok', true);
END $$;

REVOKE ALL ON FUNCTION public.driver_intake_create(text,text,text,text,text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.driver_intake_list(text,uuid,boolean) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.driver_intake_set(uuid,text,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.driver_intake_create(text,text,text,text,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.driver_intake_list(text,uuid,boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.driver_intake_set(uuid,text,uuid) TO authenticated;
