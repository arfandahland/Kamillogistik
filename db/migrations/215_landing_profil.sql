-- 215 (permintaan pemilik, 23 Des 2026): landing page profil (mis. profil Bapak Prastya Adimakayasa, S.H.) dengan tautan sendiri
-- di kamillogistik.com/p/<nama>. Super Admin dan Pemilik membuat dan mengubahnya dari dashboard; ada QR ke halaman dan ke 4 media sosial.
CREATE TABLE IF NOT EXISTS public.landing_profil (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$'),
  nama text NOT NULL,
  jabatan text,
  ringkasan text,
  bio text,
  foto text,
  sosial jsonb NOT NULL DEFAULT '{}'::jsonb,
  tautan jsonb NOT NULL DEFAULT '[]'::jsonb,
  aktif boolean NOT NULL DEFAULT true,
  dibuat_oleh uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.landing_profil ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.landing_profil FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public._landing_url_ok(u text) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT u ~ '^https://[A-Za-z0-9._~:/?#@!$&()*+,;=%-]{4,250}$'
$$;

-- Publik: data tanpa foto (foto diambil lewat fungsi terpisah).
CREATE OR REPLACE FUNCTION public.public_landing(p_slug text) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object('slug', l.slug, 'nama', l.nama, 'jabatan', l.jabatan, 'ringkasan', l.ringkasan, 'bio', l.bio,
    'adaFoto', l.foto IS NOT NULL, 'v', extract(epoch FROM l.updated_at)::bigint, 'sosial', l.sosial, 'tautan', l.tautan)
  FROM public.landing_profil l WHERE l.slug = lower(btrim(p_slug)) AND l.aktif
$$;
CREATE OR REPLACE FUNCTION public.public_landing_foto(p_slug text) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT l.foto FROM public.landing_profil l WHERE l.slug = lower(btrim(p_slug)) AND l.aktif
$$;

CREATE OR REPLACE FUNCTION public.landing_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', l.id, 'slug', l.slug, 'nama', l.nama, 'jabatan', l.jabatan, 'ringkasan', l.ringkasan, 'bio', l.bio,
    'adaFoto', l.foto IS NOT NULL, 'sosial', l.sosial, 'tautan', l.tautan, 'aktif', l.aktif, 'at', l.updated_at) ORDER BY l.created_at) FROM public.landing_profil l), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.landing_simpan(p_id uuid, p_slug text, p_nama text, p_jabatan text, p_ringkasan text, p_bio text,
  p_foto text, p_hapus_foto boolean, p_sosial jsonb, p_tautan jsonb, p_aktif boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE sl text := lower(btrim(coalesce(p_slug, ''))); rid uuid := p_id; k text; v text; t jsonb; n int := 0; sos jsonb := '{}'::jsonb; taut jsonb := '[]'::jsonb;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER']);
  IF sl !~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$' THEN RAISE EXCEPTION 'Nama tautan hanya huruf kecil, angka, dan tanda hubung (3 sampai 40 karakter).'; END IF;
  IF sl IN ('api','app','admin','login','masuk','static','assets') THEN RAISE EXCEPTION 'Nama tautan ini dicadangkan sistem. Pilih yang lain.'; END IF;
  IF length(btrim(coalesce(p_nama, ''))) < 3 THEN RAISE EXCEPTION 'Isi nama lengkap.'; END IF;
  IF p_foto IS NOT NULL AND (p_foto NOT LIKE 'data:image/jpeg;base64,%' OR length(p_foto) > 500000) THEN RAISE EXCEPTION 'Foto tidak valid atau terlalu besar. Pilih ulang fotonya.'; END IF;
  FOR k, v IN SELECT * FROM jsonb_each_text(coalesce(p_sosial, '{}'::jsonb)) LOOP
    IF k NOT IN ('instagram','tiktok','facebook','youtube') THEN CONTINUE; END IF;
    IF btrim(v) = '' THEN CONTINUE; END IF;
    IF NOT public._landing_url_ok(btrim(v)) THEN RAISE EXCEPTION 'Tautan % harus diawali https://.', k; END IF;
    sos := sos || jsonb_build_object(k, btrim(v));
  END LOOP;
  FOR t IN SELECT * FROM jsonb_array_elements(CASE WHEN jsonb_typeof(p_tautan) = 'array' THEN p_tautan ELSE '[]'::jsonb END) LOOP
    IF btrim(coalesce(t->>'url', '')) = '' THEN CONTINUE; END IF;
    n := n + 1; IF n > 8 THEN RAISE EXCEPTION 'Paling banyak 8 tautan tambahan.'; END IF;
    IF NOT public._landing_url_ok(btrim(t->>'url')) THEN RAISE EXCEPTION 'Tautan "%" harus diawali https://.', left(coalesce(t->>'label', ''), 30); END IF;
    taut := taut || jsonb_build_object('label', left(btrim(coalesce(nullif(t->>'label', ''), 'Tautan')), 40), 'url', btrim(t->>'url'));
  END LOOP;
  IF rid IS NULL THEN
    INSERT INTO public.landing_profil(slug, nama, jabatan, ringkasan, bio, foto, sosial, tautan, aktif, dibuat_oleh)
    VALUES (sl, btrim(p_nama), nullif(left(btrim(coalesce(p_jabatan, '')), 120), ''), nullif(left(btrim(coalesce(p_ringkasan, '')), 240), ''), nullif(left(btrim(coalesce(p_bio, '')), 3000), ''),
            p_foto, sos, taut, coalesce(p_aktif, true), auth.uid()) RETURNING id INTO rid;
  ELSE
    UPDATE public.landing_profil SET slug = sl, nama = btrim(p_nama), jabatan = nullif(left(btrim(coalesce(p_jabatan, '')), 120), ''),
      ringkasan = nullif(left(btrim(coalesce(p_ringkasan, '')), 240), ''), bio = nullif(left(btrim(coalesce(p_bio, '')), 3000), ''),
      foto = CASE WHEN p_foto IS NOT NULL THEN p_foto WHEN coalesce(p_hapus_foto, false) THEN NULL ELSE foto END,
      sosial = sos, tautan = taut, aktif = coalesce(p_aktif, true), updated_at = now() WHERE id = rid;
    IF NOT FOUND THEN RAISE EXCEPTION 'Profil tidak ditemukan.'; END IF;
  END IF;
  PERFORM public.log_audit('landing_simpan', 'landing_profil', rid, NULL, jsonb_build_object('slug', sl));
  RETURN jsonb_build_object('id', rid, 'slug', sl);
EXCEPTION WHEN unique_violation THEN RAISE EXCEPTION 'Nama tautan "%" sudah dipakai profil lain.', sl;
END $$;

CREATE OR REPLACE FUNCTION public.landing_hapus(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER']);
  DELETE FROM public.landing_profil WHERE id = p_id;
  PERFORM public.log_audit('landing_hapus', 'landing_profil', p_id, NULL, '{}'::jsonb);
  RETURN jsonb_build_object('ok', true);
END $$;

REVOKE ALL ON FUNCTION public.public_landing(text), public.public_landing_foto(text), public.landing_list(), public.landing_hapus(uuid),
  public.landing_simpan(uuid, text, text, text, text, text, text, boolean, jsonb, jsonb, boolean), public._landing_url_ok(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.public_landing(text), public.public_landing_foto(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.landing_list(), public.landing_hapus(uuid),
  public.landing_simpan(uuid, text, text, text, text, text, text, boolean, jsonb, jsonb, boolean) TO authenticated;

-- Profil awal: Bapak Prastya Adimakayasa, S.H. Jabatan dan uraian bisa diubah Super Admin di menu Landing profil.
INSERT INTO public.landing_profil(slug, nama, jabatan, ringkasan, bio, sosial, tautan)
VALUES ('prastya', 'Prastya Adimakayasa, S.H.', 'Kamil Logistik Express',
  'Jasa pengiriman barang seluruh Nusantara dengan tarif jelas dan layanan yang bisa dipantau.',
  'Kamil Logistik Express melayani pengiriman barang antar pulau lewat jalur laut, darat, dan udara, dengan jaringan gudang di Jakarta, Makassar, dan Surabaya serta mitra di berbagai kota. Setiap kiriman memiliki nomor resi yang bisa dilacak kapan saja, dan setiap tahap tercatat jelas dari barang diterima sampai tiba di tujuan.',
  '{"instagram":"https://www.instagram.com/kamil_logistik_express","tiktok":"https://www.tiktok.com/@kamillogistikexpress.id","facebook":"https://www.facebook.com/share/1Da8zfWVVZ/","youtube":"https://www.youtube.com/@kamillogistik_express"}'::jsonb,
  '[{"label":"Cek resi pengiriman","url":"https://kamillogistik.com/lacak"},{"label":"Hitung ongkos kirim","url":"https://kamillogistik.com/ongkir"},{"label":"Website Kamil Logistik","url":"https://kamillogistik.com"}]'::jsonb)
ON CONFLICT (slug) DO NOTHING;
