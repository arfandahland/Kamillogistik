-- 204: Pengeluaran lebih detail (permintaan Finance): dibayar ke siapa, nomor nota, cara bayar, PPN (untuk pelaporan pajak), dan acuan (plat kendaraan, resi, atau manifest).
ALTER TABLE public.pengeluaran
  ADD COLUMN IF NOT EXISTS vendor text,
  ADD COLUMN IF NOT EXISTS no_nota text,
  ADD COLUMN IF NOT EXISTS cara_bayar text CHECK (cara_bayar IS NULL OR cara_bayar IN ('TUNAI','TRANSFER','KASBON')),
  ADD COLUMN IF NOT EXISTS ppn bigint NOT NULL DEFAULT 0 CHECK (ppn >= 0),
  ADD COLUMN IF NOT EXISTS acuan text;
ALTER TABLE public.pengeluaran DROP CONSTRAINT IF EXISTS pengeluaran_ppn_wajar;
ALTER TABLE public.pengeluaran ADD CONSTRAINT pengeluaran_ppn_wajar CHECK (ppn <= jumlah);

DROP FUNCTION IF EXISTS public.pengeluaran_add(date, text, bigint, text, text, text);
CREATE OR REPLACE FUNCTION public.pengeluaran_add(p_tanggal date, p_kategori text, p_jumlah bigint, p_ket text, p_periode text, p_foto text,
  p_vendor text DEFAULT NULL, p_no_nota text DEFAULT NULL, p_cara_bayar text DEFAULT NULL, p_ppn bigint DEFAULT 0, p_acuan text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid := public.my_branch(); id uuid;
BEGIN
  PERFORM public.require_role(ARRAY['FINANCE_CABANG','SUPER_ADMIN']);
  IF b IS NULL THEN RAISE EXCEPTION 'Akun Anda belum terhubung ke cabang.'; END IF;
  IF p_tanggal IS NULL OR p_tanggal > current_date THEN RAISE EXCEPTION 'Tanggal pengeluaran tidak boleh di masa depan.'; END IF;
  IF p_tanggal < current_date - 400 THEN RAISE EXCEPTION 'Tanggal terlalu lama.'; END IF;
  IF p_foto IS NOT NULL AND (p_foto !~ '^data:image/(jpeg|png|webp);base64,' OR length(p_foto) > 2000000) THEN RAISE EXCEPTION 'Foto nota tidak valid atau terlalu besar.'; END IF;
  IF coalesce(p_ppn, 0) < 0 OR coalesce(p_ppn, 0) > p_jumlah THEN RAISE EXCEPTION 'PPN tidak boleh lebih besar dari jumlah pengeluaran.'; END IF;
  IF nullif(p_cara_bayar, '') IS NOT NULL AND p_cara_bayar NOT IN ('TUNAI','TRANSFER','KASBON') THEN RAISE EXCEPTION 'Cara bayar tidak dikenal.'; END IF;
  IF p_kategori IN ('SEWA','UPAH_BONGKAR_MUAT','SERVIS_KENDARAAN','PELABUHAN') AND length(btrim(coalesce(p_vendor, ''))) < 2 THEN
    RAISE EXCEPTION 'Isi nama penerima pembayaran (vendor atau orangnya) untuk kategori ini.'; END IF;
  INSERT INTO public.pengeluaran(branch_id, tanggal, kategori, jumlah, keterangan, periode, foto, dicatat_by, vendor, no_nota, cara_bayar, ppn, acuan)
  VALUES (b, p_tanggal, p_kategori, p_jumlah, nullif(left(btrim(coalesce(p_ket, '')), 300), ''), coalesce(nullif(p_periode, ''), 'HARIAN'), p_foto, auth.uid(),
          nullif(left(btrim(coalesce(p_vendor, '')), 120), ''), nullif(left(btrim(coalesce(p_no_nota, '')), 60), ''), nullif(p_cara_bayar, ''), coalesce(p_ppn, 0), nullif(left(btrim(coalesce(p_acuan, '')), 80), ''))
  RETURNING pengeluaran.id INTO id;
  PERFORM public.log_audit('pengeluaran_add', 'pengeluaran', id, NULL, jsonb_build_object('kategori', p_kategori, 'jumlah', p_jumlah, 'ppn', coalesce(p_ppn, 0)));
  RETURN jsonb_build_object('id', id);
END $$;
REVOKE ALL ON FUNCTION public.pengeluaran_add(date, text, bigint, text, text, text, text, text, text, bigint, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pengeluaran_add(date, text, bigint, text, text, text, text, text, text, bigint, text) TO authenticated;

DO $mig$
DECLARE d text;
BEGIN
  d := pg_get_functiondef('public.pengeluaran_list(date,date,uuid)'::regprocedure);
  IF position($$'adaFoto', x.foto IS NOT NULL)$$ IN d) = 0 THEN RAISE EXCEPTION 'pola pengeluaran_list tidak ditemukan'; END IF;
  d := replace(d, $$'adaFoto', x.foto IS NOT NULL)$$, $$'adaFoto', x.foto IS NOT NULL, 'vendor', x.vendor, 'noNota', x.no_nota, 'caraBayar', x.cara_bayar, 'ppn', x.ppn, 'acuan', x.acuan)$$);
  EXECUTE d;
END $mig$;
