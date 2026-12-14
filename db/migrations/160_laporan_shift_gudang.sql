-- 160: Laporan akhir shift gudang masuk ke aplikasi Pemilik (arahan pemilik, 14 Des 2026).
-- Dua jalur: Kepala gudang menekan "Kirim ke Pemilik" kapan saja, dan sistem merekam otomatis tiap malam (23.30 Wita)
-- untuk semua cabang yang punya Kepala gudang. Satu laporan per cabang per hari; rekaman terbaru menimpa yang lama.
CREATE TABLE IF NOT EXISTS public.laporan_shift (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id uuid NOT NULL REFERENCES public.branches_partners(id) ON DELETE CASCADE,
  tanggal date NOT NULL,
  isi jsonb NOT NULL,
  sumber text NOT NULL CHECK (sumber IN ('MANUAL','OTOMATIS')),
  dibuat_oleh uuid,
  dibuat_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (branch_id, tanggal)
);
ALTER TABLE public.laporan_shift ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.laporan_shift FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public._shift_rekam(b uuid, p_sumber text, p_oleh uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  today date := (now() AT TIME ZONE 'Asia/Makassar')::date;
  t0 timestamptz := (today::timestamp AT TIME ZONE 'Asia/Makassar');
  tomorrow timestamptz := ((today + 1)::timestamp AT TIME ZONE 'Asia/Makassar');
  isi jsonb;
BEGIN
  isi := jsonb_build_object(
    'resiBaru', (SELECT count(*) FROM public.shipments s WHERE s.origin_id = b AND s.created_at >= t0 AND s.created_at < tomorrow),
    'diterima', (SELECT count(*) FROM public.tracking_logs l JOIN public.shipments s ON s.id = l.shipment_id WHERE s.dest_id = b AND l.status = 'AT_DEST_HUB' AND l.server_ts >= t0 AND l.server_ts < tomorrow),
    'dimuat', (SELECT count(*) FROM public.tracking_logs l JOIN public.shipments s ON s.id = l.shipment_id WHERE s.origin_id = b AND l.status = 'LOADED' AND l.server_ts >= t0 AND l.server_ts < tomorrow),
    'terkirim', (SELECT count(*) FROM public.tracking_logs l JOIN public.shipments s ON s.id = l.shipment_id WHERE s.dest_id = b AND l.status = 'DELIVERED' AND l.server_ts >= t0 AND l.server_ts < tomorrow),
    'menungguProses', (SELECT count(*) FROM public.shipments s WHERE s.origin_id = b AND public._perlu_proses_asal(s)));
  INSERT INTO public.laporan_shift (branch_id, tanggal, isi, sumber, dibuat_oleh, dibuat_at)
  VALUES (b, today, isi, p_sumber, p_oleh, now())
  ON CONFLICT (branch_id, tanggal) DO UPDATE SET isi = EXCLUDED.isi, sumber = EXCLUDED.sumber, dibuat_oleh = EXCLUDED.dibuat_oleh, dibuat_at = now();
END $$;
REVOKE ALL ON FUNCTION public._shift_rekam(uuid, text, uuid) FROM PUBLIC, anon, authenticated;

-- Kepala gudang: kirim laporan hari ini ke Pemilik sekarang.
CREATE OR REPLACE FUNCTION public.shift_kirim() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid := public.my_branch();
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER']);
  IF b IS NULL THEN RAISE EXCEPTION 'Akun Anda belum terhubung ke cabang.'; END IF;
  PERFORM public._shift_rekam(b, 'MANUAL', auth.uid());
  RETURN jsonb_build_object('ok', true);
END $$;
REVOKE ALL ON FUNCTION public.shift_kirim() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.shift_kirim() TO authenticated;

-- Pemilik dan Super Admin: laporan 14 hari terakhir semua cabang.
CREATE OR REPLACE FUNCTION public.shift_laporan_daftar() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['OWNER','SUPER_ADMIN']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', z.id, 'cabang', z.cabang, 'tanggal', z.tanggal, 'isi', z.isi, 'sumber', z.sumber, 'at', z.dibuat_at) ORDER BY z.tanggal DESC, z.cabang)
    FROM (SELECT l.id, b.name AS cabang, l.tanggal, l.isi, l.sumber, l.dibuat_at FROM public.laporan_shift l JOIN public.branches_partners b ON b.id = l.branch_id
          WHERE l.tanggal >= (now() AT TIME ZONE 'Asia/Makassar')::date - 13 ORDER BY l.tanggal DESC, b.name LIMIT 100) z), '[]'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.shift_laporan_daftar() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.shift_laporan_daftar() TO authenticated;

-- Rekam otomatis semua cabang yang punya Kepala gudang aktif.
CREATE OR REPLACE FUNCTION public.shift_rekam_semua() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r record;
BEGIN
  FOR r IN SELECT DISTINCT e.branch_id FROM public.employee_profiles e JOIN public.users u ON u.id = e.user_id WHERE e.role = 'HUB_MANAGER' AND u.status = 'ACTIVE' AND e.branch_id IS NOT NULL LOOP
    PERFORM public._shift_rekam(r.branch_id, 'OTOMATIS', NULL);
  END LOOP;
END $$;
REVOKE ALL ON FUNCTION public.shift_rekam_semua() FROM PUBLIC, anon, authenticated;

-- Jadwal harian 23.30 Wita (15.30 UTC). Dilewati bila pg_cron tidak tersedia (mis. database uji lokal).
DO $$ BEGIN
  CREATE EXTENSION IF NOT EXISTS pg_cron;
  PERFORM cron.schedule('laporan-shift-harian', '30 15 * * *', 'SELECT public.shift_rekam_semua()');
EXCEPTION WHEN OTHERS THEN RAISE NOTICE 'pg_cron tidak tersedia, jadwal otomatis dilewati: %', SQLERRM;
END $$;
