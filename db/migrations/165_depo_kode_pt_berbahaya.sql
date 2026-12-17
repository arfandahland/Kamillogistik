-- 165: Catatan barang langsung ke depo (PIC) memuat kode/nama PT, penanda barang berbahaya, volume (m3) dan berat kontainer sebagai kolom,
-- bukan lagi diselipkan di catatan. PIC Kontainer WAJIB mengisi kode PT (barang kiriman langsung korporat/mitra), PIC Curah opsional.
-- Resi juga menyimpan kodePt dan berbahaya (extra) supaya Kasir bisa melengkapi dari catatan depo.
ALTER TABLE public.depo_intakes
  ADD COLUMN IF NOT EXISTS company_code text CHECK (company_code IS NULL OR length(company_code) <= 60),
  ADD COLUMN IF NOT EXISTS hazmat boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS volume_m3 numeric(10,3) CHECK (volume_m3 IS NULL OR volume_m3 > 0),
  ADD COLUMN IF NOT EXISTS container_weight_kg numeric(12,1) CHECK (container_weight_kg IS NULL OR container_weight_kg > 0);

DROP FUNCTION IF EXISTS public.depo_intake_create(text, text, text, text, text, text, integer, numeric, text, text, text);

CREATE OR REPLACE FUNCTION public.depo_intake_create(
  p_sender text, p_sender_phone text, p_receiver text, p_receiver_phone text, p_destination text, p_item text,
  p_qty integer, p_weight numeric, p_container text, p_note text, p_photo text,
  p_company_code text DEFAULT NULL, p_hazmat boolean DEFAULT false, p_volume numeric DEFAULT NULL, p_container_weight numeric DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE b uuid := public.my_branch(); iid uuid; c text; jenis text;
BEGIN
  PERFORM public.require_role(ARRAY['DEPO']);
  IF b IS NULL THEN RAISE EXCEPTION 'Akun Anda belum terhubung ke depo.'; END IF;
  SELECT e.depo_jenis INTO jenis FROM public.employee_profiles e WHERE e.user_id = auth.uid();
  IF coalesce(length(trim(p_sender)), 0) < 2 THEN RAISE EXCEPTION 'Isi nama pengirim.'; END IF;
  IF coalesce(length(trim(p_item)), 0) < 3 THEN RAISE EXCEPTION 'Isi keterangan barang (minimal 3 huruf).'; END IF;
  IF coalesce(p_qty, 0) < 1 THEN RAISE EXCEPTION 'Jumlah koli minimal 1. Barang fisik harus sudah ada.'; END IF;
  IF coalesce(length(trim(p_container)), 0) < 2 THEN RAISE EXCEPTION 'Isi nomor kontainer atau nama curah tempat barang ini berada.'; END IF;
  IF jenis = 'KONTAINER' AND coalesce(length(trim(p_company_code)), 0) < 2 THEN
    RAISE EXCEPTION 'Isi kode atau nama PT pengirim (misalnya CBN untuk Citra Buana). Kasir memakainya untuk membuat resi.'; END IF;
  IF p_photo IS NULL OR p_photo !~ '^data:image/(jpeg|png|webp);base64,' OR length(p_photo) > 2000000 THEN
    RAISE EXCEPTION 'Foto fisik barang di kontainer atau curah wajib dilampirkan sebelum diteruskan ke Kasir.'; END IF;
  c := 'DI-' || to_char((now() AT TIME ZONE 'Asia/Makassar')::date, 'YYMMDD') || '-' || lpad(nextval('public.depo_intake_seq')::text, 4, '0');
  INSERT INTO public.depo_intakes(code, branch_id, sender_name, sender_phone, receiver_name, receiver_phone, destination, item_desc, qty, weight_kg, container_no, note, photo, created_by,
                                  company_code, hazmat, volume_m3, container_weight_kg)
  VALUES (c, b, trim(p_sender), nullif(trim(coalesce(p_sender_phone, '')), ''), nullif(trim(coalesce(p_receiver, '')), ''), nullif(trim(coalesce(p_receiver_phone, '')), ''),
          nullif(trim(coalesce(p_destination, '')), ''), trim(p_item), p_qty, p_weight, trim(p_container), nullif(trim(coalesce(p_note, '')), ''), p_photo, auth.uid(),
          nullif(upper(left(trim(coalesce(p_company_code, '')), 60)), ''), coalesce(p_hazmat, false), nullif(p_volume, 0), nullif(p_container_weight, 0))
  RETURNING id INTO iid;
  PERFORM public.log_audit('depo_intake_create', 'depo_intakes', iid, NULL, jsonb_build_object('kode', c, 'wadah', trim(p_container), 'pt', nullif(trim(coalesce(p_company_code, '')), ''), 'berbahaya', coalesce(p_hazmat, false)));
  RETURN jsonb_build_object('ok', true, 'id', iid, 'code', c);
END $$;
REVOKE ALL ON FUNCTION public.depo_intake_create(text,text,text,text,text,text,integer,numeric,text,text,text,text,boolean,numeric,numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.depo_intake_create(text,text,text,text,text,text,integer,numeric,text,text,text,text,boolean,numeric,numeric) TO authenticated;

-- Daftar catatan: tambah kodePt, berbahaya, volumeM3, beratKontainer (definisi lain tetap sama dengan migrasi 102).
DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.depo_intake_list(text)'::regprocedure);
  n := replace(d, 'i.container_no AS kontainer,', 'i.container_no AS kontainer, i.company_code AS "kodePt", i.hazmat AS berbahaya, i.volume_m3 AS "volumeM3", i.container_weight_kg AS "beratKontainer",');
  IF n = d THEN RAISE EXCEPTION 'pola depo_intake_list tidak ditemukan'; END IF;
  EXECUTE n;
END $$;

-- Resi menyimpan kodePt dan berbahaya.
DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public._clean_extra'::regproc);
  n := replace(d, '''skema'', CASE', '''kodePt'', nullif(upper(left(btrim(e->>''kodePt''), 40)), ''''), ''berbahaya'', CASE WHEN e->>''berbahaya'' = ''true'' THEN true END, ''skema'', CASE');
  IF n = d THEN RAISE EXCEPTION 'pola _clean_extra tidak ditemukan'; END IF;
  EXECUTE n;
END $$;
