-- 243: Kepala Cabang (arahan pemilik, 28 Des 2026): kesiapan tim tiap pagi, laporan harian dan bulanan yang dikirim ke pusat.
CREATE TABLE IF NOT EXISTS public.laporan_cabang (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id uuid NOT NULL REFERENCES public.branches_partners(id),
  jenis text NOT NULL CHECK (jenis IN ('HARIAN','BULANAN')),
  periode date NOT NULL,
  isi jsonb NOT NULL,
  catatan text,
  dikirim_by uuid REFERENCES public.users(id),
  dikirim_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (branch_id, jenis, periode)
);
ALTER TABLE public.laporan_cabang ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.laporan_cabang FROM PUBLIC, anon, authenticated;

-- Seluruh karyawan cabang hari ini: hadir, izin/cuti/sakit, atau belum absen.
CREATE OR REPLACE FUNCTION public.kacab_tim_hari_ini() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['KEPALA_CABANG']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('nama', x.full_name, 'jabatan', x.position, 'status', x.st, 'jam', x.jam) ORDER BY CASE x.st WHEN 'BELUM' THEN 0 WHEN 'HADIR' THEN 2 ELSE 1 END, x.full_name)
    FROM (SELECT h.full_name, h.position,
        CASE WHEN a.id IS NOT NULL THEN 'HADIR' ELSE coalesce((SELECT l.kind FROM public.hr_leaves l WHERE l.user_id = h.user_id AND l.status = 'DISETUJUI' AND (now() AT TIME ZONE b.absen_zona)::date BETWEEN l.from_date AND l.to_date LIMIT 1), 'BELUM') END AS st,
        to_char(a.check_in AT TIME ZONE b.absen_zona, 'HH24:MI') AS jam
      FROM public.hr_employees h JOIN public.branches_partners b ON b.id = h.branch_id
      LEFT JOIN public.hr_absensi a ON a.employee_id = h.id AND a.work_date = (now() AT TIME ZONE b.absen_zona)::date
     WHERE h.status = 'ACTIVE' AND h.branch_id = public.my_branch() AND coalesce(h.joined_on, current_date) <= (now() AT TIME ZONE b.absen_zona)::date) x), '[]'::jsonb);
END $$;

-- Angka kinerja satu cabang pada satu hari atau satu bulan.
CREATE OR REPLACE FUNCTION public._laporan_isi(b uuid, p_dari date, p_sampai date) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  WITH s AS (SELECT id, origin_id, dest_id, status::text AS st, updated_at, extra, (created_at AT TIME ZONE 'Asia/Makassar')::date AS tgl FROM public.shipments WHERE origin_id = b OR dest_id = b)
  SELECT jsonb_build_object(
    'resiDibuat', (SELECT count(*) FROM s WHERE origin_id = b AND st <> 'CANCELLED' AND tgl BETWEEN p_dari AND p_sampai),
    'resiBatal', (SELECT count(*) FROM s WHERE origin_id = b AND st = 'CANCELLED' AND tgl BETWEEN p_dari AND p_sampai),
    'omset', coalesce((SELECT sum((extra->'tagihanKasir'->>'total')::bigint - coalesce((extra->'tagihanKasir'->>'ppn')::bigint, 0)) FROM s
        WHERE origin_id = b AND st <> 'CANCELLED' AND extra->'tagihanKasir'->>'total' IS NOT NULL
          AND (coalesce(nullif(extra->'tagihanKasir'->>'at', '')::timestamptz, tgl::timestamp AT TIME ZONE 'Asia/Makassar') AT TIME ZONE 'Asia/Makassar')::date BETWEEN p_dari AND p_sampai), 0)
      + coalesce((SELECT sum(i.total - coalesce((i.calc_snapshot->>'ppn')::bigint, 0)) FROM public.invoices i JOIN s ON s.id = i.shipment_id
        WHERE s.origin_id = b AND s.st <> 'CANCELLED' AND i.status <> 'VOID' AND s.extra->'tagihanKasir'->>'total' IS NULL AND (i.created_at AT TIME ZONE 'Asia/Makassar')::date BETWEEN p_dari AND p_sampai), 0),
    'sampaiTujuan', (SELECT count(*) FROM s WHERE dest_id = b AND st = 'DELIVERED' AND (updated_at AT TIME ZONE 'Asia/Makassar')::date BETWEEN p_dari AND p_sampai),
    'kendalaBaru', (SELECT count(*) FROM public.shipment_issues i JOIN s ON s.id = i.shipment_id WHERE (i.opened_at AT TIME ZONE 'Asia/Makassar')::date BETWEEN p_dari AND p_sampai),
    'kendalaTerbuka', (SELECT count(*) FROM public.shipment_issues i JOIN s ON s.id = i.shipment_id WHERE i.status = 'OPEN'),
    'tutupKas', (SELECT count(*) FROM public.cash_closings c WHERE c.branch_id = b AND c.closing_date BETWEEN p_dari AND p_sampai),
    'uangKas', (SELECT coalesce(sum(c.cash_counted + c.transfer_system), 0) FROM public.cash_closings c WHERE c.branch_id = b AND c.closing_date BETWEEN p_dari AND p_sampai),
    'selisihKas', (SELECT count(*) FROM public.cash_closings c WHERE c.branch_id = b AND c.closing_date BETWEEN p_dari AND p_sampai AND c.diff <> 0),
    'karyawan', (SELECT count(*) FROM public.hr_employees h WHERE h.branch_id = b AND h.status = 'ACTIVE'),
    'kehadiran', (SELECT count(*) FROM public.hr_absensi a JOIN public.hr_employees h ON h.id = a.employee_id WHERE h.branch_id = b AND a.work_date BETWEEN p_dari AND p_sampai))
$$;
REVOKE ALL ON FUNCTION public._laporan_isi(uuid, date, date) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.kacab_laporan(p_jenis text, p_tanggal date) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid; hari date := (now() AT TIME ZONE 'Asia/Makassar')::date; d1 date; d2 date;
BEGIN
  PERFORM public.require_role(ARRAY['KEPALA_CABANG']);
  b := public.my_branch();
  IF b IS NULL THEN RAISE EXCEPTION 'Akun ini belum punya cabang.'; END IF;
  IF p_jenis NOT IN ('HARIAN','BULANAN') OR p_tanggal IS NULL OR p_tanggal > hari THEN RAISE EXCEPTION 'Tanggal laporan tidak benar.'; END IF;
  d1 := CASE WHEN p_jenis = 'HARIAN' THEN p_tanggal ELSE date_trunc('month', p_tanggal)::date END;
  d2 := CASE WHEN p_jenis = 'HARIAN' THEN p_tanggal ELSE least(hari, (date_trunc('month', p_tanggal) + interval '1 month - 1 day')::date) END;
  RETURN jsonb_build_object('jenis', p_jenis, 'periode', d1, 'isi', public._laporan_isi(b, d1, d2),
    'kirim', (SELECT jsonb_build_object('at', l.dikirim_at, 'catatan', l.catatan) FROM public.laporan_cabang l WHERE l.branch_id = b AND l.jenis = p_jenis AND l.periode = d1));
END $$;

CREATE OR REPLACE FUNCTION public.kacab_laporan_kirim(p_jenis text, p_tanggal date, p_catatan text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r jsonb; n uuid;
BEGIN
  r := public.kacab_laporan(p_jenis, p_tanggal);
  INSERT INTO public.laporan_cabang(branch_id, jenis, periode, isi, catatan, dikirim_by)
    VALUES (public.my_branch(), p_jenis, (r->>'periode')::date, r->'isi', nullif(left(btrim(coalesce(p_catatan, '')), 500), ''), auth.uid())
  ON CONFLICT (branch_id, jenis, periode) DO UPDATE SET isi = excluded.isi, catatan = excluded.catatan, dikirim_by = excluded.dikirim_by, dikirim_at = now()
  RETURNING id INTO n;
  PERFORM public.log_audit('kacab_laporan_kirim', 'laporan_cabang', n, NULL, jsonb_build_object('jenis', p_jenis, 'periode', r->>'periode'));
  RETURN jsonb_build_object('ok', true);
END $$;

-- Laporan yang sudah dikirim cabang, dibaca pusat.
CREATE OR REPLACE FUNCTION public.laporan_cabang_masuk() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','FINANCE']);
  RETURN coalesce((SELECT jsonb_agg(x.j ORDER BY x.at DESC) FROM (
    SELECT l.dikirim_at AS at, jsonb_build_object('id', l.id, 'cabang', b.name, 'jenis', l.jenis, 'periode', l.periode, 'isi', l.isi, 'catatan', l.catatan, 'oleh', u.full_name, 'at', l.dikirim_at) AS j
      FROM public.laporan_cabang l JOIN public.branches_partners b ON b.id = l.branch_id LEFT JOIN public.users u ON u.id = l.dikirim_by
     ORDER BY l.dikirim_at DESC LIMIT 200) x), '[]'::jsonb);
END $$;

DO $mig$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['kacab_tim_hari_ini()','kacab_laporan(text,date)','kacab_laporan_kirim(text,date,text)','laporan_cabang_masuk()'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $mig$;
