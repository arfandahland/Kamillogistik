-- 115: Admin Depo dibedakan menurut jenis kapal: CURAH (kapal curah) atau KONTAINER (kapal kargo kontainer).
--  Peran tetap DEPO (hak akses sama); jenis hanya penanda yang tampil pada akun dan daftar petugas.
ALTER TABLE public.employee_profiles ADD COLUMN IF NOT EXISTS depo_jenis text CHECK (depo_jenis IN ('CURAH','KONTAINER'));

CREATE OR REPLACE FUNCTION public.staff_me() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $$
  SELECT jsonb_build_object('userId', u.id, 'name', u.full_name, 'role', e.role,
                            'branchId', e.branch_id, 'branchName', b.name, 'depoJenis', e.depo_jenis)
  FROM public.users u JOIN public.employee_profiles e ON e.user_id = u.id
  LEFT JOIN public.branches_partners b ON b.id = e.branch_id
  WHERE u.id = auth.uid() AND u.status = 'ACTIVE';
$$;

CREATE OR REPLACE FUNCTION pg_temp.ganti(p_name text, p_dari text, p_ke text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE n int; d text; o oid;
BEGIN
  SELECT count(*), min(p.oid) INTO n, o FROM pg_proc p WHERE p.proname = p_name AND p.pronamespace = 'public'::regnamespace;
  IF n <> 1 THEN RAISE EXCEPTION 'Fungsi % ditemukan % kali (harus 1).', p_name, n; END IF;
  d := pg_get_functiondef(o);
  IF position(p_ke IN d) > 0 AND position(p_dari IN d) = 0 THEN RETURN; END IF;
  IF position(p_dari IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', p_name, p_dari; END IF;
  EXECUTE replace(d, p_dari, p_ke);
END $$;
SELECT pg_temp.ganti('owner_list_staff', '''role'', e.role, ''branchName'', b.name,', '''role'', e.role, ''depoJenis'', e.depo_jenis, ''branchName'', b.name,');

CREATE OR REPLACE FUNCTION public.owner_set_depo_jenis(p_user uuid, p_jenis text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN']);
  IF p_jenis IS NOT NULL AND p_jenis NOT IN ('CURAH','KONTAINER') THEN RAISE EXCEPTION 'Jenis depo tidak dikenal.'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.employee_profiles WHERE user_id = p_user AND role = 'DEPO') THEN RAISE EXCEPTION 'Akun ini bukan Admin depo.'; END IF;
  UPDATE public.employee_profiles SET depo_jenis = p_jenis, updated_at = now() WHERE user_id = p_user;
  PERFORM public.log_audit('owner_set_depo_jenis', 'employee_profiles', p_user, NULL, jsonb_build_object('jenis', p_jenis));
  RETURN jsonb_build_object('ok', true);
END $$;
REVOKE ALL ON FUNCTION public.owner_set_depo_jenis(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.owner_set_depo_jenis(uuid, text) TO authenticated;
-- staff_me dan owner_list_staff dibuat ulang: pastikan hak panggil tetap hanya untuk pengguna masuk
REVOKE ALL ON FUNCTION public.staff_me() FROM PUBLIC, anon; GRANT EXECUTE ON FUNCTION public.staff_me() TO authenticated;
