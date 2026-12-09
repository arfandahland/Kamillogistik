-- 118: Quick Entry Admin Depo (barang langsung ke depo): nomor kontainer/curah dan foto fisik barang WAJIB
-- sebelum catatan diteruskan ke Kasir. Aturan emas: resi hanya dibuat bila barangnya fisik ada.
ALTER TABLE public.depo_intakes ADD COLUMN IF NOT EXISTS photo text;

DROP FUNCTION IF EXISTS public.depo_intake_create(text, text, text, text, text, text, integer, numeric, text, text);

CREATE OR REPLACE FUNCTION public.depo_intake_create(
  p_sender text, p_sender_phone text, p_receiver text, p_receiver_phone text, p_destination text, p_item text,
  p_qty integer, p_weight numeric, p_container text, p_note text, p_photo text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE b uuid := public.my_branch(); iid uuid; c text;
BEGIN
  PERFORM public.require_role(ARRAY['DEPO']);
  IF b IS NULL THEN RAISE EXCEPTION 'Akun Anda belum terhubung ke depo.'; END IF;
  IF coalesce(length(trim(p_sender)), 0) < 2 THEN RAISE EXCEPTION 'Isi nama pengirim.'; END IF;
  IF coalesce(length(trim(p_item)), 0) < 3 THEN RAISE EXCEPTION 'Isi keterangan barang (minimal 3 huruf).'; END IF;
  IF coalesce(p_qty, 0) < 1 THEN RAISE EXCEPTION 'Jumlah koli minimal 1. Barang fisik harus sudah ada.'; END IF;
  IF coalesce(length(trim(p_container)), 0) < 2 THEN RAISE EXCEPTION 'Isi nomor kontainer atau nama curah tempat barang ini berada.'; END IF;
  IF p_photo IS NULL OR p_photo !~ '^data:image/(jpeg|png|webp);base64,' OR length(p_photo) > 2000000 THEN
    RAISE EXCEPTION 'Foto fisik barang di kontainer atau curah wajib dilampirkan sebelum diteruskan ke Kasir.'; END IF;
  c := 'DI-' || to_char((now() AT TIME ZONE 'Asia/Makassar')::date, 'YYMMDD') || '-' || lpad(nextval('public.depo_intake_seq')::text, 4, '0');
  INSERT INTO public.depo_intakes(code, branch_id, sender_name, sender_phone, receiver_name, receiver_phone, destination, item_desc, qty, weight_kg, container_no, note, photo, created_by)
  VALUES (c, b, trim(p_sender), nullif(trim(coalesce(p_sender_phone, '')), ''), nullif(trim(coalesce(p_receiver, '')), ''), nullif(trim(coalesce(p_receiver_phone, '')), ''),
          nullif(trim(coalesce(p_destination, '')), ''), trim(p_item), p_qty, p_weight, trim(p_container), nullif(trim(coalesce(p_note, '')), ''), p_photo, auth.uid())
  RETURNING id INTO iid;
  PERFORM public.log_audit('depo_intake_create', 'depo_intakes', iid, NULL, jsonb_build_object('kode', c, 'wadah', trim(p_container)));
  RETURN jsonb_build_object('ok', true, 'id', iid, 'code', c);
END $$;

REVOKE ALL ON FUNCTION public.depo_intake_create(text,text,text,text,text,text,integer,numeric,text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.depo_intake_create(text,text,text,text,text,text,integer,numeric,text,text,text) TO authenticated;
