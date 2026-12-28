-- 235: sandi buatan admin wajib diganti pemiliknya saat masuk.
-- Yang disimpan hanya hash sandi buatan admin; begitu pemilik akun menggantinya, hashnya berbeda dan kewajiban hilang sendiri.
CREATE TABLE public.sandi_wajib_ganti (user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, hash_lama text NOT NULL, sejak timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.sandi_wajib_ganti ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.sandi_wajib_ganti FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.perlu_ganti_sandi() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.sandi_wajib_ganti w JOIN auth.users u ON u.id = w.user_id AND u.encrypted_password = w.hash_lama WHERE w.user_id = auth.uid());
$$;
REVOKE ALL ON FUNCTION public.perlu_ganti_sandi() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.perlu_ganti_sandi() TO authenticated;

CREATE FUNCTION public._tandai_sandi(p_user uuid) RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  INSERT INTO public.sandi_wajib_ganti(user_id, hash_lama) SELECT id, encrypted_password FROM auth.users WHERE id = p_user
  ON CONFLICT (user_id) DO UPDATE SET hash_lama = EXCLUDED.hash_lama, sejak = now();
$$;
REVOKE ALL ON FUNCTION public._tandai_sandi(uuid) FROM PUBLIC, anon, authenticated;

CREATE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $p$
DECLARE d text; o regprocedure;
BEGIN
  SELECT p.oid::regprocedure INTO o FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = n;
  d := pg_get_functiondef(o);
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', n, a; END IF;
  EXECUTE replace(d, a, b);
END $p$;
SELECT pg_temp._ganti('owner_set_password', $a$PERFORM public.log_audit('owner_set_password'$a$, $b$PERFORM public._tandai_sandi(p_user);
  PERFORM public.log_audit('owner_set_password'$b$);
SELECT pg_temp._ganti('owner_create_staff', $a$PERFORM public.log_audit('owner_create_staff'$a$, $b$PERFORM public._tandai_sandi(uid);
  PERFORM public.log_audit('owner_create_staff'$b$);

-- Akun yang sudah ada: hash berbiaya 06 hanya dibuat oleh fungsi admin di atas (sandi yang diganti sendiri memakai biaya 10).
INSERT INTO public.sandi_wajib_ganti(user_id, hash_lama) SELECT id, encrypted_password FROM auth.users WHERE encrypted_password LIKE '$2a$06$%';
