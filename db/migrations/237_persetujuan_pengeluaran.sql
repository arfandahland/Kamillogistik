-- 237: Pengeluaran yang dicatat Admin Keuangan Cabang menunggu persetujuan Finance Pusat (arahan pemilik, 28 Des 2026).
-- Pengeluaran gerai Kasir dan Super Admin tetap langsung berlaku. Total dan laporan pajak hanya menghitung status AKTIF.
ALTER TABLE public.pengeluaran DROP CONSTRAINT IF EXISTS pengeluaran_status_check;
ALTER TABLE public.pengeluaran ADD CONSTRAINT pengeluaran_status_check CHECK (status IN ('MENUNGGU','AKTIF','BATAL','DITOLAK'));
ALTER TABLE public.pengeluaran
  ADD COLUMN IF NOT EXISTS diputus_by uuid REFERENCES public.users(id),
  ADD COLUMN IF NOT EXISTS diputus_at timestamptz;

CREATE OR REPLACE FUNCTION public._pengeluaran_tunggu() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF public.my_role() = 'FINANCE_CABANG' THEN NEW.status := 'MENUNGGU'; END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public._pengeluaran_tunggu() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS pengeluaran_tunggu ON public.pengeluaran;
CREATE TRIGGER pengeluaran_tunggu BEFORE INSERT ON public.pengeluaran FOR EACH ROW EXECUTE FUNCTION public._pengeluaran_tunggu();

-- Admin Keuangan Cabang hanya bisa membatalkan selagi menunggu; yang sudah disetujui hanya bisa dibatalkan peran lain yang berhak.
DO $mig$
DECLARE d text;
BEGIN
  d := pg_get_functiondef('public.pengeluaran_batal(uuid,text)'::regprocedure);
  IF position($$status = 'AKTIF' AND ($$ IN d) = 0 THEN RAISE EXCEPTION 'pola pengeluaran_batal tidak ditemukan'; END IF;
  d := replace(d, $$status = 'AKTIF' AND ($$, $$status IN ('MENUNGGU', CASE WHEN r = 'FINANCE_CABANG' THEN 'MENUNGGU' ELSE 'AKTIF' END) AND ($$);
  EXECUTE d;
END $mig$;

CREATE OR REPLACE FUNCTION public.pengeluaran_putuskan(p_id uuid, p_setuju boolean, p_alasan text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['FINANCE','SUPER_ADMIN']);
  IF p_setuju IS NULL THEN RAISE EXCEPTION 'Pilih setuju atau tolak.'; END IF;
  IF NOT p_setuju AND length(btrim(coalesce(p_alasan, ''))) < 5 THEN RAISE EXCEPTION 'Tulis alasan penolakan (minimal 5 huruf).'; END IF;
  UPDATE public.pengeluaran SET status = CASE WHEN p_setuju THEN 'AKTIF' ELSE 'DITOLAK' END,
         batal_alasan = CASE WHEN p_setuju THEN NULL ELSE left(btrim(p_alasan), 300) END, diputus_by = auth.uid(), diputus_at = now()
   WHERE id = p_id AND status = 'MENUNGGU';
  IF NOT FOUND THEN RAISE EXCEPTION 'Pengajuan tidak ditemukan atau sudah diputuskan.'; END IF;
  PERFORM public.log_audit(CASE WHEN p_setuju THEN 'pengeluaran_setuju' ELSE 'pengeluaran_tolak' END, 'pengeluaran', p_id, NULL, jsonb_build_object('alasan', p_alasan));
  RETURN jsonb_build_object('ok', true);
END $$;
REVOKE ALL ON FUNCTION public.pengeluaran_putuskan(uuid, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pengeluaran_putuskan(uuid, boolean, text) TO authenticated;

-- Semua pengajuan yang menunggu, dari tanggal berapa pun.
CREATE OR REPLACE FUNCTION public.pengeluaran_menunggu() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['FINANCE','SUPER_ADMIN','OWNER']);
  RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'tanggal', x.tanggal, 'kategori', x.kategori, 'jumlah', x.jumlah, 'ket', x.keterangan,
      'cabang', bp.name, 'pencatat', u.full_name, 'vendor', x.vendor, 'noNota', x.no_nota, 'adaFoto', x.foto IS NOT NULL) ORDER BY x.created_at), '[]'::jsonb)
    FROM (SELECT * FROM public.pengeluaran y WHERE y.status = 'MENUNGGU' ORDER BY y.created_at LIMIT 300) x
    JOIN public.branches_partners bp ON bp.id = x.branch_id LEFT JOIN public.users u ON u.id = x.dicatat_by);
END $$;
REVOKE ALL ON FUNCTION public.pengeluaran_menunggu() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pengeluaran_menunggu() TO authenticated;

-- Foto nota, supaya bisa diperiksa sebelum disetujui.
CREATE OR REPLACE FUNCTION public.pengeluaran_foto(p_id uuid) RETURNS text
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text;
BEGIN
  r := public.require_role(ARRAY['FINANCE_CABANG','MITRA_POS','FINANCE','SUPER_ADMIN','OWNER']);
  RETURN (SELECT foto FROM public.pengeluaran WHERE id = p_id AND (r IN ('FINANCE','SUPER_ADMIN','OWNER') OR branch_id = public.my_branch()));
END $$;
REVOKE ALL ON FUNCTION public.pengeluaran_foto(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pengeluaran_foto(uuid) TO authenticated;
