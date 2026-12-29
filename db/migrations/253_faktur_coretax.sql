-- 253: data untuk berkas impor Faktur Pajak Keluaran Coretax (XML).
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS alamat_pajak text;

CREATE FUNCTION public.pajak_penjual() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','FINANCE']);
  RETURN jsonb_build_object('npwp', (SELECT value->>'npwp' FROM public.app_settings WHERE key = 'pajak_penjual'));
END $$;
CREATE FUNCTION public.pajak_penjual_simpan(p_npwp text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE n text := regexp_replace(coalesce(p_npwp, ''), '[\s.\-]', '', 'g');
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','FINANCE']);
  IF n !~ '^[0-9]{15,16}$' THEN RAISE EXCEPTION 'NPWP harus 15 atau 16 angka.'; END IF;
  INSERT INTO public.app_settings(key, value) VALUES ('pajak_penjual', jsonb_build_object('npwp', n))
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();
  PERFORM public.log_audit('pajak_penjual_simpan', 'app_settings', NULL, NULL, jsonb_build_object('npwp', n));
  RETURN jsonb_build_object('ok', true);
END $$;
CREATE FUNCTION public.keuangan_pelanggan_alamat(p_id uuid, p_alamat text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','FINANCE']);
  UPDATE public.companies SET alamat_pajak = nullif(left(btrim(coalesce(p_alamat, '')), 300), '') WHERE id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Pelanggan tidak ditemukan.'; END IF;
  RETURN jsonb_build_object('ok', true);
END $$;
REVOKE ALL ON FUNCTION public.pajak_penjual(), public.pajak_penjual_simpan(text), public.keuangan_pelanggan_alamat(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pajak_penjual(), public.pajak_penjual_simpan(text), public.keuangan_pelanggan_alamat(uuid, text) TO authenticated;

CREATE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $p$
DECLARE d text; o regprocedure;
BEGIN
  SELECT p.oid::regprocedure INTO o FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = n;
  d := pg_get_functiondef(o);
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', n, a; END IF;
  EXECUTE replace(d, a, b);
END $p$;
SELECT pg_temp._ganti('pajak_penjualan', $a$'npwp', c.npwp,$a$, $b$'npwp', c.npwp, 'alamat', c.alamat_pajak,$b$);
SELECT pg_temp._ganti('keuangan_pelanggan_daftar', $a$'npwp', c.npwp,$a$, $b$'npwp', c.npwp, 'alamat', c.alamat_pajak,$b$);
