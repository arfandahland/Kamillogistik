-- 246: Artikel berita yang ditulis peran Konten (arahan pemilik, 28 Des 2026). Tayang tanpa persetujuan.
CREATE TABLE IF NOT EXISTS public.berita (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  judul text NOT NULL,
  ringkasan text NOT NULL,
  isi text NOT NULL,
  foto text,
  terbit boolean NOT NULL DEFAULT false,
  terbit_at timestamptz,
  dibuat_oleh uuid REFERENCES public.users(id),
  dibuat_at timestamptz NOT NULL DEFAULT now(),
  diubah_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.berita ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.berita FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.berita_kelola() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','KONTEN']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', b.id, 'slug', b.slug, 'judul', b.judul, 'ringkasan', b.ringkasan, 'isi', b.isi, 'adaFoto', b.foto IS NOT NULL,
    'terbit', b.terbit, 'tanggal', coalesce(b.terbit_at, b.dibuat_at), 'v', extract(epoch FROM b.diubah_at)::bigint) ORDER BY b.dibuat_at DESC)
    FROM (SELECT * FROM public.berita ORDER BY dibuat_at DESC LIMIT 300) b), '[]'::jsonb);
END $$;

-- Alamat halaman dibuat dari judul saat pertama disimpan dan tidak berubah lagi, supaya tautan yang sudah dibagikan tetap hidup.
CREATE OR REPLACE FUNCTION public.berita_simpan(p_id uuid, p_judul text, p_ringkasan text, p_isi text, p_foto text, p_terbit boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE jd text := btrim(coalesce(p_judul, '')); rk text := btrim(coalesce(p_ringkasan, '')); isi_ text := btrim(replace(coalesce(p_isi, ''), E'\r', '')); sl text; dasar text; n int := 1; rid uuid;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','KONTEN']);
  IF length(jd) < 8 OR length(jd) > 140 THEN RAISE EXCEPTION 'Judul diisi 8 sampai 140 huruf.'; END IF;
  IF length(rk) < 20 OR length(rk) > 240 THEN RAISE EXCEPTION 'Ringkasan diisi 20 sampai 240 huruf.'; END IF;
  IF length(isi_) < 80 OR length(isi_) > 20000 THEN RAISE EXCEPTION 'Isi artikel diisi 80 sampai 20.000 huruf.'; END IF;
  IF p_foto IS NOT NULL AND (p_foto NOT LIKE 'data:image/jpeg;base64,%' OR length(p_foto) > 500000) THEN RAISE EXCEPTION 'Foto tidak valid atau terlalu besar. Pilih ulang fotonya.'; END IF;
  IF p_id IS NULL THEN
    dasar := coalesce(nullif(btrim(left(btrim(regexp_replace(lower(jd), '[^a-z0-9]+', '-', 'g'), '-'), 70), '-'), ''), 'artikel');
    sl := dasar;
    WHILE EXISTS (SELECT 1 FROM public.berita WHERE slug = sl) LOOP n := n + 1; sl := dasar || '-' || n; END LOOP;
    INSERT INTO public.berita(slug, judul, ringkasan, isi, foto, terbit, terbit_at, dibuat_oleh)
    VALUES (sl, jd, rk, isi_, p_foto, coalesce(p_terbit, false), CASE WHEN p_terbit THEN now() END, auth.uid()) RETURNING id INTO rid;
  ELSE
    UPDATE public.berita SET judul = jd, ringkasan = rk, isi = isi_, foto = coalesce(p_foto, foto), terbit = coalesce(p_terbit, false),
      terbit_at = coalesce(terbit_at, CASE WHEN p_terbit THEN now() END), diubah_at = now() WHERE id = p_id RETURNING id, slug INTO rid, sl;
    IF rid IS NULL THEN RAISE EXCEPTION 'Artikel tidak ditemukan.'; END IF;
  END IF;
  PERFORM public.log_audit('berita_simpan', 'berita', rid, NULL, jsonb_build_object('slug', sl, 'terbit', p_terbit));
  RETURN jsonb_build_object('id', rid, 'slug', sl);
END $$;

CREATE OR REPLACE FUNCTION public.berita_hapus(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE sl text;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','KONTEN']);
  DELETE FROM public.berita WHERE id = p_id RETURNING slug INTO sl;
  IF sl IS NULL THEN RAISE EXCEPTION 'Artikel tidak ditemukan.'; END IF;
  PERFORM public.log_audit('berita_hapus', 'berita', p_id, NULL, jsonb_build_object('slug', sl));
  RETURN jsonb_build_object('ok', true);
END $$;

CREATE OR REPLACE FUNCTION public.public_berita_daftar() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('slug', b.slug, 'judul', b.judul, 'ringkasan', b.ringkasan, 'adaFoto', b.foto IS NOT NULL, 'tanggal', b.terbit_at, 'v', extract(epoch FROM b.diubah_at)::bigint) ORDER BY b.terbit_at DESC), '[]'::jsonb)
  FROM (SELECT * FROM public.berita WHERE terbit ORDER BY terbit_at DESC LIMIT 100) b
$$;
CREATE OR REPLACE FUNCTION public.public_berita(p_slug text) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object('slug', b.slug, 'judul', b.judul, 'ringkasan', b.ringkasan, 'isi', b.isi, 'adaFoto', b.foto IS NOT NULL, 'tanggal', b.terbit_at, 'diubah', b.diubah_at, 'v', extract(epoch FROM b.diubah_at)::bigint)
  FROM public.berita b WHERE b.slug = p_slug AND b.terbit
$$;
CREATE OR REPLACE FUNCTION public.public_berita_foto(p_slug text) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT b.foto FROM public.berita b WHERE b.slug = p_slug AND b.terbit
$$;

REVOKE ALL ON FUNCTION public.berita_kelola(), public.berita_simpan(uuid, text, text, text, text, boolean), public.berita_hapus(uuid),
  public.public_berita_daftar(), public.public_berita(text), public.public_berita_foto(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.berita_kelola(), public.berita_simpan(uuid, text, text, text, text, boolean), public.berita_hapus(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.public_berita_daftar(), public.public_berita(text), public.public_berita_foto(text) TO anon, authenticated;
