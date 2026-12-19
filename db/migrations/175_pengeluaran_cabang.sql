-- Pengeluaran cabang (arahan pemilik, 19 Des 2026): Admin Keuangan Cabang mencatat semua pengeluaran cabang
-- (bensin sampai lainnya); Finance Pusat, Pemilik, dan Super Admin melihat semua cabang. Opsional, tidak wajib.
-- Tidak ada hapus: catatan hanya bisa dibatalkan dengan alasan, dan tercatat di audit.
CREATE TABLE IF NOT EXISTS public.pengeluaran (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id uuid NOT NULL REFERENCES public.branches_partners(id),
  tanggal date NOT NULL,
  kategori text NOT NULL CHECK (kategori IN ('BBM','TOL_PARKIR','SERVIS_KENDARAAN','UPAH_BONGKAR_MUAT','MAKAN_KONSUMSI','LISTRIK_AIR_INTERNET','SEWA','ATK_PERLENGKAPAN','KEMASAN','PELABUHAN','PAJAK_IZIN','PULSA_KOMUNIKASI','KEBERSIHAN_KEAMANAN','PERBAIKAN_GEDUNG','TRANSPORT_DINAS','LAINNYA')),
  jumlah bigint NOT NULL CHECK (jumlah > 0 AND jumlah <= 100000000000),
  keterangan text,
  periode text NOT NULL DEFAULT 'HARIAN' CHECK (periode IN ('HARIAN','MINGGUAN','BULANAN')),
  foto text,
  status text NOT NULL DEFAULT 'AKTIF' CHECK (status IN ('AKTIF','BATAL')),
  batal_alasan text,
  dicatat_by uuid REFERENCES public.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  batal_at timestamptz
);
CREATE INDEX IF NOT EXISTS pengeluaran_cabang_tgl_idx ON public.pengeluaran(branch_id, tanggal DESC);
ALTER TABLE public.pengeluaran ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.pengeluaran FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.pengeluaran_add(p_tanggal date, p_kategori text, p_jumlah bigint, p_ket text, p_periode text, p_foto text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid := public.my_branch(); id uuid;
BEGIN
  PERFORM public.require_role(ARRAY['FINANCE_CABANG','SUPER_ADMIN']);
  IF b IS NULL THEN RAISE EXCEPTION 'Akun Anda belum terhubung ke cabang.'; END IF;
  IF p_tanggal IS NULL OR p_tanggal > current_date THEN RAISE EXCEPTION 'Tanggal pengeluaran tidak boleh di masa depan.'; END IF;
  IF p_tanggal < current_date - 400 THEN RAISE EXCEPTION 'Tanggal terlalu lama.'; END IF;
  IF p_foto IS NOT NULL AND (p_foto !~ '^data:image/(jpeg|png|webp);base64,' OR length(p_foto) > 2000000) THEN RAISE EXCEPTION 'Foto nota tidak valid atau terlalu besar.'; END IF;
  INSERT INTO public.pengeluaran(branch_id, tanggal, kategori, jumlah, keterangan, periode, foto, dicatat_by)
  VALUES (b, p_tanggal, p_kategori, p_jumlah, nullif(left(btrim(coalesce(p_ket, '')), 300), ''), coalesce(nullif(p_periode, ''), 'HARIAN'), p_foto, auth.uid()) RETURNING pengeluaran.id INTO id;
  PERFORM public.log_audit('pengeluaran_add', 'pengeluaran', id, NULL, jsonb_build_object('kategori', p_kategori, 'jumlah', p_jumlah));
  RETURN jsonb_build_object('id', id);
END $$;
REVOKE ALL ON FUNCTION public.pengeluaran_add(date, text, bigint, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pengeluaran_add(date, text, bigint, text, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.pengeluaran_list(p_dari date, p_sampai date, p_cabang uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; b uuid;
BEGIN
  r := public.require_role(ARRAY['FINANCE_CABANG','FINANCE','SUPER_ADMIN','OWNER']);
  b := CASE WHEN r = 'FINANCE_CABANG' THEN public.my_branch() ELSE p_cabang END;
  RETURN jsonb_build_object(
    'total', (SELECT coalesce(sum(jumlah), 0) FROM public.pengeluaran x WHERE x.status = 'AKTIF' AND x.tanggal BETWEEN p_dari AND p_sampai AND (b IS NULL OR x.branch_id = b)),
    'perKategori', (SELECT coalesce(jsonb_agg(jsonb_build_object('kategori', k, 'jumlah', j) ORDER BY j DESC), '[]'::jsonb) FROM (
        SELECT x.kategori AS k, sum(x.jumlah) AS j FROM public.pengeluaran x WHERE x.status = 'AKTIF' AND x.tanggal BETWEEN p_dari AND p_sampai AND (b IS NULL OR x.branch_id = b) GROUP BY x.kategori) q),
    'perCabang', (SELECT coalesce(jsonb_agg(jsonb_build_object('cabang', c, 'jumlah', j) ORDER BY j DESC), '[]'::jsonb) FROM (
        SELECT bp.name AS c, sum(x.jumlah) AS j FROM public.pengeluaran x JOIN public.branches_partners bp ON bp.id = x.branch_id WHERE x.status = 'AKTIF' AND x.tanggal BETWEEN p_dari AND p_sampai AND (b IS NULL OR x.branch_id = b) GROUP BY bp.name) q),
    'items', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'tanggal', x.tanggal, 'kategori', x.kategori, 'jumlah', x.jumlah, 'ket', x.keterangan, 'periode', x.periode,
        'status', x.status, 'alasanBatal', x.batal_alasan, 'cabang', bp.name, 'pencatat', u.full_name, 'adaFoto', x.foto IS NOT NULL) ORDER BY x.tanggal DESC, x.created_at DESC), '[]'::jsonb)
      FROM (SELECT * FROM public.pengeluaran y WHERE y.tanggal BETWEEN p_dari AND p_sampai AND (b IS NULL OR y.branch_id = b) ORDER BY y.tanggal DESC, y.created_at DESC LIMIT 300) x
      JOIN public.branches_partners bp ON bp.id = x.branch_id LEFT JOIN public.users u ON u.id = x.dicatat_by));
END $$;
REVOKE ALL ON FUNCTION public.pengeluaran_list(date, date, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pengeluaran_list(date, date, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.pengeluaran_batal(p_id uuid, p_alasan text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text;
BEGIN
  r := public.require_role(ARRAY['FINANCE_CABANG','SUPER_ADMIN']);
  IF length(btrim(coalesce(p_alasan, ''))) < 5 THEN RAISE EXCEPTION 'Tulis alasan pembatalan (minimal 5 huruf).'; END IF;
  UPDATE public.pengeluaran SET status = 'BATAL', batal_alasan = btrim(p_alasan), batal_at = now()
   WHERE id = p_id AND status = 'AKTIF' AND (r = 'SUPER_ADMIN' OR branch_id = public.my_branch());
  IF NOT FOUND THEN RAISE EXCEPTION 'Catatan tidak ditemukan atau sudah dibatalkan.'; END IF;
  PERFORM public.log_audit('pengeluaran_batal', 'pengeluaran', p_id, NULL, jsonb_build_object('alasan', btrim(p_alasan)));
  RETURN jsonb_build_object('ok', true);
END $$;
REVOKE ALL ON FUNCTION public.pengeluaran_batal(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pengeluaran_batal(uuid, text) TO authenticated;
