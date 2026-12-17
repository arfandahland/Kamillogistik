-- 167: (1) batas koli per resi naik dari 100 jadi 1000 (kiriman langsung ke kontainer bisa 500-700 koli);
-- (2) catatan depo per GELOMBANG (nama, jumlah koli, P x L x T cm): total koli dan m3 dihitung server, dasar tagihan di cabang pengirim.
ALTER TABLE public.depo_intakes ADD COLUMN IF NOT EXISTS gelombang jsonb CHECK (gelombang IS NULL OR jsonb_typeof(gelombang) = 'array');

DO $$
DECLARE r record; n text; k int := 0;
BEGIN
  FOR r IN SELECT p.oid, pg_get_functiondef(p.oid) AS d FROM pg_proc p JOIN pg_namespace s ON s.oid = p.pronamespace
           WHERE s.nspname = 'public' AND p.prokind = 'f' AND (pg_get_functiondef(p.oid) LIKE '%p_piece_count > 100%' OR pg_get_functiondef(p.oid) LIKE '%q > 100 THEN RAISE EXCEPTION ''Jumlah tiap baris rincian%')
  LOOP
    n := replace(replace(replace(r.d, 'p_piece_count > 100', 'p_piece_count > 1000'), 'harus 1 sampai 100', 'harus 1 sampai 1000'),
                 'q > 100 THEN RAISE EXCEPTION ''Jumlah tiap baris rincian barang 1 sampai 100.''', 'q > 1000 THEN RAISE EXCEPTION ''Jumlah tiap baris rincian barang 1 sampai 1000.''');
    IF n <> r.d THEN EXECUTE n; k := k + 1; END IF;
  END LOOP;
  IF k = 0 THEN RAISE EXCEPTION 'tidak ada fungsi dengan batas 100 koli'; END IF;
END $$;

DROP FUNCTION IF EXISTS public.depo_intake_create(text,text,text,text,text,text,integer,numeric,text,text,text,text,boolean,numeric,numeric);
CREATE OR REPLACE FUNCTION public.depo_intake_create(
  p_sender text, p_sender_phone text, p_receiver text, p_receiver_phone text, p_destination text, p_item text,
  p_qty integer, p_weight numeric, p_container text, p_note text, p_photo text,
  p_company_code text DEFAULT NULL, p_hazmat boolean DEFAULT false, p_volume numeric DEFAULT NULL, p_container_weight numeric DEFAULT NULL, p_batches jsonb DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE b uuid := public.my_branch(); iid uuid; c text; jenis text; gel jsonb := '[]'::jsonb; x jsonb; gq int; tq int := 0; tm3 numeric := 0; gn text; gp numeric; gl numeric; gt numeric; gb numeric;
BEGIN
  PERFORM public.require_role(ARRAY['DEPO']);
  IF b IS NULL THEN RAISE EXCEPTION 'Akun Anda belum terhubung ke depo.'; END IF;
  SELECT e.depo_jenis INTO jenis FROM public.employee_profiles e WHERE e.user_id = auth.uid();
  IF coalesce(length(trim(p_sender)), 0) < 2 THEN RAISE EXCEPTION 'Isi nama pengirim.'; END IF;
  IF coalesce(length(trim(p_item)), 0) < 3 THEN RAISE EXCEPTION 'Isi keterangan barang (minimal 3 huruf).'; END IF;
  IF p_batches IS NOT NULL AND jsonb_typeof(p_batches) = 'array' AND jsonb_array_length(p_batches) > 0 THEN
    IF jsonb_array_length(p_batches) > 50 THEN RAISE EXCEPTION 'Paling banyak 50 gelombang.'; END IF;
    FOR x IN SELECT * FROM jsonb_array_elements(p_batches) LOOP
      gq := coalesce(nullif(x->>'qty','')::int, 0); gn := left(btrim(coalesce(x->>'nama','')), 60);
      gp := nullif(x->>'p','')::numeric; gl := nullif(x->>'l','')::numeric; gt := nullif(x->>'t','')::numeric; gb := nullif(x->>'berat','')::numeric;
      IF gq < 1 OR gq > 5000 THEN RAISE EXCEPTION 'Jumlah koli tiap gelombang 1 sampai 5000.'; END IF;
      IF gp IS NULL OR gl IS NULL OR gt IS NULL OR gp <= 0 OR gl <= 0 OR gt <= 0 OR gp > 2000 OR gl > 2000 OR gt > 2000 THEN RAISE EXCEPTION 'Isi panjang, lebar, tinggi (cm) tiap gelombang.'; END IF;
      tq := tq + gq; tm3 := tm3 + gq * gp * gl * gt / 1000000.0;
      gel := gel || jsonb_build_object('nama', gn, 'qty', gq, 'p', gp, 'l', gl, 't', gt, 'berat', gb);
    END LOOP;
    IF tq > 100000 THEN RAISE EXCEPTION 'Jumlah koli terlalu besar.'; END IF;
    p_qty := tq; p_volume := round(tm3, 3);
  END IF;
  IF coalesce(p_qty, 0) < 1 THEN RAISE EXCEPTION 'Jumlah koli minimal 1. Barang fisik harus sudah ada.'; END IF;
  IF coalesce(length(trim(p_container)), 0) < 2 THEN RAISE EXCEPTION 'Isi nomor kontainer atau nama curah tempat barang ini berada.'; END IF;
  IF jenis = 'KONTAINER' AND coalesce(length(trim(p_company_code)), 0) < 2 THEN
    RAISE EXCEPTION 'Isi kode atau nama PT pengirim (misalnya CBN untuk Citra Buana). Kasir memakainya untuk membuat resi.'; END IF;
  IF p_photo IS NULL OR p_photo !~ '^data:image/(jpeg|png|webp);base64,' OR length(p_photo) > 2000000 THEN
    RAISE EXCEPTION 'Foto fisik barang di kontainer atau curah wajib dilampirkan sebelum diteruskan ke Kasir.'; END IF;
  c := 'DI-' || to_char((now() AT TIME ZONE 'Asia/Makassar')::date, 'YYMMDD') || '-' || lpad(nextval('public.depo_intake_seq')::text, 4, '0');
  INSERT INTO public.depo_intakes(code, branch_id, sender_name, sender_phone, receiver_name, receiver_phone, destination, item_desc, qty, weight_kg, container_no, note, photo, created_by,
                                  company_code, hazmat, volume_m3, container_weight_kg, gelombang)
  VALUES (c, b, trim(p_sender), nullif(trim(coalesce(p_sender_phone, '')), ''), nullif(trim(coalesce(p_receiver, '')), ''), nullif(trim(coalesce(p_receiver_phone, '')), ''),
          nullif(trim(coalesce(p_destination, '')), ''), trim(p_item), p_qty, p_weight, trim(p_container), nullif(trim(coalesce(p_note, '')), ''), p_photo, auth.uid(),
          nullif(upper(left(trim(coalesce(p_company_code, '')), 60)), ''), coalesce(p_hazmat, false), nullif(p_volume, 0), nullif(p_container_weight, 0), CASE WHEN jsonb_array_length(gel) > 0 THEN gel END)
  RETURNING id INTO iid;
  PERFORM public.log_audit('depo_intake_create', 'depo_intakes', iid, NULL, jsonb_build_object('kode', c, 'wadah', trim(p_container), 'pt', nullif(trim(coalesce(p_company_code, '')), ''), 'berbahaya', coalesce(p_hazmat, false)));
  RETURN jsonb_build_object('ok', true, 'id', iid, 'code', c);
END $$;
REVOKE ALL ON FUNCTION public.depo_intake_create(text,text,text,text,text,text,integer,numeric,text,text,text,text,boolean,numeric,numeric,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.depo_intake_create(text,text,text,text,text,text,integer,numeric,text,text,text,text,boolean,numeric,numeric,jsonb) TO authenticated;

DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.depo_intake_list(text)'::regprocedure);
  n := replace(d, 'i.container_no AS kontainer,', 'i.container_no AS kontainer, i.gelombang AS gelombang,');
  IF n = d THEN RAISE EXCEPTION 'pola depo_intake_list tidak ditemukan'; END IF;
  EXECUTE n;
END $$;
