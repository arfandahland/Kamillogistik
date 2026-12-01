-- 093: Daftar harga publik (per kota asal ke kota tujuan) disimpan di database dan diatur Super Admin.
-- Dibaca halaman Hitung ongkir lewat public_price_list(). Tidak memengaruhi harga resi Kasir (itu master tarif).
CREATE TABLE IF NOT EXISTS public.price_list (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  no int NOT NULL,                                   -- nomor tetap: kode tujuan PL-001 dst. tidak bergeser walau baris dinonaktifkan
  origin text NOT NULL CHECK (origin IN ('JKT','MKS','BDG','SUB')),
  region text NOT NULL,
  city text NOT NULL,
  rate int NOT NULL CHECK (rate > 0 AND rate <= 1000000),
  min_kg int NOT NULL DEFAULT 50 CHECK (min_kg BETWEEN 1 AND 5000),
  eta text NOT NULL DEFAULT '' CHECK (eta ~ '^\d{1,3}(-\d{1,3})?$' OR eta = ''),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES public.users(id),
  UNIQUE (origin, region, city),
  UNIQUE (no)
);
CREATE INDEX IF NOT EXISTS price_list_origin_idx ON public.price_list (origin, no);
ALTER TABLE public.price_list ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.price_list FROM PUBLIC, anon, authenticated;

-- Publik: seluruh baris aktif, urut sesuai nomor.
CREATE OR REPLACE FUNCTION public.public_price_list() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_array(p.no, p.origin, p.region, p.city, p.rate, p.min_kg, p.eta) ORDER BY p.no), '[]'::jsonb)
  FROM public.price_list p WHERE p.active;
$$;

-- Admin: daftar untuk satu kota asal (Super Admin dan Pemilik boleh melihat).
CREATE OR REPLACE FUNCTION public.price_list_admin(p_origin text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', p.id, 'no', p.no, 'origin', p.origin, 'region', p.region, 'city', p.city, 'rate', p.rate, 'minKg', p.min_kg, 'eta', p.eta, 'active', p.active, 'updatedAt', p.updated_at) ORDER BY p.no)
    FROM public.price_list p WHERE p.origin = upper(p_origin)), '[]'::jsonb);
END $$;

-- Ubah tarif, minimal, estimasi, atau status aktif satu baris. Hanya Super Admin; tercatat di catatan aktivitas.
CREATE OR REPLACE FUNCTION public.price_list_save(p_id uuid, p_rate int, p_min_kg int, p_eta text, p_active boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE o public.price_list;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN']);
  SELECT * INTO o FROM public.price_list WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Baris harga tidak ditemukan.'; END IF;
  IF p_rate IS NULL OR p_rate < 100 OR p_rate > 1000000 THEN RAISE EXCEPTION 'Tarif per kg harus antara Rp100 dan Rp1.000.000.'; END IF;
  IF p_min_kg IS NULL OR p_min_kg < 1 OR p_min_kg > 5000 THEN RAISE EXCEPTION 'Minimal berat harus antara 1 dan 5.000 kg.'; END IF;
  IF coalesce(btrim(p_eta), '') !~ '^\d{1,3}(-\d{1,3})?$' THEN RAISE EXCEPTION 'Estimasi harus berupa angka hari, misalnya 5 atau 4-6.'; END IF;
  UPDATE public.price_list SET rate = p_rate, min_kg = p_min_kg, eta = btrim(p_eta), active = coalesce(p_active, true), updated_at = now(), updated_by = auth.uid() WHERE id = p_id;
  PERFORM public.log_audit('price_list_save', 'price_list', p_id,
    jsonb_build_object('kota', o.city, 'asal', o.origin, 'rate', o.rate, 'minKg', o.min_kg, 'eta', o.eta, 'active', o.active),
    jsonb_build_object('rate', p_rate, 'minKg', p_min_kg, 'eta', btrim(p_eta), 'active', coalesce(p_active, true)));
  RETURN jsonb_build_object('ok', true);
END $$;

-- Tambah kota tujuan baru di akhir daftar.
CREATE OR REPLACE FUNCTION public.price_list_add(p_origin text, p_region text, p_city text, p_rate int, p_min_kg int, p_eta text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE n int; nid uuid;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN']);
  IF upper(p_origin) NOT IN ('JKT','MKS','BDG','SUB') THEN RAISE EXCEPTION 'Kota asal tidak dikenal.'; END IF;
  IF coalesce(length(btrim(p_city)), 0) < 2 OR coalesce(length(btrim(p_region)), 0) < 2 THEN RAISE EXCEPTION 'Isi wilayah dan kota tujuan.'; END IF;
  IF p_rate IS NULL OR p_rate < 100 OR p_rate > 1000000 THEN RAISE EXCEPTION 'Tarif per kg harus antara Rp100 dan Rp1.000.000.'; END IF;
  IF p_min_kg IS NULL OR p_min_kg < 1 OR p_min_kg > 5000 THEN RAISE EXCEPTION 'Minimal berat harus antara 1 dan 5.000 kg.'; END IF;
  IF coalesce(btrim(p_eta), '') !~ '^\d{1,3}(-\d{1,3})?$' THEN RAISE EXCEPTION 'Estimasi harus berupa angka hari, misalnya 5 atau 4-6.'; END IF;
  IF EXISTS (SELECT 1 FROM public.price_list WHERE origin = upper(p_origin) AND lower(city) = lower(btrim(p_city)) AND lower(region) = lower(btrim(p_region))) THEN RAISE EXCEPTION 'Kota ini sudah ada di wilayah tersebut.'; END IF;
  SELECT coalesce(max(no), 0) + 1 INTO n FROM public.price_list;
  INSERT INTO public.price_list(no, origin, region, city, rate, min_kg, eta, updated_by) VALUES (n, upper(p_origin), btrim(p_region), btrim(p_city), p_rate, p_min_kg, btrim(p_eta), auth.uid()) RETURNING id INTO nid;
  PERFORM public.log_audit('price_list_add', 'price_list', nid, NULL, jsonb_build_object('asal', upper(p_origin), 'wilayah', btrim(p_region), 'kota', btrim(p_city), 'rate', p_rate));
  RETURN jsonb_build_object('ok', true, 'no', n);
END $$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['price_list_admin(text)','price_list_save(uuid,int,int,text,boolean)','price_list_add(text,text,text,int,int,text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
  REVOKE ALL ON FUNCTION public.public_price_list() FROM PUBLIC;
  GRANT EXECUTE ON FUNCTION public.public_price_list() TO anon, authenticated;
END $$;
