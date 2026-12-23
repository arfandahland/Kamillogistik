-- 217 (arahan pemilik, 23 Des 2026): Branding & Profil Web hanya untuk Super Admin; profil memuat logo dan konfigurasi (kontak, cabang, tema, bagian aktif).
ALTER TABLE public.landing_profil ADD COLUMN IF NOT EXISTS logo text, ADD COLUMN IF NOT EXISTS config jsonb NOT NULL DEFAULT '{}'::jsonb;

DROP FUNCTION IF EXISTS public.landing_simpan(uuid, text, text, text, text, text, text, boolean, jsonb, jsonb, boolean);

CREATE OR REPLACE FUNCTION public.public_landing(p_slug text) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object('slug', l.slug, 'nama', l.nama, 'jabatan', l.jabatan, 'ringkasan', l.ringkasan, 'bio', l.bio,
    'adaFoto', l.foto IS NOT NULL, 'adaLogo', l.logo IS NOT NULL, 'v', extract(epoch FROM l.updated_at)::bigint, 'sosial', l.sosial, 'tautan', l.tautan, 'config', l.config)
  FROM public.landing_profil l WHERE l.slug = lower(btrim(p_slug)) AND l.aktif
$$;
CREATE OR REPLACE FUNCTION public.public_landing_logo(p_slug text) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT l.logo FROM public.landing_profil l WHERE l.slug = lower(btrim(p_slug)) AND l.aktif
$$;

CREATE OR REPLACE FUNCTION public.landing_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', l.id, 'slug', l.slug, 'nama', l.nama, 'jabatan', l.jabatan, 'ringkasan', l.ringkasan, 'bio', l.bio,
    'adaFoto', l.foto IS NOT NULL, 'adaLogo', l.logo IS NOT NULL, 'sosial', l.sosial, 'tautan', l.tautan, 'config', l.config, 'aktif', l.aktif, 'at', l.updated_at) ORDER BY l.created_at) FROM public.landing_profil l), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.landing_simpan(p_id uuid, p_slug text, p_nama text, p_jabatan text, p_ringkasan text, p_bio text,
  p_foto text, p_hapus_foto boolean, p_logo text, p_hapus_logo boolean, p_sosial jsonb, p_tautan jsonb, p_config jsonb, p_aktif boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE sl text := lower(btrim(coalesce(p_slug, ''))); rid uuid := p_id; k text; v text; t jsonb; n int := 0; sos jsonb := '{}'::jsonb; taut jsonb := '[]'::jsonb; cfg jsonb := coalesce(p_config, '{}'::jsonb);
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN']);
  IF sl !~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$' THEN RAISE EXCEPTION 'Nama tautan hanya huruf kecil, angka, dan tanda hubung (3 sampai 40 karakter).'; END IF;
  IF sl IN ('api','app','admin','login','masuk','static','assets') THEN RAISE EXCEPTION 'Nama tautan ini dicadangkan sistem. Pilih yang lain.'; END IF;
  IF length(btrim(coalesce(p_nama, ''))) < 3 THEN RAISE EXCEPTION 'Isi nama lengkap.'; END IF;
  IF p_foto IS NOT NULL AND (p_foto NOT LIKE 'data:image/jpeg;base64,%' OR length(p_foto) > 500000) THEN RAISE EXCEPTION 'Foto tidak valid atau terlalu besar. Pilih ulang fotonya.'; END IF;
  IF p_logo IS NOT NULL AND (p_logo !~ '^data:image/(png|jpeg|webp);base64,' OR length(p_logo) > 400000) THEN RAISE EXCEPTION 'Logo tidak valid atau terlalu besar. Pilih ulang logonya.'; END IF;
  IF jsonb_typeof(cfg) <> 'object' OR length(cfg::text) > 24000 THEN RAISE EXCEPTION 'Pengaturan tampilan tidak valid atau terlalu panjang.'; END IF;
  IF jsonb_typeof(cfg->'cabang') = 'array' THEN
    IF jsonb_array_length(cfg->'cabang') > 20 THEN RAISE EXCEPTION 'Paling banyak 20 cabang.'; END IF;
    FOR t IN SELECT * FROM jsonb_array_elements(cfg->'cabang') LOOP
      IF btrim(coalesce(t->>'maps', '')) <> '' AND NOT public._landing_url_ok(btrim(t->>'maps')) THEN RAISE EXCEPTION 'Tautan Google Maps cabang "%" harus diawali https://.', left(coalesce(t->>'kota', ''), 30); END IF;
    END LOOP;
  END IF;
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
    INSERT INTO public.landing_profil(slug, nama, jabatan, ringkasan, bio, foto, logo, sosial, tautan, config, aktif, dibuat_oleh)
    VALUES (sl, btrim(p_nama), nullif(left(btrim(coalesce(p_jabatan, '')), 120), ''), nullif(left(btrim(coalesce(p_ringkasan, '')), 240), ''), nullif(left(btrim(coalesce(p_bio, '')), 3000), ''),
            p_foto, p_logo, sos, taut, cfg, coalesce(p_aktif, true), auth.uid()) RETURNING id INTO rid;
  ELSE
    UPDATE public.landing_profil SET slug = sl, nama = btrim(p_nama), jabatan = nullif(left(btrim(coalesce(p_jabatan, '')), 120), ''),
      ringkasan = nullif(left(btrim(coalesce(p_ringkasan, '')), 240), ''), bio = nullif(left(btrim(coalesce(p_bio, '')), 3000), ''),
      foto = CASE WHEN p_foto IS NOT NULL THEN p_foto WHEN coalesce(p_hapus_foto, false) THEN NULL ELSE foto END,
      logo = CASE WHEN p_logo IS NOT NULL THEN p_logo WHEN coalesce(p_hapus_logo, false) THEN NULL ELSE logo END,
      sosial = sos, tautan = taut, config = cfg, aktif = coalesce(p_aktif, true), updated_at = now() WHERE id = rid;
    IF NOT FOUND THEN RAISE EXCEPTION 'Profil tidak ditemukan.'; END IF;
  END IF;
  PERFORM public.log_audit('landing_simpan', 'landing_profil', rid, NULL, jsonb_build_object('slug', sl));
  RETURN jsonb_build_object('id', rid, 'slug', sl);
EXCEPTION WHEN unique_violation THEN RAISE EXCEPTION 'Nama tautan "%" sudah dipakai profil lain.', sl;
END $$;

CREATE OR REPLACE FUNCTION public.landing_hapus(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN']);
  DELETE FROM public.landing_profil WHERE id = p_id;
  PERFORM public.log_audit('landing_hapus', 'landing_profil', p_id, NULL, '{}'::jsonb);
  RETURN jsonb_build_object('ok', true);
END $$;

REVOKE ALL ON FUNCTION public.public_landing(text), public.public_landing_logo(text), public.landing_list(), public.landing_hapus(uuid),
  public.landing_simpan(uuid, text, text, text, text, text, text, boolean, text, boolean, jsonb, jsonb, jsonb, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.public_landing(text), public.public_landing_logo(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.landing_list(), public.landing_hapus(uuid),
  public.landing_simpan(uuid, text, text, text, text, text, text, boolean, text, boolean, jsonb, jsonb, jsonb, boolean) TO authenticated;

-- Profil awal: nama dan jabatan sesuai arahan pemilik; cabang tanpa alamat sampai Super Admin mengisinya.
UPDATE public.landing_profil SET nama = 'Prasetya Adimakayasa, S.H.', jabatan = 'Founder & Owner',
  config = jsonb_build_object('slogan', '★ BEST PRICE • BEST SERVICE ★',
    'kontak', jsonb_build_object('wa', '0853-4223-8748', 'email', 'owner@kamillogistik.com', 'web', 'kamillogistik.com'),
    'tema', jsonb_build_object('glass', true, 'tilt', true, 'waves', true),
    'bagian', jsonb_build_object('hero', true, 'cek', true, 'ongkir', true, 'statistik', true, 'layanan', true, 'cabang', true, 'owner', true, 'footer', true),
    'cabang', jsonb_build_array(jsonb_build_object('kota','Jakarta'), jsonb_build_object('kota','Bandung'), jsonb_build_object('kota','Surabaya'), jsonb_build_object('kota','Makassar')))
WHERE slug = 'prastya' AND config = '{}'::jsonb;
