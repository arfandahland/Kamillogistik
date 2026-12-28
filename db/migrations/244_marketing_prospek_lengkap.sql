-- 244: Marketing (arahan pemilik, 28 Des 2026): sumber media dan kota prospek, prospek terhubung ke resi pertama.
ALTER TABLE public.marketing_prospek ADD COLUMN IF NOT EXISTS sumber text;
ALTER TABLE public.marketing_prospek ADD COLUMN IF NOT EXISTS kota text CHECK (kota IS NULL OR length(kota) <= 60);
ALTER TABLE public.marketing_prospek ADD COLUMN IF NOT EXISTS shipment_id uuid REFERENCES public.shipments(id) ON DELETE SET NULL;

CREATE OR REPLACE FUNCTION public._hp(p text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT regexp_replace(regexp_replace(coalesce(p, ''), '\D', '', 'g'), '^0', '62')
$$;
REVOKE ALL ON FUNCTION public._hp(text) FROM PUBLIC, anon, authenticated;

-- Resi pertama: yang dihubungkan tangan, atau (bila kosong) resi milik marketing ini dengan nomor HP pengirim yang sama.
CREATE OR REPLACE FUNCTION public.prospek_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['MARKETING']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', p.id, 'nama', p.nama, 'hp', p.hp, 'catatan', p.catatan, 'status', p.status, 'sumber', p.sumber, 'kota', p.kota,
      'dibuat', (p.created_at AT TIME ZONE 'Asia/Makassar')::date, 'resiId', r.id, 'resiNo', r.resi_no,
      'tindakLanjut', p.tindak_lanjut, 'terlambat', (p.tindak_lanjut IS NOT NULL AND p.tindak_lanjut < (now() AT TIME ZONE 'Asia/Makassar')::date AND p.status IN ('BARU','DIHUBUNGI','PENAWARAN')))
      ORDER BY (p.status IN ('DEAL','BATAL')), p.tindak_lanjut NULLS LAST, p.created_at DESC)
    FROM (SELECT * FROM public.marketing_prospek WHERE marketing_user_id = auth.uid() ORDER BY created_at DESC LIMIT 500) p
    LEFT JOIN LATERAL (SELECT s.id, s.resi_no FROM public.shipments s
       WHERE s.marketing_user_id = auth.uid() AND s.status::text <> 'CANCELLED'
         AND (s.id = p.shipment_id OR (p.shipment_id IS NULL AND length(public._hp(p.hp)) >= 9 AND public._hp(s.sender_phone) = public._hp(p.hp) AND s.created_at >= p.created_at - interval '1 day'))
       ORDER BY s.created_at LIMIT 1) r ON true), '[]'::jsonb);
END $$;

DROP FUNCTION IF EXISTS public.prospek_simpan(uuid, text, text, text, text, date);
CREATE OR REPLACE FUNCTION public.prospek_simpan(p_id uuid, p_nama text, p_hp text, p_catatan text, p_status text, p_tindak date, p_sumber text DEFAULT NULL, p_kota text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE nid uuid; sm text := nullif(btrim(coalesce(p_sumber, '')), ''); kt text := nullif(left(btrim(coalesce(p_kota, '')), 60), '');
BEGIN
  PERFORM public.require_role(ARRAY['MARKETING']);
  IF length(btrim(coalesce(p_nama, ''))) < 2 THEN RAISE EXCEPTION 'Nama prospek wajib diisi.'; END IF;
  IF coalesce(p_status, 'BARU') NOT IN ('BARU','DIHUBUNGI','PENAWARAN','DEAL','BATAL') THEN RAISE EXCEPTION 'Status tidak dikenal.'; END IF;
  IF sm IS NOT NULL AND sm NOT IN ('GOOGLE_MAPS','INSTAGRAM','FACEBOOK','TIKTOK','MARKETPLACE','WEBSITE','REFERENSI','LAPANGAN','LAINNYA') THEN RAISE EXCEPTION 'Sumber tidak dikenal.'; END IF;
  IF p_id IS NULL THEN
    INSERT INTO public.marketing_prospek(marketing_user_id, nama, hp, catatan, status, tindak_lanjut, sumber, kota)
    VALUES (auth.uid(), btrim(p_nama), nullif(btrim(coalesce(p_hp, '')), ''), nullif(btrim(coalesce(p_catatan, '')), ''), coalesce(p_status, 'BARU'), p_tindak, sm, kt) RETURNING id INTO nid;
  ELSE
    UPDATE public.marketing_prospek SET nama = btrim(p_nama), hp = nullif(btrim(coalesce(p_hp, '')), ''), catatan = nullif(btrim(coalesce(p_catatan, '')), ''),
      status = coalesce(p_status, status), tindak_lanjut = p_tindak, sumber = coalesce(sm, sumber), kota = coalesce(kt, kota), updated_at = now()
    WHERE id = p_id AND marketing_user_id = auth.uid() RETURNING id INTO nid;
    IF nid IS NULL THEN RAISE EXCEPTION 'Prospek tidak ditemukan.'; END IF;
  END IF;
  RETURN jsonb_build_object('ok', true, 'id', nid);
END $$;

CREATE OR REPLACE FUNCTION public.prospek_hubungkan(p_id uuid, p_resi text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s uuid;
BEGIN
  PERFORM public.require_role(ARRAY['MARKETING']);
  SELECT id INTO s FROM public.shipments WHERE upper(resi_no) = upper(btrim(coalesce(p_resi, ''))) AND marketing_user_id = auth.uid() AND status::text <> 'CANCELLED';
  IF s IS NULL THEN RAISE EXCEPTION 'Resi tidak ditemukan di penjualan Anda. Minta Kasir memilih nama Anda pada resi itu.'; END IF;
  UPDATE public.marketing_prospek SET shipment_id = s, status = 'DEAL', updated_at = now() WHERE id = p_id AND marketing_user_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Prospek tidak ditemukan.'; END IF;
  RETURN jsonb_build_object('ok', true);
END $$;

DO $mig$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['prospek_list()','prospek_simpan(uuid,text,text,text,text,date,text,text)','prospek_hubungkan(uuid,text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $mig$;
