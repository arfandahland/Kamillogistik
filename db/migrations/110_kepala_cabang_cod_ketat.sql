-- 110: (1) Peran baru KEPALA_CABANG (Kepala Cabang): hanya MELIHAT performa dan proses cabangnya sendiri (Makassar, Surabaya).
--          Kepala Cabang Jakarta = Pemilik. Tanpa hak mengubah data, tanpa harga/margin/akun/absensi-edit.
--      (2) Uang COD dicatat hanya Kurir atau Sopir; gudang (Kepala/Staf gudang) tidak lagi mencatat atau melihat setoran COD.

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

-- 1. COD: hanya kurir dan sopir yang mencatat; gudang tidak ikut
SELECT pg_temp.ganti('cod_collect', 'ARRAY[''SUPER_ADMIN'',''DRIVER'',''CONTAINER_DRIVER'',''WAREHOUSE'',''HUB_MANAGER'']', 'ARRAY[''SUPER_ADMIN'',''DRIVER'',''CONTAINER_DRIVER'']');
SELECT pg_temp.ganti('cod_list', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''FINANCE'',''HUB_MANAGER'',''DRIVER'',''CONTAINER_DRIVER'',''WAREHOUSE'',''MITRA_POS'']', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''FINANCE'',''DRIVER'',''CONTAINER_DRIVER'',''MITRA_POS'']');

-- 2. Peran Kepala Cabang
ALTER TABLE public.employee_profiles DROP CONSTRAINT IF EXISTS employee_profiles_role_chk;
ALTER TABLE public.employee_profiles ADD CONSTRAINT employee_profiles_role_chk CHECK (role IN ('SUPER_ADMIN','OWNER','HUB_MANAGER','MITRA_POS','DRIVER','WAREHOUSE','CONTAINER_DRIVER','HRD','KONTEN','FINANCE','FINANCE_CABANG','KEPALA_CABANG','CS_SALES','MV','MV_MASTER','DEPO','DISPATCHER'));
ALTER TABLE public.staff_invites DROP CONSTRAINT IF EXISTS staff_invites_role_chk;
ALTER TABLE public.staff_invites ADD CONSTRAINT staff_invites_role_chk CHECK (role IN ('SUPER_ADMIN','OWNER','HUB_MANAGER','MITRA_POS','DRIVER','WAREHOUSE','CONTAINER_DRIVER','HRD','KONTEN','FINANCE','FINANCE_CABANG','KEPALA_CABANG','CS_SALES','MV','MV_MASTER','DEPO','DISPATCHER'));

SELECT pg_temp.ganti('owner_create_staff', '''DEPO'',''DISPATCHER'',''FINANCE_CABANG'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''', '''DEPO'',''DISPATCHER'',''FINANCE_CABANG'',''KEPALA_CABANG'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''');
SELECT pg_temp.ganti('owner_update_staff', '''DEPO'',''DISPATCHER'',''FINANCE_CABANG'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''', '''DEPO'',''DISPATCHER'',''FINANCE_CABANG'',''KEPALA_CABANG'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''');
SELECT pg_temp.ganti('owner_update_staff', '''DEPO'',''DISPATCHER'',''FINANCE_CABANG'') AND p_branch IS NULL', '''DEPO'',''DISPATCHER'',''FINANCE_CABANG'',''KEPALA_CABANG'') AND p_branch IS NULL');

-- Melihat resi cabang sendiri (asal atau tujuan), tanpa hak mengubah
SELECT pg_temp.ganti('can_see', '''HUB_MANAGER'',''WAREHOUSE'',''MITRA_POS'',''DEPO'',''CS_SALES'',''FINANCE_CABANG'')', '''HUB_MANAGER'',''WAREHOUSE'',''MITRA_POS'',''DEPO'',''CS_SALES'',''FINANCE_CABANG'',''KEPALA_CABANG'')');
SELECT pg_temp.ganti('staff_list_shipments', '''DEPO'',''DRIVER'',''WAREHOUSE'',''CONTAINER_DRIVER'',''FINANCE'',''CS_SALES'']', '''DEPO'',''DRIVER'',''WAREHOUSE'',''CONTAINER_DRIVER'',''FINANCE'',''CS_SALES'',''KEPALA_CABANG'']');
SELECT pg_temp.ganti('staff_list_shipments', '''HUB_MANAGER'',''WAREHOUSE'',''MITRA_POS'',''DEPO'',''CS_SALES'') AND', '''HUB_MANAGER'',''WAREHOUSE'',''MITRA_POS'',''DEPO'',''CS_SALES'',''KEPALA_CABANG'') AND');
SELECT pg_temp.ganti('staff_get_shipment', '''FINANCE'',''FINANCE_CABANG'',''CS_SALES'',''MV'',''MV_MASTER'']', '''FINANCE'',''FINANCE_CABANG'',''KEPALA_CABANG'',''CS_SALES'',''MV'',''MV_MASTER'']');
SELECT pg_temp.ganti('staff_get_shipment', 'r IN (''SUPER_ADMIN'',''OWNER'',''HUB_MANAGER'',''MITRA_POS'',''DEPO'',''FINANCE'',''MV'',''MV_MASTER'')', 'r IN (''SUPER_ADMIN'',''OWNER'',''KEPALA_CABANG'',''HUB_MANAGER'',''MITRA_POS'',''DEPO'',''FINANCE'',''MV'',''MV_MASTER'')');
-- Kendala terbuka cabang sendiri (daftar dan hitungan memakai can_see)
SELECT pg_temp.ganti('issue_list', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''HUB_MANAGER'',''WAREHOUSE'',''MITRA_POS'']', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''HUB_MANAGER'',''WAREHOUSE'',''MITRA_POS'',''KEPALA_CABANG'']');
SELECT pg_temp.ganti('issue_count', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''HUB_MANAGER'',''WAREHOUSE'',''MITRA_POS'']', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''HUB_MANAGER'',''WAREHOUSE'',''MITRA_POS'',''KEPALA_CABANG'']');
-- Kehadiran cabang: Kepala Cabang hanya melihat cabangnya
SELECT pg_temp.ganti('hr_hari_ini', 'PERFORM public.require_role(ARRAY[''HRD'',''SUPER_ADMIN'',''OWNER'',''FINANCE'']);',
  'IF public.require_role(ARRAY[''HRD'',''SUPER_ADMIN'',''OWNER'',''FINANCE'',''KEPALA_CABANG'']) = ''KEPALA_CABANG'' THEN p_branch := public.my_branch(); END IF;');

-- Beranda Kepala Cabang: angka kinerja cabang sendiri (hanya baca)
CREATE OR REPLACE FUNCTION public.kacab_dashboard(p_days int DEFAULT 30) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  b uuid := public.my_branch();
  d int := least(greatest(coalesce(p_days, 30), 1), 365);
  today date := (now() AT TIME ZONE 'Asia/Makassar')::date;
  t0 timestamptz := (today - d + 1)::timestamp AT TIME ZONE 'Asia/Makassar';
BEGIN
  PERFORM public.require_role(ARRAY['KEPALA_CABANG']);
  RETURN jsonb_build_object(
    'cabang', (SELECT name FROM public.branches_partners WHERE id = b),
    'hari', d,
    'dibuat', (SELECT count(*) FROM public.shipments s WHERE s.origin_id = b AND s.created_at >= t0 AND s.status <> 'CANCELLED'),
    'batal', (SELECT count(*) FROM public.shipments s WHERE s.origin_id = b AND s.created_at >= t0 AND s.status = 'CANCELLED'),
    'selesaiTujuan', (SELECT count(*) FROM public.shipments s WHERE s.dest_id = b AND s.status = 'DELIVERED' AND s.updated_at >= t0),
    'akanTiba', (SELECT count(*) FROM public.shipments s WHERE s.dest_id = b AND s.origin_id <> b AND s.status NOT IN ('DELIVERED','CANCELLED')),
    'aktifAsal', (SELECT count(*) FROM public.shipments s WHERE s.origin_id = b AND s.status NOT IN ('DELIVERED','CANCELLED')),
    'kendalaTerbuka', (SELECT count(*) FROM public.shipment_issues i JOIN public.shipments s ON s.id = i.shipment_id WHERE i.status = 'OPEN' AND (s.origin_id = b OR s.dest_id = b)),
    'tagihan', jsonb_build_object(
      'diterbitkan', (SELECT coalesce(sum(i.total), 0) FROM public.invoices i JOIN public.shipments s ON s.id = i.shipment_id WHERE s.origin_id = b AND i.status <> 'VOID' AND i.created_at >= t0),
      'belumLunas', (SELECT coalesce(sum(i.total), 0) FROM public.invoices i JOIN public.shipments s ON s.id = i.shipment_id WHERE s.origin_id = b AND i.status IN ('UNPAID','PARTIAL','OVERDUE'))),
    'kas', jsonb_build_object(
      'tutupHariIni', (SELECT count(*) FROM public.cash_closings c WHERE c.branch_id = b AND c.closing_date = today),
      'selisih', (SELECT coalesce(sum(c.diff), 0) FROM public.cash_closings c WHERE c.branch_id = b AND c.closing_date >= today - d + 1),
      'selisihJumlah', (SELECT count(*) FROM public.cash_closings c WHERE c.branch_id = b AND c.closing_date >= today - d + 1 AND c.diff <> 0)),
    'tren', coalesce((SELECT jsonb_agg(jsonb_build_object('tgl', g.tgl, 'resi', (SELECT count(*) FROM public.shipments s WHERE s.origin_id = b AND (s.created_at AT TIME ZONE 'Asia/Makassar')::date = g.tgl)) ORDER BY g.tgl)
      FROM (SELECT generate_series(today - 13, today, interval '1 day')::date AS tgl) g), '[]'::jsonb),
    'petugas', coalesce((SELECT jsonb_agg(jsonb_build_object('nama', x.nama, 'peran', x.peran, 'resi', x.n) ORDER BY x.n DESC)
      FROM (SELECT u.full_name AS nama, ep.role AS peran, count(*) AS n FROM public.shipments s JOIN public.users u ON u.id = s.created_by
              JOIN public.employee_profiles ep ON ep.user_id = u.id WHERE s.origin_id = b AND s.created_at >= t0 GROUP BY u.full_name, ep.role ORDER BY n DESC LIMIT 8) x), '[]'::jsonb));
END $$;
REVOKE ALL ON FUNCTION public.kacab_dashboard(int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.kacab_dashboard(int) TO authenticated;
