-- 114: Peran Sales Marketing.
--  * Kasir memilih marketing yang menangani pelanggan saat menerbitkan resi (kolom shipments.marketing_user_id).
--  * Marketing melihat resi, omzet, dan capaian target miliknya sendiri. Super Admin menetapkan target bulanan per marketing.
--  * Pemilik, Finance, Admin Keuangan Cabang, dan Kepala Cabang melihat laporan per marketing (hanya baca).

ALTER TABLE public.employee_profiles DROP CONSTRAINT IF EXISTS employee_profiles_role_chk;
ALTER TABLE public.employee_profiles ADD CONSTRAINT employee_profiles_role_chk CHECK (role IN ('SUPER_ADMIN','OWNER','HUB_MANAGER','MITRA_POS','DRIVER','WAREHOUSE','CONTAINER_DRIVER','HRD','KONTEN','FINANCE','FINANCE_CABANG','KEPALA_CABANG','CS_SALES','MV','MV_MASTER','DEPO','DISPATCHER','MARKETING'));
ALTER TABLE public.staff_invites DROP CONSTRAINT IF EXISTS staff_invites_role_chk;
ALTER TABLE public.staff_invites ADD CONSTRAINT staff_invites_role_chk CHECK (role IN ('SUPER_ADMIN','OWNER','HUB_MANAGER','MITRA_POS','DRIVER','WAREHOUSE','CONTAINER_DRIVER','HRD','KONTEN','FINANCE','FINANCE_CABANG','KEPALA_CABANG','CS_SALES','MV','MV_MASTER','DEPO','DISPATCHER','MARKETING'));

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

-- Akun Marketing dibuat Super Admin seperti peran lain
SELECT pg_temp.ganti('owner_create_staff', '''FINANCE_CABANG'',''KEPALA_CABANG'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''', '''FINANCE_CABANG'',''KEPALA_CABANG'',''MARKETING'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''');
SELECT pg_temp.ganti('owner_update_staff', '''FINANCE_CABANG'',''KEPALA_CABANG'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''', '''FINANCE_CABANG'',''KEPALA_CABANG'',''MARKETING'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''');

ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS marketing_user_id uuid REFERENCES public.users(id);
CREATE INDEX IF NOT EXISTS shipments_marketing_idx ON public.shipments (marketing_user_id, created_at DESC) WHERE marketing_user_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.marketing_target (
  user_id uuid NOT NULL REFERENCES public.users(id),
  bulan date NOT NULL CHECK (bulan = date_trunc('month', bulan)::date),
  target bigint NOT NULL CHECK (target >= 0 AND target <= 100000000000),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, bulan)
);
ALTER TABLE public.marketing_target ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.marketing_target FROM PUBLIC, anon, authenticated;

-- Daftar marketing aktif untuk pilihan Kasir (nama saja, tanpa kontak)
CREATE OR REPLACE FUNCTION public.marketing_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','MITRA_POS','FINANCE','FINANCE_CABANG','KEPALA_CABANG','CS_SALES','HUB_MANAGER']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', u.id, 'nama', u.full_name, 'cabang', b.name) ORDER BY u.full_name)
    FROM public.employee_profiles ep JOIN public.users u ON u.id = ep.user_id LEFT JOIN public.branches_partners b ON b.id = ep.branch_id
    WHERE ep.role = 'MARKETING' AND u.status = 'ACTIVE'), '[]'::jsonb);
END $$;

-- Kasir mengaitkan resi dengan marketing (atau mengosongkan dengan NULL)
CREATE OR REPLACE FUNCTION public.resi_set_marketing(p_id uuid, p_marketing uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; lama uuid;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','MITRA_POS']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Resi tidak ditemukan.'; END IF;
  IF public.my_role() = 'MITRA_POS' AND s.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Resi ini bukan dari cabang Anda.'; END IF;
  IF p_marketing IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.employee_profiles WHERE user_id = p_marketing AND role = 'MARKETING') THEN RAISE EXCEPTION 'Marketing tidak ditemukan.'; END IF;
  lama := s.marketing_user_id;
  IF lama IS NOT DISTINCT FROM p_marketing THEN RETURN jsonb_build_object('ok', true); END IF;
  UPDATE public.shipments SET marketing_user_id = p_marketing, updated_at = now() WHERE id = p_id;
  PERFORM public.log_audit('resi_set_marketing', 'shipments', p_id, jsonb_build_object('marketing', lama), jsonb_build_object('marketing', p_marketing));
  RETURN jsonb_build_object('ok', true);
END $$;

-- Pembatas pandang: Marketing hanya miliknya; Finance Cabang dan Kepala Cabang hanya resi cabangnya (asal atau tujuan); lainnya semua
CREATE OR REPLACE FUNCTION public._marketing_boleh(s public.shipments) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT CASE public.my_role()
    WHEN 'MARKETING' THEN s.marketing_user_id = auth.uid()
    WHEN 'FINANCE_CABANG' THEN s.origin_id = public.my_branch() OR s.dest_id = public.my_branch()
    WHEN 'KEPALA_CABANG' THEN public.my_branch() IS NULL OR s.origin_id = public.my_branch() OR s.dest_id = public.my_branch()
    ELSE true END
$$;

-- Nama marketing untuk sekumpulan resi (tampil di daftar Finance dan Keuangan Cabang)
CREATE OR REPLACE FUNCTION public.marketing_nama_resi(p_ids uuid[]) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','FINANCE','FINANCE_CABANG','KEPALA_CABANG','MITRA_POS','MARKETING','HUB_MANAGER','CS_SALES']);
  RETURN coalesce((SELECT jsonb_object_agg(s.id::text, u.full_name)
    FROM public.shipments s JOIN public.users u ON u.id = s.marketing_user_id
    WHERE s.id = ANY(p_ids[1:300]) AND public._marketing_boleh(s)), '{}'::jsonb);
END $$;

-- Dasbor satu marketing: angka bulan ini, target, dan resi terbaru
CREATE OR REPLACE FUNCTION public.marketing_dashboard(p_user uuid DEFAULT NULL, p_bulan date DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  uid uuid; r text := public.my_role();
  hari date := (now() AT TIME ZONE 'Asia/Makassar')::date;
  b0 date := date_trunc('month', coalesce(p_bulan, hari))::date;
  f timestamptz; t timestamptz; tgt bigint; nama text;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','FINANCE','FINANCE_CABANG','KEPALA_CABANG','MARKETING']);
  uid := CASE WHEN r = 'MARKETING' THEN auth.uid() ELSE p_user END;
  IF uid IS NULL THEN RAISE EXCEPTION 'Pilih marketing.'; END IF;
  SELECT u.full_name INTO nama FROM public.users u JOIN public.employee_profiles ep ON ep.user_id = u.id WHERE u.id = uid AND ep.role = 'MARKETING';
  IF nama IS NULL THEN RAISE EXCEPTION 'Marketing tidak ditemukan.'; END IF;
  f := b0::timestamp AT TIME ZONE 'Asia/Makassar'; t := (b0 + interval '1 month')::date::timestamp AT TIME ZONE 'Asia/Makassar';
  SELECT target INTO tgt FROM public.marketing_target WHERE user_id = uid AND bulan = b0;
  RETURN jsonb_build_object(
    'id', uid, 'nama', nama, 'bulan', b0, 'target', tgt,
    'resi', (SELECT count(*) FROM public.shipments s WHERE s.marketing_user_id = uid AND s.status <> 'CANCELLED' AND s.created_at >= f AND s.created_at < t AND public._marketing_boleh(s)),
    'resiHariIni', (SELECT count(*) FROM public.shipments s WHERE s.marketing_user_id = uid AND s.status <> 'CANCELLED' AND s.created_at >= hari::timestamp AT TIME ZONE 'Asia/Makassar' AND public._marketing_boleh(s)),
    'omzet', (SELECT coalesce(sum(i.total), 0) FROM public.shipments s JOIN public.invoices i ON i.shipment_id = s.id AND i.status <> 'VOID' WHERE s.marketing_user_id = uid AND s.status <> 'CANCELLED' AND s.created_at >= f AND s.created_at < t AND public._marketing_boleh(s)),
    'lunas', (SELECT coalesce(sum(i.total), 0) FROM public.shipments s JOIN public.invoices i ON i.shipment_id = s.id AND i.status = 'PAID' WHERE s.marketing_user_id = uid AND s.status <> 'CANCELLED' AND s.created_at >= f AND s.created_at < t AND public._marketing_boleh(s)),
    'tren', (SELECT coalesce(jsonb_agg(jsonb_build_object('d', g.d, 'n', coalesce(c.n, 0)) ORDER BY g.d), '[]'::jsonb)
      FROM generate_series(hari - 6, hari, interval '1 day') g(d)
      LEFT JOIN (SELECT (s.created_at AT TIME ZONE 'Asia/Makassar')::date d, count(*) n FROM public.shipments s WHERE s.marketing_user_id = uid AND s.status <> 'CANCELLED' AND s.created_at >= (hari - 6)::timestamp AT TIME ZONE 'Asia/Makassar' AND public._marketing_boleh(s) GROUP BY 1) c ON c.d = g.d::date),
    'pelanggan', (SELECT coalesce(jsonb_agg(x), '[]'::jsonb) FROM (SELECT s.sender_name AS nama, count(*) AS resi, coalesce(sum(i.total), 0) AS omzet
      FROM public.shipments s LEFT JOIN public.invoices i ON i.shipment_id = s.id AND i.status <> 'VOID'
      WHERE s.marketing_user_id = uid AND s.status <> 'CANCELLED' AND s.created_at >= f AND s.created_at < t AND public._marketing_boleh(s)
      GROUP BY s.sender_name ORDER BY count(*) DESC, 1 LIMIT 8) x));
END $$;

-- Laporan semua marketing dalam rentang tanggal: resi, omzet, target, capaian
CREATE OR REPLACE FUNCTION public.marketing_report(p_from date DEFAULT NULL, p_to date DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  hari date := (now() AT TIME ZONE 'Asia/Makassar')::date;
  d1 date := coalesce(p_from, date_trunc('month', hari)::date); d2 date := coalesce(p_to, hari);
  f timestamptz; t timestamptz; b0 date;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','FINANCE','FINANCE_CABANG','KEPALA_CABANG']);
  IF d2 < d1 THEN RAISE EXCEPTION 'Tanggal akhir lebih awal dari tanggal awal.'; END IF;
  f := d1::timestamp AT TIME ZONE 'Asia/Makassar'; t := (d2 + 1)::timestamp AT TIME ZONE 'Asia/Makassar'; b0 := date_trunc('month', d2)::date;
  RETURN jsonb_build_object('dari', d1, 'sampai', d2,
    'baris', coalesce((SELECT jsonb_agg(x ORDER BY (x->>'omzet')::bigint DESC, x->>'nama') FROM (
      SELECT jsonb_build_object('id', u.id, 'nama', u.full_name, 'cabang', b.name,
        'resi', count(s.id), 'omzet', coalesce(sum(i.total), 0),
        'target', (SELECT mt.target FROM public.marketing_target mt WHERE mt.user_id = u.id AND mt.bulan = b0)) AS x
      FROM public.employee_profiles ep JOIN public.users u ON u.id = ep.user_id LEFT JOIN public.branches_partners b ON b.id = ep.branch_id
      LEFT JOIN public.shipments s ON s.marketing_user_id = u.id AND s.status <> 'CANCELLED' AND s.created_at >= f AND s.created_at < t AND public._marketing_boleh(s)
      LEFT JOIN public.invoices i ON i.shipment_id = s.id AND i.status <> 'VOID'
      WHERE ep.role = 'MARKETING' AND u.status = 'ACTIVE' GROUP BY u.id, u.full_name, b.name) q), '[]'::jsonb),
    'tanpaMarketing', (SELECT count(*) FROM public.shipments s WHERE s.marketing_user_id IS NULL AND s.status <> 'CANCELLED' AND s.created_at >= f AND s.created_at < t AND public._marketing_boleh(s)));
END $$;

-- Daftar resi yang ditangani seorang marketing
CREATE OR REPLACE FUNCTION public.marketing_resi_list(p_user uuid DEFAULT NULL, p_from date DEFAULT NULL, p_to date DEFAULT NULL, p_limit int DEFAULT 200) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  uid uuid; hari date := (now() AT TIME ZONE 'Asia/Makassar')::date;
  d1 date := coalesce(p_from, date_trunc('month', hari)::date); d2 date := coalesce(p_to, hari);
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','FINANCE','FINANCE_CABANG','KEPALA_CABANG','MARKETING']);
  uid := CASE WHEN public.my_role() = 'MARKETING' THEN auth.uid() ELSE p_user END;
  RETURN coalesce((SELECT jsonb_agg(x ORDER BY (x->>'at') DESC) FROM (
    SELECT jsonb_build_object('id', s.id, 'resiNo', s.resi_no, 'at', s.created_at, 'pelanggan', s.sender_name, 'tujuan', d.city, 'status', s.status,
      'total', i.total, 'invoiceStatus', i.status, 'marketing', um.full_name) AS x
    FROM public.shipments s JOIN public.branches_partners d ON d.id = s.dest_id LEFT JOIN public.users um ON um.id = s.marketing_user_id
    LEFT JOIN LATERAL (SELECT i2.total, i2.status FROM public.invoices i2 WHERE i2.shipment_id = s.id AND i2.status <> 'VOID' ORDER BY i2.created_at DESC LIMIT 1) i ON true
    WHERE (s.marketing_user_id = uid OR (uid IS NULL AND p_user IS NULL AND public.my_role() <> 'MARKETING' AND s.marketing_user_id IS NULL))
      AND s.status <> 'CANCELLED' AND s.created_at >= d1::timestamp AT TIME ZONE 'Asia/Makassar' AND s.created_at < (d2 + 1)::timestamp AT TIME ZONE 'Asia/Makassar'
      AND public._marketing_boleh(s)
    ORDER BY s.created_at DESC LIMIT least(greatest(p_limit, 1), 300)) q), '[]'::jsonb);
END $$;

-- Target bulanan per marketing (hanya Super Admin; nol atau kosong menghapus target)
CREATE OR REPLACE FUNCTION public.marketing_set_target(p_user uuid, p_bulan date, p_target bigint) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE b0 date := date_trunc('month', coalesce(p_bulan, (now() AT TIME ZONE 'Asia/Makassar')::date))::date;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN']);
  IF NOT EXISTS (SELECT 1 FROM public.employee_profiles WHERE user_id = p_user AND role = 'MARKETING') THEN RAISE EXCEPTION 'Marketing tidak ditemukan.'; END IF;
  IF p_target IS NULL OR p_target <= 0 THEN
    DELETE FROM public.marketing_target WHERE user_id = p_user AND bulan = b0;
  ELSE
    IF p_target > 100000000000 THEN RAISE EXCEPTION 'Target tidak masuk akal.'; END IF;
    INSERT INTO public.marketing_target(user_id, bulan, target) VALUES (p_user, b0, p_target)
      ON CONFLICT (user_id, bulan) DO UPDATE SET target = EXCLUDED.target, updated_at = now();
  END IF;
  PERFORM public.log_audit('marketing_set_target', 'marketing_target', p_user, NULL, jsonb_build_object('bulan', b0, 'target', p_target));
  RETURN jsonb_build_object('ok', true);
END $$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['marketing_list()','resi_set_marketing(uuid,uuid)','_marketing_boleh(public.shipments)','marketing_nama_resi(uuid[])','marketing_dashboard(uuid,date)','marketing_report(date,date)','marketing_resi_list(uuid,date,date,int)','marketing_set_target(uuid,date,bigint)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
