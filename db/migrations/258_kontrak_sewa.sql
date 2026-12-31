-- Kontrak sewa daring: dibaca dan ditandatangani lewat tautan rahasia (tanpa akun).
-- Data kontrak HANYA ada di basis data; repositori tidak memuat data pribadi.
CREATE TABLE IF NOT EXISTS public.kontrak (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  konten jsonb NOT NULL,
  versi int NOT NULL DEFAULT 1,
  token_kelola text NOT NULL UNIQUE CHECK (length(token_kelola) >= 32),
  token_p1 text NOT NULL UNIQUE CHECK (length(token_p1) >= 32),
  token_p2 text NOT NULL UNIQUE CHECK (length(token_p2) >= 32),
  dilihat_p1 timestamptz,
  dilihat_p2 timestamptz,
  diubah timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.kontrak_ttd (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kontrak_id uuid NOT NULL REFERENCES public.kontrak(id) ON DELETE CASCADE,
  versi int NOT NULL,
  peran text NOT NULL CHECK (peran IN ('p1','p2','s1','s2')),
  nama text NOT NULL,
  nik text,
  gambar text NOT NULL,
  waktu timestamptz NOT NULL DEFAULT now(),
  batal timestamptz
);
-- Tanda tangan lama tidak dihapus, hanya ditandai batal. Satu yang berlaku per peran.
CREATE UNIQUE INDEX IF NOT EXISTS kontrak_ttd_berlaku ON public.kontrak_ttd (kontrak_id, peran) WHERE batal IS NULL;
ALTER TABLE public.kontrak ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kontrak_ttd ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.kontrak, public.kontrak_ttd FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.public_kontrak_buka(p_token text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE k public.kontrak; peran text;
BEGIN
  SELECT * INTO k FROM public.kontrak WHERE p_token IN (token_kelola, token_p1, token_p2);
  IF NOT FOUND THEN RETURN NULL; END IF;
  peran := CASE p_token WHEN k.token_kelola THEN 'kelola' WHEN k.token_p1 THEN 'p1' ELSE 'p2' END;
  IF peran = 'p1' AND k.dilihat_p1 IS NULL THEN UPDATE public.kontrak SET dilihat_p1 = now() WHERE id = k.id; END IF;
  IF peran = 'p2' AND k.dilihat_p2 IS NULL THEN UPDATE public.kontrak SET dilihat_p2 = now() WHERE id = k.id; END IF;
  RETURN jsonb_build_object('peran', peran, 'versi', k.versi, 'konten', k.konten, 'diubah', k.diubah,
    'ttd', coalesce((SELECT jsonb_object_agg(t.peran, jsonb_build_object('nama', t.nama, 'nik', t.nik, 'gambar', t.gambar, 'waktu', t.waktu))
                     FROM public.kontrak_ttd t WHERE t.kontrak_id = k.id AND t.batal IS NULL), '{}'::jsonb),
    'kelola', CASE WHEN peran = 'kelola' THEN jsonb_build_object('p1', k.token_p1, 'p2', k.token_p2, 'dilihatP1', k.dilihat_p1, 'dilihatP2', k.dilihat_p2) END);
END $$;

CREATE OR REPLACE FUNCTION public.public_kontrak_simpan(p_token text, p_versi int, p_konten jsonb) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE k public.kontrak;
BEGIN
  SELECT * INTO k FROM public.kontrak WHERE token_kelola = p_token FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Tautan ini tidak boleh mengubah kontrak.'; END IF;
  IF k.versi <> p_versi THEN RAISE EXCEPTION 'Kontrak sudah diubah dari perangkat lain. Muat ulang lalu ulangi.'; END IF;
  IF jsonb_typeof(p_konten) <> 'object' OR jsonb_typeof(p_konten->'pasal') <> 'array' OR jsonb_typeof(p_konten->'pihak1') <> 'object'
     OR jsonb_typeof(p_konten->'pihak2') <> 'object' OR jsonb_typeof(p_konten->'denah') <> 'object' OR jsonb_typeof(p_konten->'denah'->'ruang') <> 'array' OR length(p_konten::text) > 500000 THEN
    RAISE EXCEPTION 'Isi kontrak tidak lengkap atau terlalu panjang.';
  END IF;
  -- Isi berubah berarti tanda tangan atas isi lama tidak berlaku lagi.
  UPDATE public.kontrak_ttd SET batal = now() WHERE kontrak_id = k.id AND batal IS NULL;
  UPDATE public.kontrak SET konten = p_konten, versi = k.versi + 1, diubah = now() WHERE id = k.id;
  RETURN k.versi + 1;
END $$;

CREATE OR REPLACE FUNCTION public.public_kontrak_ttd(p_token text, p_versi int, p_peran text, p_nama text, p_nik text, p_gambar text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE k public.kontrak;
BEGIN
  SELECT * INTO k FROM public.kontrak WHERE p_token IN (token_kelola, token_p1, token_p2) FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Tautan tidak dikenal.'; END IF;
  -- Pengelola hanya boleh mencatat saksi; tiap pihak hanya untuk dirinya sendiri.
  IF NOT ((p_token = k.token_p1 AND p_peran = 'p1') OR (p_token = k.token_p2 AND p_peran = 'p2') OR (p_token = k.token_kelola AND p_peran IN ('s1','s2'))) THEN
    RAISE EXCEPTION 'Tautan ini tidak boleh menandatangani bagian tersebut.';
  END IF;
  IF k.versi <> p_versi THEN RAISE EXCEPTION 'Isi kontrak baru saja diubah. Muat ulang, baca lagi, lalu tanda tangan.'; END IF;
  IF length(trim(coalesce(p_nama, ''))) NOT BETWEEN 2 AND 80 THEN RAISE EXCEPTION 'Tulis nama lengkap.'; END IF;
  IF coalesce(p_nik, '') <> '' AND p_nik !~ '^[0-9]{16}$' THEN RAISE EXCEPTION 'NIK harus 16 angka.'; END IF;
  IF p_gambar IS NULL OR left(p_gambar, 22) <> 'data:image/png;base64,' OR length(p_gambar) NOT BETWEEN 200 AND 200000 THEN
    RAISE EXCEPTION 'Tanda tangan belum terbaca. Coba gambar ulang.';
  END IF;
  IF EXISTS (SELECT 1 FROM public.kontrak_ttd WHERE kontrak_id = k.id AND peran = p_peran AND batal IS NULL) THEN RAISE EXCEPTION 'Bagian ini sudah ditandatangani.'; END IF;
  INSERT INTO public.kontrak_ttd (kontrak_id, versi, peran, nama, nik, gambar) VALUES (k.id, k.versi, p_peran, trim(p_nama), nullif(p_nik, ''), p_gambar);
END $$;

CREATE OR REPLACE FUNCTION public.public_kontrak_batal_ttd(p_token text, p_peran text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE k public.kontrak;
BEGIN
  SELECT * INTO k FROM public.kontrak WHERE p_token IN (token_kelola, token_p1, token_p2) FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Tautan tidak dikenal.'; END IF;
  IF NOT ((p_token = k.token_p1 AND p_peran = 'p1') OR (p_token = k.token_p2 AND p_peran = 'p2') OR (p_token = k.token_kelola AND p_peran IN ('s1','s2'))) THEN
    RAISE EXCEPTION 'Tautan ini tidak boleh membatalkan tanda tangan tersebut.';
  END IF;
  IF p_peran IN ('p1','p2') AND (SELECT count(*) FROM public.kontrak_ttd WHERE kontrak_id = k.id AND peran IN ('p1','p2') AND batal IS NULL) = 2 THEN
    RAISE EXCEPTION 'Kedua pihak sudah tanda tangan. Perubahan hanya lewat perjanjian baru atau revisi isi.';
  END IF;
  UPDATE public.kontrak_ttd SET batal = now() WHERE kontrak_id = k.id AND peran = p_peran AND batal IS NULL;
END $$;

REVOKE ALL ON FUNCTION public.public_kontrak_buka(text), public.public_kontrak_simpan(text,int,jsonb),
  public.public_kontrak_ttd(text,int,text,text,text,text), public.public_kontrak_batal_ttd(text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_kontrak_buka(text), public.public_kontrak_simpan(text,int,jsonb),
  public.public_kontrak_ttd(text,int,text,text,text,text), public.public_kontrak_batal_ttd(text,text) TO anon, authenticated;
