-- 239: Selisih kas (arahan pemilik, 28 Des 2026). Selisih otomatis tertahan, dicek silang, ditanyakan ke Kasir, lalu
-- diselesaikan dengan penjelasan penyesuaian atau Berita Acara yang disetujui orang kedua.
ALTER TABLE public.cash_closings DROP CONSTRAINT IF EXISTS cash_closings_status_check;
ALTER TABLE public.cash_closings ADD CONSTRAINT cash_closings_status_check CHECK (status IN ('TERKUNCI','DICOCOKKAN','SELISIH','BERITA_ACARA'));

CREATE OR REPLACE FUNCTION public._kas_tahan_selisih() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NEW.diff <> 0 THEN NEW.status := 'SELISIH'; END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public._kas_tahan_selisih() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS kas_tahan_selisih ON public.cash_closings;
CREATE TRIGGER kas_tahan_selisih BEFORE INSERT ON public.cash_closings FOR EACH ROW EXECUTE FUNCTION public._kas_tahan_selisih();
UPDATE public.cash_closings SET status = 'SELISIH' WHERE status = 'TERKUNCI' AND diff <> 0;

CREATE TABLE IF NOT EXISTS public.cash_closing_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  closing_id uuid NOT NULL REFERENCES public.cash_closings(id) ON DELETE CASCADE,
  oleh uuid NOT NULL REFERENCES public.users(id),
  peran text NOT NULL,
  isi text NOT NULL CHECK (length(isi) BETWEEN 3 AND 500),
  at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS cash_closing_notes_idx ON public.cash_closing_notes(closing_id, at);
ALTER TABLE public.cash_closing_notes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.cash_closing_notes FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS public.cash_ba (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  closing_id uuid NOT NULL REFERENCES public.cash_closings(id) ON DELETE CASCADE,
  nomor text NOT NULL UNIQUE,
  tindakan text NOT NULL CHECK (tindakan IN ('DIBEBANKAN','DIHAPUS','KAS_LEBIH')),
  jumlah bigint NOT NULL CHECK (jumlah > 0 AND jumlah <= 100000000000),
  uraian text NOT NULL CHECK (length(uraian) BETWEEN 20 AND 1000),
  status text NOT NULL DEFAULT 'DIAJUKAN' CHECK (status IN ('DIAJUKAN','DISETUJUI','DITOLAK')),
  dibuat_by uuid NOT NULL REFERENCES public.users(id),
  dibuat_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  diputus_by uuid REFERENCES public.users(id),
  diputus_at timestamptz,
  catatan_putusan text
);
CREATE UNIQUE INDEX IF NOT EXISTS cash_ba_satu_aktif ON public.cash_ba(closing_id) WHERE status <> 'DITOLAK';
ALTER TABLE public.cash_ba ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.cash_ba FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.kas_cocokkan(p_id uuid, p_status text, p_note text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE k public.cash_closings; nt text := nullif(trim(coalesce(p_note, '')), '');
BEGIN
  PERFORM public.require_role(ARRAY['FINANCE','SUPER_ADMIN']);
  IF p_status NOT IN ('DICOCOKKAN','SELISIH') THEN RAISE EXCEPTION 'Status tidak dikenal.'; END IF;
  IF p_status = 'SELISIH' AND coalesce(length(nt), 0) < 3 THEN RAISE EXCEPTION 'Tulis alasan selisih.'; END IF;
  IF length(coalesce(nt, '')) > 500 THEN RAISE EXCEPTION 'Catatan terlalu panjang.'; END IF;
  SELECT * INTO k FROM public.cash_closings WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Penutupan kas tidak ditemukan.'; END IF;
  IF k.status IN ('DICOCOKKAN','BERITA_ACARA') THEN RAISE EXCEPTION 'Penutupan ini sudah dicocokkan.'; END IF;
  IF EXISTS (SELECT 1 FROM public.cash_ba WHERE closing_id = p_id AND status = 'DIAJUKAN') THEN RAISE EXCEPTION 'Berita acaranya masih menunggu persetujuan.'; END IF;
  IF p_status = 'DICOCOKKAN' AND (k.diff <> 0 OR k.status = 'SELISIH') AND coalesce(length(nt), 0) < 10 THEN
    RAISE EXCEPTION 'Jelaskan penyesuaiannya (minimal 10 huruf), misalnya nota yang tertinggal. Bila uangnya memang kurang atau lebih, buat berita acara.'; END IF;
  UPDATE public.cash_closings SET status = p_status, reconciled_by = auth.uid(), reconciled_at = now(), reconcile_note = nt WHERE id = p_id;
  PERFORM public.log_audit('kas_cocokkan', 'cash_closings', p_id, jsonb_build_object('status', k.status), jsonb_build_object('status', p_status, 'catatan', nt));
  RETURN jsonb_build_object('ok', true);
END $$;

-- Boleh melihat satu penutupan: pusat melihat semua, Kasir hanya miliknya.
CREATE OR REPLACE FUNCTION public._kas_boleh(p_id uuid) RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text;
BEGIN
  r := public.require_role(ARRAY['MITRA_POS','FINANCE','SUPER_ADMIN','OWNER']);
  RETURN EXISTS (SELECT 1 FROM public.cash_closings WHERE id = p_id AND (r <> 'MITRA_POS' OR closed_by = auth.uid()));
END $$;
REVOKE ALL ON FUNCTION public._kas_boleh(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.kas_detail(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public._kas_boleh(p_id) THEN RAISE EXCEPTION 'Penutupan kas tidak ditemukan.'; END IF;
  RETURN (SELECT jsonb_build_object('id', k.id, 'cabang', bp.name, 'tanggal', k.closing_date, 'tutupAt', k.closed_at, 'kasir', u.full_name, 'status', k.status,
      'tunaiSistem', k.cash_system, 'transfer', k.transfer_system, 'tunaiHitung', k.cash_counted, 'selisih', k.diff, 'catatan', k.note,
      'catatanFinance', k.reconcile_note, 'dicocokkanOleh', (SELECT x.full_name FROM public.users x WHERE x.id = k.reconciled_by), 'dicocokkanAt', k.reconciled_at,
      'transaksi', coalesce((SELECT jsonb_agg(jsonb_build_object('at', p.paid_at, 'metode', p.method, 'jumlah', p.amount, 'referensi', p.reference, 'batal', p.voided_at IS NOT NULL,
          'resiNo', (SELECT s.resi_no FROM public.shipment_payments sp JOIN public.shipments s ON s.id = sp.shipment_id WHERE sp.payment_id = p.id LIMIT 1)) ORDER BY p.paid_at)
        FROM public.payments p WHERE p.closing_id = k.id), '[]'::jsonb),
      'pengeluaran', coalesce((SELECT jsonb_agg(jsonb_build_object('kategori', g.kategori, 'jumlah', g.jumlah, 'ket', g.keterangan, 'caraBayar', g.cara_bayar) ORDER BY g.created_at)
        FROM public.pengeluaran g WHERE g.branch_id = k.branch_id AND g.tanggal = k.closing_date AND g.status = 'AKTIF'), '[]'::jsonb),
      'pesan', coalesce((SELECT jsonb_agg(jsonb_build_object('oleh', x.full_name, 'peran', n.peran, 'isi', n.isi, 'at', n.at) ORDER BY n.at)
        FROM public.cash_closing_notes n JOIN public.users x ON x.id = n.oleh WHERE n.closing_id = k.id), '[]'::jsonb),
      'berita', coalesce((SELECT jsonb_agg(jsonb_build_object('id', a.id, 'nomor', a.nomor, 'tindakan', a.tindakan, 'jumlah', a.jumlah, 'uraian', a.uraian, 'status', a.status,
          'dibuatOleh', m.full_name, 'dibuatAt', a.dibuat_at, 'milikSaya', a.dibuat_by = auth.uid(), 'diputusOleh', d.full_name, 'diputusAt', a.diputus_at, 'catatanPutusan', a.catatan_putusan) ORDER BY a.dibuat_at DESC)
        FROM public.cash_ba a JOIN public.users m ON m.id = a.dibuat_by LEFT JOIN public.users d ON d.id = a.diputus_by WHERE a.closing_id = k.id), '[]'::jsonb))
    FROM public.cash_closings k JOIN public.branches_partners bp ON bp.id = k.branch_id JOIN public.users u ON u.id = k.closed_by WHERE k.id = p_id);
END $$;

CREATE OR REPLACE FUNCTION public.kas_pesan(p_id uuid, p_isi text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; t text := btrim(coalesce(p_isi, ''));
BEGIN
  r := public.require_role(ARRAY['MITRA_POS','FINANCE','SUPER_ADMIN']);
  IF NOT public._kas_boleh(p_id) THEN RAISE EXCEPTION 'Penutupan kas tidak ditemukan.'; END IF;
  IF length(t) < 3 OR length(t) > 500 THEN RAISE EXCEPTION 'Tulis pesan 3 sampai 500 huruf.'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.cash_closings WHERE id = p_id AND status = 'SELISIH') THEN RAISE EXCEPTION 'Tanya jawab hanya untuk penutupan yang masih selisih.'; END IF;
  INSERT INTO public.cash_closing_notes(closing_id, oleh, peran, isi) VALUES (p_id, auth.uid(), r, t);
  RETURN jsonb_build_object('ok', true);
END $$;

CREATE OR REPLACE FUNCTION public.kas_ba_ajukan(p_id uuid, p_tindakan text, p_jumlah bigint, p_uraian text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE k public.cash_closings; kode text; tgl text; urut int; v_nomor text; t text := btrim(coalesce(p_uraian, ''));
BEGIN
  PERFORM public.require_role(ARRAY['FINANCE','SUPER_ADMIN']);
  SELECT * INTO k FROM public.cash_closings WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR k.status <> 'SELISIH' THEN RAISE EXCEPTION 'Berita acara hanya untuk penutupan yang berstatus selisih.'; END IF;
  IF p_tindakan NOT IN ('DIBEBANKAN','DIHAPUS','KAS_LEBIH') OR p_tindakan IS NULL THEN RAISE EXCEPTION 'Pilih tindakan.'; END IF;
  IF (p_tindakan = 'KAS_LEBIH' AND k.diff < 0) OR (p_tindakan <> 'KAS_LEBIH' AND k.diff > 0) THEN RAISE EXCEPTION 'Tindakan tidak sesuai: kas kurang dibebankan atau dihapus, kas lebih dicatat sebagai kas lebih.'; END IF;
  IF p_jumlah IS NULL OR p_jumlah <= 0 THEN RAISE EXCEPTION 'Isi jumlah selisih.'; END IF;
  IF k.diff <> 0 AND p_jumlah > abs(k.diff) THEN RAISE EXCEPTION 'Jumlah tidak boleh melebihi selisih Rp%.', abs(k.diff); END IF;
  IF length(t) < 20 OR length(t) > 1000 THEN RAISE EXCEPTION 'Tulis uraian kejadian (minimal 20 huruf).'; END IF;
  IF EXISTS (SELECT 1 FROM public.cash_ba WHERE closing_id = p_id AND status <> 'DITOLAK') THEN RAISE EXCEPTION 'Penutupan ini sudah punya berita acara.'; END IF;
  SELECT coalesce(code, 'PST') INTO kode FROM public.branches_partners WHERE id = k.branch_id;
  tgl := to_char(now() AT TIME ZONE 'Asia/Makassar', 'YYMMDD');
  PERFORM pg_advisory_xact_lock(hashtext('bak:' || kode || tgl));
  SELECT coalesce(max(split_part(a.nomor, '-', 4)::int), 0) + 1 INTO urut FROM public.cash_ba a WHERE a.nomor LIKE 'BAK-' || kode || '-' || tgl || '-%';
  v_nomor := 'BAK-' || kode || '-' || tgl || '-' || lpad(urut::text, 2, '0');
  INSERT INTO public.cash_ba(closing_id, nomor, tindakan, jumlah, uraian, dibuat_by) VALUES (p_id, v_nomor, p_tindakan, p_jumlah, t, auth.uid());
  PERFORM public.log_audit('kas_ba_ajukan', 'cash_closings', p_id, NULL, jsonb_build_object('nomor', v_nomor, 'tindakan', p_tindakan, 'jumlah', p_jumlah));
  RETURN jsonb_build_object('nomor', v_nomor);
END $$;

CREATE OR REPLACE FUNCTION public.kas_ba_putuskan(p_ba uuid, p_setuju boolean, p_catatan text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE a public.cash_ba; c text := nullif(btrim(coalesce(p_catatan, '')), '');
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER']);
  IF p_setuju IS NULL THEN RAISE EXCEPTION 'Pilih setuju atau tolak.'; END IF;
  SELECT * INTO a FROM public.cash_ba WHERE id = p_ba FOR UPDATE;
  IF NOT FOUND OR a.status <> 'DIAJUKAN' THEN RAISE EXCEPTION 'Berita acara tidak ditemukan atau sudah diputuskan.'; END IF;
  IF a.dibuat_by = auth.uid() THEN RAISE EXCEPTION 'Berita acara harus disetujui orang lain, bukan pembuatnya.'; END IF;
  IF NOT p_setuju AND coalesce(length(c), 0) < 5 THEN RAISE EXCEPTION 'Tulis alasan penolakan (minimal 5 huruf).'; END IF;
  UPDATE public.cash_ba SET status = CASE WHEN p_setuju THEN 'DISETUJUI' ELSE 'DITOLAK' END, diputus_by = auth.uid(), diputus_at = now(), catatan_putusan = left(c, 500) WHERE id = p_ba;
  IF p_setuju THEN UPDATE public.cash_closings SET status = 'BERITA_ACARA' WHERE id = a.closing_id; END IF;
  PERFORM public.log_audit(CASE WHEN p_setuju THEN 'kas_ba_setuju' ELSE 'kas_ba_tolak' END, 'cash_closings', a.closing_id, NULL, jsonb_build_object('nomor', a.nomor, 'catatan', c));
  RETURN jsonb_build_object('ok', true);
END $$;

-- Angka untuk lonceng tugas.
CREATE OR REPLACE FUNCTION public.kas_ringkas() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text;
BEGIN
  r := public.require_role(ARRAY['MITRA_POS','FINANCE','SUPER_ADMIN','OWNER']);
  RETURN jsonb_build_object(
    'selisih', (SELECT count(*) FROM public.cash_closings k WHERE k.status = 'SELISIH' AND (r <> 'MITRA_POS' OR k.closed_by = auth.uid())),
    'ba', CASE WHEN r IN ('SUPER_ADMIN','OWNER') THEN (SELECT count(*) FROM public.cash_ba a WHERE a.status = 'DIAJUKAN' AND a.dibuat_by <> auth.uid()) ELSE 0 END,
    'baDaftar', CASE WHEN r IN ('SUPER_ADMIN','OWNER') THEN coalesce((SELECT jsonb_agg(jsonb_build_object('closingId', a.closing_id, 'nomor', a.nomor, 'jumlah', a.jumlah) ORDER BY a.dibuat_at)
        FROM public.cash_ba a WHERE a.status = 'DIAJUKAN'), '[]'::jsonb) ELSE '[]'::jsonb END);
END $$;

DO $mig$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['kas_cocokkan(uuid,text,text)','kas_detail(uuid)','kas_pesan(uuid,text)','kas_ba_ajukan(uuid,text,bigint,text)','kas_ba_putuskan(uuid,boolean,text)','kas_ringkas()'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $mig$;
