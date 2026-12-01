-- 094: Daftar harga publik per kelompok tabel (sheet) beserta catatan layanannya, mengikuti PRICE LIST v2.
ALTER TABLE public.price_list ADD COLUMN IF NOT EXISTS sheet text NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS public.price_list_notes (
  origin text NOT NULL CHECK (origin IN ('JKT','MKS','BDG','SUB')),
  sheet text NOT NULL,
  layanan text NOT NULL DEFAULT '',
  lines text[] NOT NULL DEFAULT '{}',
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES public.users(id),
  PRIMARY KEY (origin, sheet)
);
ALTER TABLE public.price_list_notes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.price_list_notes FROM PUBLIC, anon, authenticated;

-- Publik: baris aktif dan catatan per kelompok tabel. Baris: [no, asal, wilayah, kota, tarif, minimal, estimasi, sheet]. Catatan: [asal, sheet, layanan, baris-catatan].
CREATE OR REPLACE FUNCTION public.public_price_list_v2() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object(
    'rows', coalesce((SELECT jsonb_agg(jsonb_build_array(p.no, p.origin, p.region, p.city, p.rate, p.min_kg, p.eta, p.sheet) ORDER BY p.no) FROM public.price_list p WHERE p.active), '[]'::jsonb),
    'notes', coalesce((SELECT jsonb_agg(jsonb_build_array(n.origin, n.sheet, n.layanan, to_jsonb(n.lines)) ORDER BY n.origin, n.sheet) FROM public.price_list_notes n), '[]'::jsonb));
$$;
REVOKE ALL ON FUNCTION public.public_price_list_v2() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_price_list_v2() TO anon, authenticated;

-- Admin: sertakan nama kelompok tabel.
CREATE OR REPLACE FUNCTION public.price_list_admin(p_origin text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', p.id, 'no', p.no, 'origin', p.origin, 'region', p.region, 'sheet', p.sheet, 'city', p.city, 'rate', p.rate, 'minKg', p.min_kg, 'eta', p.eta, 'active', p.active, 'updatedAt', p.updated_at) ORDER BY p.no)
    FROM public.price_list p WHERE p.origin = upper(p_origin)), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.price_list_notes_admin(p_origin text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('sheet', n.sheet, 'layanan', n.layanan, 'lines', to_jsonb(n.lines)) ORDER BY n.sheet) FROM public.price_list_notes n WHERE n.origin = upper(p_origin)), '[]'::jsonb);
END $$;

-- Ubah layanan dan catatan satu kelompok tabel. Hanya Super Admin; tercatat di catatan aktivitas.
CREATE OR REPLACE FUNCTION public.price_list_notes_save(p_origin text, p_sheet text, p_layanan text, p_lines text[]) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE o public.price_list_notes; ln text[];
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN']);
  SELECT * INTO o FROM public.price_list_notes WHERE origin = upper(p_origin) AND sheet = p_sheet FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Kelompok tabel tidak ditemukan.'; END IF;
  IF coalesce(length(btrim(p_layanan)), 0) < 3 OR length(p_layanan) > 120 THEN RAISE EXCEPTION 'Isi nama layanan (3 sampai 120 huruf).'; END IF;
  SELECT coalesce(array_agg(btrim(x)), '{}') INTO ln FROM unnest(coalesce(p_lines, '{}')) x WHERE length(btrim(x)) > 0;
  IF cardinality(ln) > 12 THEN RAISE EXCEPTION 'Maksimal 12 baris catatan.'; END IF;
  IF EXISTS (SELECT 1 FROM unnest(ln) x WHERE length(x) > 240) THEN RAISE EXCEPTION 'Satu baris catatan maksimal 240 huruf.'; END IF;
  UPDATE public.price_list_notes SET layanan = btrim(p_layanan), lines = ln, updated_at = now(), updated_by = auth.uid() WHERE origin = upper(p_origin) AND sheet = p_sheet;
  PERFORM public.log_audit('price_list_notes_save', 'price_list_notes', NULL, jsonb_build_object('asal', o.origin, 'sheet', o.sheet, 'layanan', o.layanan, 'baris', cardinality(o.lines)), jsonb_build_object('layanan', btrim(p_layanan), 'baris', cardinality(ln)));
  RETURN jsonb_build_object('ok', true);
END $$;

-- Tambah kota: kelompok tabel mengikuti wilayah yang sama bila sudah ada.
CREATE OR REPLACE FUNCTION public.price_list_add(p_origin text, p_region text, p_city text, p_rate int, p_min_kg int, p_eta text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE n int; nid uuid; sh text;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN']);
  IF upper(p_origin) NOT IN ('JKT','MKS','BDG','SUB') THEN RAISE EXCEPTION 'Kota asal tidak dikenal.'; END IF;
  IF coalesce(length(btrim(p_city)), 0) < 2 OR coalesce(length(btrim(p_region)), 0) < 2 THEN RAISE EXCEPTION 'Isi wilayah dan kota tujuan.'; END IF;
  IF p_rate IS NULL OR p_rate < 100 OR p_rate > 1000000 THEN RAISE EXCEPTION 'Tarif per kg harus antara Rp100 dan Rp1.000.000.'; END IF;
  IF p_min_kg IS NULL OR p_min_kg < 1 OR p_min_kg > 5000 THEN RAISE EXCEPTION 'Minimal berat harus antara 1 dan 5.000 kg.'; END IF;
  IF coalesce(btrim(p_eta), '') !~ '^\d{1,3}(-\d{1,3})?$' THEN RAISE EXCEPTION 'Estimasi harus berupa angka hari, misalnya 5 atau 4-6.'; END IF;
  IF EXISTS (SELECT 1 FROM public.price_list WHERE origin = upper(p_origin) AND lower(city) = lower(btrim(p_city)) AND lower(region) = lower(btrim(p_region))) THEN RAISE EXCEPTION 'Kota ini sudah ada di wilayah tersebut.'; END IF;
  SELECT coalesce(max(no), 0) + 1 INTO n FROM public.price_list;
  SELECT sheet INTO sh FROM public.price_list WHERE origin = upper(p_origin) AND lower(region) = lower(btrim(p_region)) ORDER BY no LIMIT 1;
  INSERT INTO public.price_list(no, origin, region, sheet, city, rate, min_kg, eta, updated_by) VALUES (n, upper(p_origin), btrim(p_region), coalesce(sh, ''), btrim(p_city), p_rate, p_min_kg, btrim(p_eta), auth.uid()) RETURNING id INTO nid;
  PERFORM public.log_audit('price_list_add', 'price_list', nid, NULL, jsonb_build_object('asal', upper(p_origin), 'wilayah', btrim(p_region), 'kota', btrim(p_city), 'rate', p_rate));
  RETURN jsonb_build_object('ok', true, 'no', n);
END $$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['price_list_notes_admin(text)','price_list_notes_save(text,text,text,text[])','price_list_admin(text)','price_list_add(text,text,text,int,int,text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
