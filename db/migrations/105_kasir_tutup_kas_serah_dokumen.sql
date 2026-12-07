-- 105: Pekerjaan Kasir cabang.
--  * Tutup Kas harian/shift: pembayaran yang dicatat Kasir (atau Admin Keuangan Cabang) dikunci per penutupan, lalu direkonsiliasi Finance Pusat.
--  * Serah ke Kasir: Kasir menerima serah terima paket, dan mencatat dokumen fisik (termasuk Surat Jalan kembali) yang masuk ke cabang.
--  * Kasir membaca klaim satu resi, daftar kendala cabangnya, dan setoran COD cabangnya (hanya lihat).
--  * Pencarian pelanggan langganan untuk formulir resi, dan beranda Kasir yang lebih ringkas.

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

-- 1. Tutup kas ---------------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cash_closings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id uuid NOT NULL REFERENCES public.branches_partners(id),
  closed_by uuid NOT NULL REFERENCES public.users(id),
  closed_role text NOT NULL,
  closing_date date NOT NULL,
  closed_at timestamptz NOT NULL DEFAULT now(),
  cash_system bigint NOT NULL CHECK (cash_system >= 0),
  transfer_system bigint NOT NULL CHECK (transfer_system >= 0),
  cash_counted bigint NOT NULL CHECK (cash_counted >= 0),
  diff bigint NOT NULL,
  tx_count integer NOT NULL CHECK (tx_count > 0),
  note text CHECK (note IS NULL OR length(note) <= 500),
  status text NOT NULL DEFAULT 'TERKUNCI' CHECK (status IN ('TERKUNCI','DICOCOKKAN','SELISIH')),
  reconciled_by uuid REFERENCES public.users(id),
  reconciled_at timestamptz,
  reconcile_note text CHECK (reconcile_note IS NULL OR length(reconcile_note) <= 500)
);
CREATE INDEX IF NOT EXISTS cash_closings_branch ON public.cash_closings(branch_id, closed_at DESC);
CREATE INDEX IF NOT EXISTS cash_closings_closed_by ON public.cash_closings(closed_by);
CREATE INDEX IF NOT EXISTS cash_closings_reconciled_by ON public.cash_closings(reconciled_by);
ALTER TABLE public.cash_closings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.cash_closings FROM PUBLIC, anon, authenticated;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS closing_id uuid REFERENCES public.cash_closings(id);
CREATE INDEX IF NOT EXISTS payments_closing_idx ON public.payments(closing_id);

-- Pembayaran yang belum ditutup milik pemanggil
CREATE OR REPLACE FUNCTION public.kas_terbuka() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS','FINANCE_CABANG']);
  RETURN jsonb_build_object(
    'tunai', (SELECT coalesce(sum(amount), 0) FROM public.payments WHERE recorded_by = auth.uid() AND closing_id IS NULL AND voided_at IS NULL AND method = 'TUNAI'),
    'transfer', (SELECT coalesce(sum(amount), 0) FROM public.payments WHERE recorded_by = auth.uid() AND closing_id IS NULL AND voided_at IS NULL AND method = 'TRANSFER'),
    'jumlah', (SELECT count(*) FROM public.payments WHERE recorded_by = auth.uid() AND closing_id IS NULL AND voided_at IS NULL),
    'rincian', coalesce((SELECT jsonb_agg(jsonb_build_object('at', p.paid_at, 'metode', p.method, 'jumlah', p.amount, 'referensi', p.reference,
                'resiNo', (SELECT s.resi_no FROM public.shipment_payments sp JOIN public.shipments s ON s.id = sp.shipment_id WHERE sp.payment_id = p.id)) ORDER BY p.paid_at DESC)
              FROM public.payments p WHERE p.recorded_by = auth.uid() AND p.closing_id IS NULL AND p.voided_at IS NULL), '[]'::jsonb));
END $$;

CREATE OR REPLACE FUNCTION public.kas_tutup(p_tunai_hitung bigint, p_note text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE r text; b uuid := public.my_branch(); tn bigint; tf bigint; n int; sel bigint; nt text := nullif(trim(coalesce(p_note, '')), ''); cid uuid;
BEGIN
  r := public.require_role(ARRAY['MITRA_POS','FINANCE_CABANG']);
  IF b IS NULL THEN RAISE EXCEPTION 'Akun Anda belum terhubung ke cabang.'; END IF;
  IF p_tunai_hitung IS NULL OR p_tunai_hitung < 0 OR p_tunai_hitung > 100000000000 THEN RAISE EXCEPTION 'Isi jumlah uang tunai yang Anda hitung di laci.'; END IF;
  IF length(coalesce(nt, '')) > 500 THEN RAISE EXCEPTION 'Catatan terlalu panjang.'; END IF;
  SELECT coalesce(sum(amount) FILTER (WHERE method = 'TUNAI'), 0), coalesce(sum(amount) FILTER (WHERE method = 'TRANSFER'), 0), count(*) INTO tn, tf, n
  FROM public.payments WHERE recorded_by = auth.uid() AND closing_id IS NULL AND voided_at IS NULL;
  IF n = 0 THEN RAISE EXCEPTION 'Belum ada pembayaran baru untuk ditutup.'; END IF;
  sel := p_tunai_hitung - tn;
  IF sel <> 0 AND nt IS NULL THEN RAISE EXCEPTION 'Uang tunai yang dihitung berbeda Rp% dari catatan sistem. Tulis penjelasannya di catatan.', abs(sel); END IF;
  INSERT INTO public.cash_closings(branch_id, closed_by, closed_role, closing_date, cash_system, transfer_system, cash_counted, diff, tx_count, note)
  VALUES (b, auth.uid(), r, (now() AT TIME ZONE 'Asia/Makassar')::date, tn, tf, p_tunai_hitung, sel, n, nt) RETURNING id INTO cid;
  UPDATE public.payments SET closing_id = cid WHERE recorded_by = auth.uid() AND closing_id IS NULL AND voided_at IS NULL;
  PERFORM public.log_audit('kas_tutup', 'cash_closings', cid, NULL, jsonb_build_object('tunai', tn, 'transfer', tf, 'dihitung', p_tunai_hitung, 'selisih', sel, 'transaksi', n));
  RETURN jsonb_build_object('ok', true, 'id', cid, 'selisih', sel);
END $$;

CREATE OR REPLACE FUNCTION public.kas_list(p_status text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE r text; b uuid := public.my_branch(); semua boolean;
BEGIN
  r := public.require_role(ARRAY['MITRA_POS','FINANCE_CABANG','FINANCE','SUPER_ADMIN','OWNER']);
  semua := r IN ('FINANCE','SUPER_ADMIN','OWNER');
  RETURN jsonb_build_object(
    'counts', (SELECT coalesce(jsonb_object_agg(status, n), '{}'::jsonb) FROM (SELECT status, count(*) n FROM public.cash_closings WHERE semua OR branch_id = b GROUP BY status) c),
    'items', coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x."tutupAt" DESC) FROM (
      SELECT k.id, bp.city AS cabang, k.closing_date AS tanggal, k.closed_at AS "tutupAt", (SELECT u.full_name FROM public.users u WHERE u.id = k.closed_by) AS kasir, k.closed_role AS peran,
             k.cash_system AS "tunaiSistem", k.transfer_system AS "transfer", k.cash_counted AS "tunaiHitung", k.diff AS selisih, k.tx_count AS transaksi, k.note AS catatan,
             k.status, k.reconciled_at AS "dicocokkanAt", (SELECT u.full_name FROM public.users u WHERE u.id = k.reconciled_by) AS "dicocokkanOleh", k.reconcile_note AS "catatanFinance"
      FROM public.cash_closings k JOIN public.branches_partners bp ON bp.id = k.branch_id
      WHERE (semua OR k.branch_id = b) AND (r NOT IN ('MITRA_POS') OR k.closed_by = auth.uid()) AND (p_status IS NULL OR k.status = p_status)
      ORDER BY k.closed_at DESC LIMIT 200) x), '[]'::jsonb));
END $$;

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
  IF k.status = 'DICOCOKKAN' THEN RAISE EXCEPTION 'Penutupan ini sudah dicocokkan.'; END IF;
  UPDATE public.cash_closings SET status = p_status, reconciled_by = auth.uid(), reconciled_at = now(), reconcile_note = nt WHERE id = p_id;
  PERFORM public.log_audit('kas_cocokkan', 'cash_closings', p_id, jsonb_build_object('status', k.status), jsonb_build_object('status', p_status, 'catatan', nt));
  RETURN jsonb_build_object('ok', true);
END $$;

-- 2. Serah ke Kasir ------------------------------------------------------------------------------------------------
SELECT pg_temp.ganti('accept_handover', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''DRIVER'',''WAREHOUSE'',''CONTAINER_DRIVER'']', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''DRIVER'',''WAREHOUSE'',''CONTAINER_DRIVER'',''MITRA_POS'']');
SELECT pg_temp.ganti('accept_handover_all', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''DRIVER'',''WAREHOUSE'',''CONTAINER_DRIVER'']', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''DRIVER'',''WAREHOUSE'',''CONTAINER_DRIVER'',''MITRA_POS'']');

CREATE TABLE IF NOT EXISTS public.doc_handovers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id uuid NOT NULL REFERENCES public.branches_partners(id),
  shipment_id uuid REFERENCES public.shipments(id),
  kind text NOT NULL CHECK (kind IN ('SJ_KEMBALI','DOKUMEN')),
  from_name text NOT NULL CHECK (length(from_name) BETWEEN 2 AND 120),
  note text CHECK (note IS NULL OR length(note) <= 300),
  received_by uuid NOT NULL REFERENCES public.users(id),
  received_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS doc_handovers_branch ON public.doc_handovers(branch_id, received_at DESC);
CREATE INDEX IF NOT EXISTS doc_handovers_shipment ON public.doc_handovers(shipment_id);
CREATE INDEX IF NOT EXISTS doc_handovers_received_by ON public.doc_handovers(received_by);
ALTER TABLE public.doc_handovers ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.doc_handovers FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.kasir_terima_dokumen(p_shipment uuid, p_kind text, p_from text, p_note text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE b uuid := public.my_branch(); s public.shipments; did uuid; fr text := nullif(trim(coalesce(p_from, '')), ''); nt text := nullif(trim(coalesce(p_note, '')), '');
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS']);
  IF p_kind NOT IN ('SJ_KEMBALI','DOKUMEN') THEN RAISE EXCEPTION 'Jenis dokumen tidak dikenal.'; END IF;
  IF coalesce(length(fr), 0) < 2 THEN RAISE EXCEPTION 'Tulis nama yang menyerahkan dokumen.'; END IF;
  IF length(coalesce(nt, '')) > 300 THEN RAISE EXCEPTION 'Catatan terlalu panjang.'; END IF;
  IF p_shipment IS NOT NULL THEN
    SELECT * INTO s FROM public.shipments WHERE id = p_shipment FOR UPDATE;
    IF NOT FOUND OR s.origin_id IS DISTINCT FROM b THEN RAISE EXCEPTION 'Resi tidak ditemukan atau bukan dari cabang Anda.'; END IF;
  ELSIF p_kind = 'SJ_KEMBALI' THEN RAISE EXCEPTION 'Pilih resi yang surat jalannya kembali.';
  END IF;
  IF p_kind = 'SJ_KEMBALI' AND coalesce(s.extra->>'suratJalanKembali', 'false') <> 'true' THEN RAISE EXCEPTION 'Resi ini tidak memerlukan surat jalan kembali.'; END IF;
  IF p_kind = 'SJ_KEMBALI' AND EXISTS (SELECT 1 FROM public.doc_handovers d WHERE d.shipment_id = p_shipment AND d.kind = 'SJ_KEMBALI') THEN RAISE EXCEPTION 'Surat jalan resi ini sudah tercatat diterima.'; END IF;
  INSERT INTO public.doc_handovers(branch_id, shipment_id, kind, from_name, note, received_by) VALUES (b, p_shipment, p_kind, fr, nt, auth.uid()) RETURNING id INTO did;
  IF p_kind = 'SJ_KEMBALI' THEN PERFORM public._pks_mulai(p_shipment, 'SJ_KASIR'); END IF;
  PERFORM public.log_audit('kasir_terima_dokumen', 'doc_handovers', did, NULL, jsonb_build_object('jenis', p_kind, 'resi', p_shipment, 'dari', fr));
  RETURN jsonb_build_object('ok', true, 'id', did);
END $$;

CREATE OR REPLACE FUNCTION public.kasir_dokumen_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE b uuid := public.my_branch();
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS']);
  RETURN jsonb_build_object(
    'menunggu', coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x."tiba" NULLS LAST) FROM (
      SELECT s.id, s.resi_no AS "resiNo", s.sender_name AS pengirim, s.receiver_name AS penerima, d.city AS tujuan, s.status,
             (SELECT max(t.server_ts) FROM public.tracking_logs t WHERE t.shipment_id = s.id AND t.status = 'DELIVERED') AS tiba,
             (s.company_id IS NOT NULL) AS pks
      FROM public.shipments s JOIN public.branches_partners d ON d.id = s.dest_id
      WHERE s.origin_id = b AND s.status = 'DELIVERED' AND coalesce(s.extra->>'suratJalanKembali', 'false') = 'true'
        AND NOT EXISTS (SELECT 1 FROM public.doc_handovers h WHERE h.shipment_id = s.id AND h.kind = 'SJ_KEMBALI') LIMIT 100) x), '[]'::jsonb),
    'riwayat', coalesce((SELECT jsonb_agg(to_jsonb(y) ORDER BY y."at" DESC) FROM (
      SELECT h.id, h.kind, h.from_name AS dari, h.note AS catatan, h.received_at AS "at", (SELECT s.resi_no FROM public.shipments s WHERE s.id = h.shipment_id) AS "resiNo",
             (SELECT u.full_name FROM public.users u WHERE u.id = h.received_by) AS oleh
      FROM public.doc_handovers h WHERE h.branch_id = b ORDER BY h.received_at DESC LIMIT 50) y), '[]'::jsonb));
END $$;

-- 3. Kasir membaca klaim, kendala, dan COD cabangnya ----------------------------------------------------------
CREATE OR REPLACE FUNCTION public.shipment_claims(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS','SUPER_ADMIN','OWNER','FINANCE','CS_SALES']);
  IF NOT public.can_see(p_id) THEN RAISE EXCEPTION 'Resi tidak ditemukan atau bukan tugas Anda.'; END IF;
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('kode', k.code, 'jenis', k.kind, 'status', k.status, 'at', k.created_at) ORDER BY k.created_at DESC)
                   FROM public.claims k WHERE k.shipment_id = p_id), '[]'::jsonb);
END $$;

SELECT pg_temp.ganti('issue_list', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''HUB_MANAGER'',''WAREHOUSE'']', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''HUB_MANAGER'',''WAREHOUSE'',''MITRA_POS'']');
SELECT pg_temp.ganti('issue_count', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''HUB_MANAGER'',''WAREHOUSE'']', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''HUB_MANAGER'',''WAREHOUSE'',''MITRA_POS'']');
SELECT pg_temp.ganti('cod_list', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''FINANCE'',''HUB_MANAGER'',''DRIVER'',''CONTAINER_DRIVER'',''WAREHOUSE'']', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''FINANCE'',''HUB_MANAGER'',''DRIVER'',''CONTAINER_DRIVER'',''WAREHOUSE'',''MITRA_POS'']');
SELECT pg_temp.ganti('cod_list', '(public.my_role() = ''HUB_MANAGER'' AND public.can_see(c.shipment_id))', '(public.my_role() IN (''HUB_MANAGER'',''MITRA_POS'') AND public.can_see(c.shipment_id))');

-- 4. Pelanggan langganan untuk formulir resi ----------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.kasir_pelanggan_cari(p_q text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE b uuid := public.my_branch(); q text := btrim(coalesce(p_q, ''));
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS']);
  IF length(q) < 2 THEN RETURN '[]'::jsonb; END IF;
  RETURN coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.resi DESC, x.nama) FROM (
    SELECT s.sender_name AS nama, max(s.sender_phone) AS hp, count(*) AS resi, max(s.created_at) AS terakhir,
           (array_agg(s.receiver_name ORDER BY s.created_at DESC))[1] AS "penerima", (array_agg(s.receiver_phone ORDER BY s.created_at DESC))[1] AS "hpPenerima",
           (array_agg(s.receiver_address ORDER BY s.created_at DESC))[1] AS "alamatPenerima"
    FROM public.shipments s WHERE s.origin_id = b AND (s.sender_name ILIKE '%' || q || '%' OR s.sender_phone ILIKE '%' || q || '%')
    GROUP BY s.sender_name ORDER BY count(*) DESC LIMIT 8) x), '[]'::jsonb);
END $$;

-- 5. Beranda Kasir yang lebih ringkas ---------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.kasir_dashboard() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  b uuid := public.my_branch(); me uuid := auth.uid();
  today date := (now() AT TIME ZONE 'Asia/Makassar')::date;
  t0 timestamptz := today::timestamp AT TIME ZONE 'Asia/Makassar';
  t1 timestamptz := (today + 1)::timestamp AT TIME ZONE 'Asia/Makassar';
  bname text;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS']);
  SELECT name INTO bname FROM public.branches_partners WHERE id = b;
  RETURN jsonb_build_object(
    'cabang', bname,
    'hariIni', jsonb_build_object(
      'resi', (SELECT count(*) FROM public.shipments WHERE origin_id = b AND created_at >= t0 AND created_at < t1),
      'tunai', (SELECT coalesce(sum(amount), 0) FROM public.payments WHERE recorded_by = me AND method = 'TUNAI' AND voided_at IS NULL AND paid_at >= t0 AND paid_at < t1),
      'transfer', (SELECT coalesce(sum(amount), 0) FROM public.payments WHERE recorded_by = me AND method = 'TRANSFER' AND voided_at IS NULL AND paid_at >= t0 AND paid_at < t1),
      'dijemput', (SELECT count(*) FROM public.shipments WHERE origin_id = b AND pickup_type = 'PICKUP' AND status = 'CREATED')),
    'belumTutup', jsonb_build_object(
      'jumlah', (SELECT count(*) FROM public.payments WHERE recorded_by = me AND closing_id IS NULL AND voided_at IS NULL),
      'tunai', (SELECT coalesce(sum(amount), 0) FROM public.payments WHERE recorded_by = me AND closing_id IS NULL AND voided_at IS NULL AND method = 'TUNAI'),
      'transfer', (SELECT coalesce(sum(amount), 0) FROM public.payments WHERE recorded_by = me AND closing_id IS NULL AND voided_at IS NULL AND method = 'TRANSFER')),
    'perluTimbang', (SELECT coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) FROM (SELECT s.id, s.resi_no AS "resiNo", s.sender_name AS pengirim, s.status FROM public.shipments s
                     WHERE s.origin_id = b AND s.status IN ('CREATED','PICKED_UP','AT_ORIGIN_HUB') ORDER BY s.created_at LIMIT 6) x),
    'sjMenunggu', (SELECT count(*) FROM public.shipments s WHERE s.origin_id = b AND s.status = 'DELIVERED' AND coalesce(s.extra->>'suratJalanKembali', 'false') = 'true'
                   AND NOT EXISTS (SELECT 1 FROM public.doc_handovers h WHERE h.shipment_id = s.id AND h.kind = 'SJ_KEMBALI')),
    'jemputBaru', (SELECT count(*) FROM public.pickup_requests WHERE status = 'BARU'),
    'jemputTerlewat', (SELECT count(*) FROM public.pickup_requests WHERE status NOT IN ('SELESAI','BATAL','DIJEMPUT') AND pickup_date IS NOT NULL AND pickup_date < today));
END $$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['kas_terbuka()', 'kas_tutup(bigint,text)', 'kas_list(text)', 'kas_cocokkan(uuid,text,text)', 'kasir_terima_dokumen(uuid,text,text,text)', 'kasir_dokumen_list()', 'shipment_claims(uuid)', 'kasir_pelanggan_cari(text)', 'kasir_dashboard()'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
