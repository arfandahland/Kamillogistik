-- 103: Cabang aktif, invoice hanya Finance Pusat, pembayaran loket Kasir, dan gerbang bayar di cabang tujuan.
--  * Cabang HUB aktif hanya Jakarta (pusat), Makassar, Surabaya. Balikpapan dan Morowali dinonaktifkan bila tidak punya staf, resi, atau manifest.
--    Titik mitra tujuan (type MITRA) tetap aktif karena dipakai sebagai kota tujuan resi.
--  * Peran baru FINANCE_CABANG (Admin Keuangan Cabang): hanya mengonfirmasi status bayar di cabang tujuan, bukan menerbitkan invoice.
--  * Invoice hanya diterbitkan Finance Pusat (peran FINANCE). Kasir mencatat pembayaran loket per resi (shipment_payments) dan menyetor datanya.
--  * Gerbang bayar: resi non-PKS dan non-COD tidak bisa diantar ke penerima sebelum Admin Keuangan Cabang tujuan menyatakan "Sudah Bayar".

CREATE OR REPLACE FUNCTION pg_temp.ganti(p_name text, p_dari text, p_ke text, p_opsional boolean DEFAULT false) RETURNS void LANGUAGE plpgsql AS $$
DECLARE n int; d text; o oid;
BEGIN
  SELECT count(*), min(p.oid) INTO n, o FROM pg_proc p WHERE p.proname = p_name AND p.pronamespace = 'public'::regnamespace;
  IF n <> 1 THEN RAISE EXCEPTION 'Fungsi % ditemukan % kali (harus 1).', p_name, n; END IF;
  d := pg_get_functiondef(o);
  IF position(p_ke IN d) > 0 AND position(p_dari IN d) = 0 THEN RETURN; END IF;
  IF position(p_dari IN d) = 0 THEN
    IF p_opsional THEN RETURN; END IF;
    RAISE EXCEPTION 'Pola tidak ditemukan di %: %', p_name, p_dari;
  END IF;
  EXECUTE replace(d, p_dari, p_ke);
END $$;

-- 1. Cabang aktif ----------------------------------------------------------------------------------------------
UPDATE public.branches_partners b SET status = 'INACTIVE', updated_at = now()
WHERE b.type = 'HUB' AND b.code IN ('BPN','MRW') AND b.status = 'ACTIVE'
  AND NOT EXISTS (SELECT 1 FROM public.employee_profiles e WHERE e.branch_id = b.id)
  AND NOT EXISTS (SELECT 1 FROM public.shipments s WHERE s.origin_id = b.id OR s.dest_id = b.id)
  AND NOT EXISTS (SELECT 1 FROM public.manifests m WHERE m.origin_id = b.id OR m.dest_id = b.id)
  AND NOT EXISTS (SELECT 1 FROM public.branches_partners x WHERE x.transit_hub_id = b.id);

-- 2. Peran Admin Keuangan Cabang -------------------------------------------------------------------------------
ALTER TABLE public.employee_profiles DROP CONSTRAINT IF EXISTS employee_profiles_role_chk;
ALTER TABLE public.employee_profiles ADD CONSTRAINT employee_profiles_role_chk CHECK (role IN ('SUPER_ADMIN','OWNER','HUB_MANAGER','MITRA_POS','DRIVER','WAREHOUSE','CONTAINER_DRIVER','HRD','KONTEN','FINANCE','FINANCE_CABANG','CS_SALES','MV','MV_MASTER','DEPO','DISPATCHER'));
ALTER TABLE public.staff_invites DROP CONSTRAINT IF EXISTS staff_invites_role_chk;
ALTER TABLE public.staff_invites ADD CONSTRAINT staff_invites_role_chk CHECK (role IN ('SUPER_ADMIN','OWNER','HUB_MANAGER','MITRA_POS','DRIVER','WAREHOUSE','CONTAINER_DRIVER','HRD','KONTEN','FINANCE','FINANCE_CABANG','CS_SALES','MV','MV_MASTER','DEPO','DISPATCHER'));

SELECT pg_temp.ganti('owner_create_staff', '''DEPO'',''DISPATCHER'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''', '''DEPO'',''DISPATCHER'',''FINANCE_CABANG'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''');
SELECT pg_temp.ganti('owner_update_staff', '''DEPO'',''DISPATCHER'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''', '''DEPO'',''DISPATCHER'',''FINANCE_CABANG'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''');
SELECT pg_temp.ganti('owner_create_staff', '''DEPO'',''DISPATCHER'') AND p_branch IS NULL', '''DEPO'',''DISPATCHER'',''FINANCE_CABANG'') AND p_branch IS NULL', true);
SELECT pg_temp.ganti('owner_update_staff', '''DEPO'',''DISPATCHER'') AND p_branch IS NULL', '''DEPO'',''DISPATCHER'',''FINANCE_CABANG'') AND p_branch IS NULL', true);
SELECT pg_temp.ganti('can_see', '''MITRA_POS'',''DEPO'',''CS_SALES'')', '''MITRA_POS'',''DEPO'',''CS_SALES'',''FINANCE_CABANG'')');
SELECT pg_temp.ganti('staff_get_shipment', '''FINANCE'',''CS_SALES'',''MV'',''MV_MASTER''', '''FINANCE'',''FINANCE_CABANG'',''CS_SALES'',''MV'',''MV_MASTER''');

-- 3. Invoice hanya Finance Pusat ---------------------------------------------------------------------------------
SELECT pg_temp.ganti('invoice_issue', 'rl := public.require_role(ARRAY[''MITRA_POS'',''FINANCE'']);', 'rl := public.require_role(ARRAY[''FINANCE'']);');
SELECT pg_temp.ganti('invoice_hardcopy', 'ARRAY[''SUPER_ADMIN'',''FINANCE'',''MITRA_POS'']', 'ARRAY[''SUPER_ADMIN'',''FINANCE'']');
SELECT pg_temp.ganti('invoice_hardcopy', 'due := CASE WHEN inv.billing_rule = ''TEMPO'' THEN', 'due := CASE WHEN inv.billing_rule = ''TEMPO'' AND inv.due_date IS NULL THEN');
SELECT pg_temp.ganti('record_payment', 'ARRAY[''SUPER_ADMIN'',''MITRA_POS'',''FINANCE'']', 'ARRAY[''SUPER_ADMIN'',''FINANCE'']');
SELECT pg_temp.ganti('invoice_detail', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''MITRA_POS'',''FINANCE'']', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''FINANCE'']');
SELECT pg_temp.ganti('staff_list_invoices', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''MITRA_POS'',''FINANCE'']', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''FINANCE'']');

-- 4. Pembayaran loket Kasir -----------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.shipment_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id uuid NOT NULL REFERENCES public.shipments(id),
  payment_id uuid NOT NULL UNIQUE REFERENCES public.payments(id),
  branch_id uuid REFERENCES public.branches_partners(id),
  kind text NOT NULL CHECK (kind IN ('LOKET','TUJUAN')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS shipment_payments_shipment ON public.shipment_payments(shipment_id);
CREATE INDEX IF NOT EXISTS shipment_payments_branch ON public.shipment_payments(branch_id, created_at DESC);
ALTER TABLE public.shipment_payments ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.shipment_payments FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS public.shipment_pay_gate (
  shipment_id uuid PRIMARY KEY REFERENCES public.shipments(id),
  branch_id uuid REFERENCES public.branches_partners(id),
  method text NOT NULL CHECK (method IN ('TUNAI','TRANSFER','SUDAH_DI_ASAL')),
  amount bigint CHECK (amount IS NULL OR amount >= 0),
  reference text CHECK (reference IS NULL OR length(reference) <= 120),
  note text CHECK (note IS NULL OR length(note) <= 300),
  payment_id uuid REFERENCES public.payments(id),
  confirmed_by uuid REFERENCES public.users(id),
  confirmed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS shipment_pay_gate_branch ON public.shipment_pay_gate(branch_id, confirmed_at DESC);
CREATE INDEX IF NOT EXISTS shipment_pay_gate_payment ON public.shipment_pay_gate(payment_id);
CREATE INDEX IF NOT EXISTS shipment_pay_gate_by ON public.shipment_pay_gate(confirmed_by);
ALTER TABLE public.shipment_pay_gate ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.shipment_pay_gate FROM PUBLIC, anon, authenticated;

-- Pembayaran yang sudah dicatat (loket atau tujuan) otomatis dialokasikan ke invoice yang diterbitkan Finance Pusat
CREATE OR REPLACE FUNCTION public._alokasi_bayar(p_shipment uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE inv public.invoices; sp record; room bigint; frees bigint; pakai bigint; terbayar bigint;
BEGIN
  SELECT * INTO inv FROM public.invoices WHERE shipment_id = p_shipment AND status IN ('UNPAID','PARTIAL') FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;
  FOR sp IN SELECT x.payment_id, p.amount, coalesce((SELECT sum(a.amount) FROM public.payment_allocations a WHERE a.payment_id = x.payment_id), 0) AS dipakai
            FROM public.shipment_payments x JOIN public.payments p ON p.id = x.payment_id
            WHERE x.shipment_id = p_shipment AND p.voided_at IS NULL ORDER BY p.paid_at LOOP
    room := inv.total - public.invoice_paid(inv.id);
    EXIT WHEN room <= 0;
    frees := sp.amount - sp.dipakai;
    CONTINUE WHEN frees <= 0;
    pakai := least(frees, room);
    INSERT INTO public.payment_allocations(payment_id, invoice_id, amount) VALUES (sp.payment_id, inv.id, pakai);
  END LOOP;
  terbayar := public.invoice_paid(inv.id);
  UPDATE public.invoices SET status = CASE WHEN terbayar >= total THEN 'PAID' WHEN terbayar > 0 THEN 'PARTIAL' ELSE status END, updated_at = now() WHERE id = inv.id;
END $$;
REVOKE ALL ON FUNCTION public._alokasi_bayar(uuid) FROM PUBLIC, anon, authenticated;

SELECT pg_temp.ganti('invoice_issue', 'RETURN jsonb_build_object(''id'', inv, ''invoiceNo'', invno, ''total'', total);', 'PERFORM public._alokasi_bayar(p_shipment);
  RETURN jsonb_build_object(''id'', inv, ''invoiceNo'', invno, ''total'', total);');

CREATE OR REPLACE FUNCTION public.kasir_catat_bayar(p_shipment uuid, p_method text, p_amount bigint, p_reference text DEFAULT NULL, p_note text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE s public.shipments; pid uuid; b uuid := public.my_branch(); ref text := nullif(trim(coalesce(p_reference, '')), ''); nt text := nullif(trim(coalesce(p_note, '')), '');
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS']);
  SELECT * INTO s FROM public.shipments WHERE id = p_shipment FOR UPDATE;
  IF NOT FOUND OR s.origin_id IS DISTINCT FROM b THEN RAISE EXCEPTION 'Resi tidak ditemukan atau bukan dari cabang Anda.'; END IF;
  IF s.status = 'CANCELLED' THEN RAISE EXCEPTION 'Resi ini sudah dibatalkan.'; END IF;
  IF s.company_id IS NOT NULL THEN RAISE EXCEPTION 'Pelanggan PKS ditagih Finance Pusat lewat invoice. Kasir tidak menerima pembayaran untuk resi ini.'; END IF;
  IF p_method NOT IN ('TUNAI','TRANSFER') THEN RAISE EXCEPTION 'Cara bayar harus tunai atau transfer.'; END IF;
  IF p_amount IS NULL OR p_amount <= 0 OR p_amount > 100000000000 THEN RAISE EXCEPTION 'Isi jumlah pembayaran dengan benar.'; END IF;
  IF p_method = 'TRANSFER' AND ref IS NULL THEN RAISE EXCEPTION 'Untuk transfer, isi nama pengirim atau nomor referensi supaya mudah dicocokkan dengan mutasi rekening.'; END IF;
  IF length(coalesce(ref, '')) > 120 OR length(coalesce(nt, '')) > 300 THEN RAISE EXCEPTION 'Referensi atau catatan terlalu panjang.'; END IF;
  INSERT INTO public.payments(method, amount, reference, note, verified_by, recorded_by) VALUES (p_method, p_amount, ref, nt, auth.uid(), auth.uid()) RETURNING id INTO pid;
  INSERT INTO public.shipment_payments(shipment_id, payment_id, branch_id, kind) VALUES (p_shipment, pid, b, 'LOKET');
  PERFORM public._alokasi_bayar(p_shipment);
  PERFORM public.log_audit('kasir_catat_bayar', 'shipments', p_shipment, NULL, jsonb_build_object('metode', p_method, 'jumlah', p_amount, 'referensi', ref));
  RETURN jsonb_build_object('ok', true, 'paymentId', pid);
END $$;

-- 5. Gerbang bayar di cabang tujuan -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public._gate_bayar(p_shipment uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments;
BEGIN
  SELECT * INTO s FROM public.shipments WHERE id = p_shipment;
  IF NOT FOUND THEN RETURN; END IF;
  IF s.company_id IS NOT NULL THEN RETURN; END IF;
  IF coalesce(s.extra->>'caraBayar', '') = 'COD' THEN RETURN; END IF;
  IF EXISTS (SELECT 1 FROM public.shipment_pay_gate g WHERE g.shipment_id = p_shipment) THEN RETURN; END IF;
  IF EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = p_shipment AND v.status = 'PAID') THEN RETURN; END IF;
  RAISE EXCEPTION 'Barang ini terkunci: pembayaran belum dikonfirmasi Admin Keuangan cabang tujuan. Minta mereka menandai "Sudah Bayar" dulu.';
END $$;
REVOKE ALL ON FUNCTION public._gate_bayar(uuid) FROM PUBLIC, anon, authenticated;

SELECT pg_temp.ganti('advance_shipment',
$q$IF p_to = 'OUT_FOR_DELIVERY' AND coalesce(s.extra->>'caraBayar', '') <> 'COD' AND EXISTS (
       SELECT 1 FROM public.invoices v WHERE v.shipment_id = p_id AND v.status IN ('UNPAID','PARTIAL') AND v.billing_rule = 'SEBELUM_DOORING') THEN
    RAISE EXCEPTION 'Ongkir resi ini belum lunas. Customer retail wajib melunasi sebelum barang diantar. Minta Kasir atau Finance mencatat pembayarannya dulu.'; END IF;$q$,
$q$IF p_to = 'OUT_FOR_DELIVERY' THEN PERFORM public._gate_bayar(p_id); END IF;$q$);

SELECT pg_temp.ganti('vendor_link_deliver',
$q$IF coalesce(s.extra->>'caraBayar', '') <> 'COD' AND EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = s.id AND v.status IN ('UNPAID','PARTIAL') AND v.billing_rule = 'SEBELUM_DOORING') THEN
    RAISE EXCEPTION 'Ongkir resi ini belum lunas. Hubungi divisi MV sebelum menyerahkan barang ke penerima.'; END IF;$q$,
$q$PERFORM public._gate_bayar(s.id);$q$);

-- Daftar resi di cabang tujuan yang menunggu atau sudah dikonfirmasi bayarnya
CREATE OR REPLACE FUNCTION public.bayar_tujuan_list(p_tab text DEFAULT 'belum') RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE r text; b uuid := public.my_branch(); semua boolean;
BEGIN
  r := public.require_role(ARRAY['FINANCE_CABANG','SUPER_ADMIN','OWNER','FINANCE']);
  semua := r <> 'FINANCE_CABANG';
  RETURN jsonb_build_object(
    'belum', (SELECT count(*) FROM public.shipments s WHERE s.company_id IS NULL AND coalesce(s.extra->>'caraBayar', '') <> 'COD' AND s.status IN ('ARRIVED_DEST_PORT','AT_DEST_HUB','OUT_FOR_DELIVERY')
              AND (semua OR s.dest_id = b OR s.final_dest_id = b) AND NOT EXISTS (SELECT 1 FROM public.shipment_pay_gate g WHERE g.shipment_id = s.id) AND NOT EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = s.id AND v.status = 'PAID')),
    'items', coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x."tiba" DESC NULLS LAST) FROM (
      SELECT s.id, s.resi_no AS "resiNo", s.sender_name AS pengirim, s.receiver_name AS penerima, o.city AS asal, d.city AS tujuan, s.status, s.mode,
             coalesce(s.extra->>'caraBayar', '') AS "caraBayar",
             (SELECT coalesce(sum(p.amount), 0) FROM public.shipment_payments sp JOIN public.payments p ON p.id = sp.payment_id WHERE sp.shipment_id = s.id AND sp.kind = 'LOKET' AND p.voided_at IS NULL) AS "bayarAsal",
             (SELECT v.invoice_no FROM public.invoices v WHERE v.shipment_id = s.id AND v.status <> 'VOID' ORDER BY v.created_at DESC LIMIT 1) AS "invoiceNo",
             (SELECT v.total FROM public.invoices v WHERE v.shipment_id = s.id AND v.status <> 'VOID' ORDER BY v.created_at DESC LIMIT 1) AS "invoiceTotal",
             (g.shipment_id IS NOT NULL OR EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = s.id AND v.status = 'PAID')) AS "sudahBayar",
             g.method AS "gateMetode", g.amount AS "gateJumlah", g.reference AS "gateRef", g.note AS "gateCatatan", g.confirmed_at AS "gateAt", (SELECT u.full_name FROM public.users u WHERE u.id = g.confirmed_by) AS "gateOleh",
             (SELECT max(t.server_ts) FROM public.tracking_logs t WHERE t.shipment_id = s.id AND t.status IN ('ARRIVED_DEST_PORT','AT_DEST_HUB')) AS "tiba"
      FROM public.shipments s JOIN public.branches_partners o ON o.id = s.origin_id JOIN public.branches_partners d ON d.id = s.dest_id
      LEFT JOIN public.shipment_pay_gate g ON g.shipment_id = s.id
      WHERE s.company_id IS NULL AND coalesce(s.extra->>'caraBayar', '') <> 'COD' AND s.status IN ('ARRIVED_DEST_PORT','AT_DEST_HUB','OUT_FOR_DELIVERY','DELIVERED')
        AND (semua OR s.dest_id = b OR s.final_dest_id = b)
        AND (CASE WHEN p_tab = 'sudah' THEN (g.shipment_id IS NOT NULL OR EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = s.id AND v.status = 'PAID'))
                  ELSE (s.status <> 'DELIVERED' AND g.shipment_id IS NULL AND NOT EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = s.id AND v.status = 'PAID')) END)
      ORDER BY s.updated_at DESC LIMIT 200) x), '[]'::jsonb));
END $$;

-- Admin Keuangan Cabang menyatakan Sudah Bayar (status bayar saja, bukan menerbitkan invoice)
CREATE OR REPLACE FUNCTION public.bayar_tujuan_set(p_shipment uuid, p_method text, p_amount bigint DEFAULT NULL, p_reference text DEFAULT NULL, p_note text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE r text; b uuid := public.my_branch(); s public.shipments; pid uuid; ref text := nullif(trim(coalesce(p_reference, '')), ''); nt text := nullif(trim(coalesce(p_note, '')), '');
BEGIN
  r := public.require_role(ARRAY['FINANCE_CABANG','SUPER_ADMIN']);
  SELECT * INTO s FROM public.shipments WHERE id = p_shipment FOR UPDATE;
  IF NOT FOUND OR (r = 'FINANCE_CABANG' AND s.dest_id IS DISTINCT FROM b AND s.final_dest_id IS DISTINCT FROM b) THEN RAISE EXCEPTION 'Resi tidak ditemukan atau bukan tujuan cabang Anda.'; END IF;
  IF s.company_id IS NOT NULL THEN RAISE EXCEPTION 'Resi PKS tidak memakai gerbang bayar. Finance Pusat menagih lewat invoice.'; END IF;
  IF coalesce(s.extra->>'caraBayar', '') = 'COD' THEN RAISE EXCEPTION 'Resi COD dibayar ke kurir saat diantar, tidak memakai gerbang bayar.'; END IF;
  IF s.status NOT IN ('ARRIVED_DEST_PORT','AT_DEST_HUB','OUT_FOR_DELIVERY') THEN RAISE EXCEPTION 'Barang belum tiba di cabang tujuan atau sudah diterima. Status sekarang %.', s.status; END IF;
  IF EXISTS (SELECT 1 FROM public.shipment_pay_gate WHERE shipment_id = p_shipment) THEN RAISE EXCEPTION 'Resi ini sudah ditandai Sudah Bayar.'; END IF;
  IF p_method NOT IN ('TUNAI','TRANSFER','SUDAH_DI_ASAL') THEN RAISE EXCEPTION 'Pilih cara bayar: tunai, transfer, atau sudah dibayar di cabang asal.'; END IF;
  IF length(coalesce(ref, '')) > 120 OR length(coalesce(nt, '')) > 300 THEN RAISE EXCEPTION 'Referensi atau catatan terlalu panjang.'; END IF;
  IF p_method = 'SUDAH_DI_ASAL' THEN
    IF NOT EXISTS (SELECT 1 FROM public.shipment_payments sp JOIN public.payments p ON p.id = sp.payment_id WHERE sp.shipment_id = p_shipment AND p.voided_at IS NULL) AND nt IS NULL THEN
      RAISE EXCEPTION 'Kasir asal belum mencatat pembayaran. Tulis catatan dasar konfirmasi Anda.'; END IF;
  ELSE
    IF p_amount IS NULL OR p_amount <= 0 OR p_amount > 100000000000 THEN RAISE EXCEPTION 'Isi jumlah yang diterima dengan benar.'; END IF;
    IF p_method = 'TRANSFER' AND ref IS NULL THEN RAISE EXCEPTION 'Untuk transfer, isi nama pengirim atau nomor referensi.'; END IF;
    INSERT INTO public.payments(method, amount, reference, note, verified_by, recorded_by) VALUES (p_method, p_amount, ref, nt, auth.uid(), auth.uid()) RETURNING id INTO pid;
    INSERT INTO public.shipment_payments(shipment_id, payment_id, branch_id, kind) VALUES (p_shipment, pid, coalesce(b, s.dest_id), 'TUJUAN');
  END IF;
  INSERT INTO public.shipment_pay_gate(shipment_id, branch_id, method, amount, reference, note, payment_id, confirmed_by) VALUES (p_shipment, coalesce(b, s.dest_id), p_method, p_amount, ref, nt, pid, auth.uid());
  PERFORM public._alokasi_bayar(p_shipment);
  PERFORM public.log_audit('bayar_tujuan_set', 'shipments', p_shipment, jsonb_build_object('status', 'BELUM_BAYAR'), jsonb_build_object('status', 'SUDAH_BAYAR', 'metode', p_method, 'jumlah', p_amount, 'referensi', ref));
  RETURN jsonb_build_object('ok', true);
END $$;

-- Ringkasan status bayar satu resi untuk kartu di halaman resi
CREATE OR REPLACE FUNCTION public.shipment_pay_info(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE r text := public.my_role(); s public.shipments; g public.shipment_pay_gate; uang boolean; alasan text;
BEGIN
  IF r IS NULL OR NOT public.can_see(p_id) THEN RAISE EXCEPTION 'Resi tidak ditemukan atau bukan tugas Anda.'; END IF;
  SELECT * INTO s FROM public.shipments WHERE id = p_id;
  uang := r IN ('SUPER_ADMIN','OWNER','FINANCE','FINANCE_CABANG','MITRA_POS');
  SELECT * INTO g FROM public.shipment_pay_gate WHERE shipment_id = p_id;
  alasan := CASE WHEN s.company_id IS NOT NULL THEN 'PKS' WHEN coalesce(s.extra->>'caraBayar', '') = 'COD' THEN 'COD' END;
  RETURN jsonb_build_object(
    'gerbang', alasan IS NULL,
    'tidakPerlu', alasan,
    'sudahBayar', g.shipment_id IS NOT NULL OR EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = p_id AND v.status = 'PAID'),
    'konfirmasi', CASE WHEN g.shipment_id IS NULL THEN NULL ELSE jsonb_build_object('metode', g.method, 'jumlah', CASE WHEN uang THEN g.amount END, 'at', g.confirmed_at, 'oleh', (SELECT u.full_name FROM public.users u WHERE u.id = g.confirmed_by), 'catatan', g.note) END,
    'loket', CASE WHEN uang THEN coalesce((SELECT jsonb_agg(jsonb_build_object('metode', p.method, 'jumlah', p.amount, 'referensi', p.reference, 'at', p.paid_at, 'oleh', (SELECT u.full_name FROM public.users u WHERE u.id = p.recorded_by), 'jenis', sp.kind) ORDER BY p.paid_at)
                    FROM public.shipment_payments sp JOIN public.payments p ON p.id = sp.payment_id WHERE sp.shipment_id = p_id AND p.voided_at IS NULL), '[]'::jsonb) END);
END $$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['kasir_catat_bayar(uuid,text,bigint,text,text)', 'bayar_tujuan_list(text)', 'bayar_tujuan_set(uuid,text,bigint,text,text)', 'shipment_pay_info(uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
