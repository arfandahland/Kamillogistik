-- 218 (arahan pemilik, 23 Des 2026): gerai tanpa Kepala Gudang: Kasir gerai itu sendiri yang menimbang dan mengisi ukuran barang di asal.
-- Gerai yang punya Kepala Gudang atau staf gudang tetap ditimbang mereka (Kasir ditolak).
CREATE OR REPLACE FUNCTION public._gerai_tanpa_gudang() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT public.my_role() = 'MITRA_POS' AND public.my_branch() IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.employee_profiles e JOIN public.users u ON u.id = e.user_id
    WHERE e.branch_id = public.my_branch() AND e.role IN ('HUB_MANAGER','WAREHOUSE') AND u.status = 'ACTIVE')
$$;
CREATE OR REPLACE FUNCTION public.gerai_timbang_sendiri() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$ SELECT public._gerai_tanpa_gudang() $$;

CREATE OR REPLACE FUNCTION public._izin_timbang() RETURNS text LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text := public.require_role(ARRAY['SUPER_ADMIN','HUB_MANAGER','WAREHOUSE','DEPO','MITRA_POS']);
BEGIN
  IF r = 'MITRA_POS' AND NOT public._gerai_tanpa_gudang() THEN
    RAISE EXCEPTION 'Gerai ini punya Kepala Gudang. Penimbangan dilakukan Kepala Gudang. Kasir hanya mengoreksi lewat Ubah berat/ukuran bila perlu.' USING ERRCODE = '42501';
  END IF;
  RETURN r;
END $$;
REVOKE ALL ON FUNCTION public._gerai_tanpa_gudang(), public._izin_timbang() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.gerai_timbang_sendiri() FROM PUBLIC, anon; GRANT EXECUTE ON FUNCTION public.gerai_timbang_sendiri() TO authenticated;

CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE p.proname = n AND p.pronamespace = 'public'::regnamespace;
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan di % : %', n, left(a, 70); END IF;
  EXECUTE replace(d, a, b);
END $$;
SELECT pg_temp._ganti(n, $a$public.require_role(ARRAY['SUPER_ADMIN','HUB_MANAGER','WAREHOUSE','DEPO'])$a$, $b$public._izin_timbang()$b$)
FROM unnest(ARRAY['item_for_weighing','measure_item','measure_items_bulk','timbang_antrean','timbang_banyak_resi','timbang_kelompok_resi']) n;
