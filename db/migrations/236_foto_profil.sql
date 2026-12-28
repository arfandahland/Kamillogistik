-- 236: foto profil petugas. Pemilik akun mengunggah sendiri; semua petugas boleh melihat.
CREATE TABLE public.foto_petugas (user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, data text NOT NULL, at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.foto_petugas ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.foto_petugas FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.foto_profil_simpan(p_data text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF public.my_role() IS NULL THEN RAISE EXCEPTION 'Akun Anda belum terdaftar sebagai petugas.' USING ERRCODE = '42501'; END IF;
  IF coalesce(p_data, '') !~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$' OR length(p_data) > 150000 THEN RAISE EXCEPTION 'Foto tidak bisa dipakai. Pilih foto lain.'; END IF;
  INSERT INTO public.foto_petugas(user_id, data) VALUES (auth.uid(), p_data) ON CONFLICT (user_id) DO UPDATE SET data = EXCLUDED.data, at = now();
END $$;

CREATE FUNCTION public.foto_profil(p_user uuid) RETURNS text LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF public.my_role() IS NULL THEN RAISE EXCEPTION 'Hanya untuk petugas.' USING ERRCODE = '42501'; END IF;
  RETURN (SELECT data FROM public.foto_petugas WHERE user_id = p_user);
END $$;
REVOKE ALL ON FUNCTION public.foto_profil_simpan(text), public.foto_profil(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.foto_profil_simpan(text), public.foto_profil(uuid) TO authenticated;

-- Daftar posisi driver ikut membawa id supaya fotonya bisa ditampilkan.
DO $$
DECLARE d text := pg_get_functiondef('public.driver_posisi_list()'::regprocedure); a text := $a$jsonb_build_object('nama', u.full_name,$a$;
BEGIN
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'Pola driver_posisi_list tidak ditemukan'; END IF;
  EXECUTE replace(d, a, $b$jsonb_build_object('id', d.user_id, 'nama', u.full_name,$b$);
END $$;
