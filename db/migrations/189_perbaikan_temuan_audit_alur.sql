-- 189: Perbaikan temuan audit alur kerja (20 Des 2026).
--  #3  Kasir tidak bisa membatalkan resi yang uang loketnya sudah tercatat atau yang punya setoran COD menunggu.
--  #4  Ambil sendiri di gudang tidak lagi terkunci "belum lunas" (kembali ke keputusan 135: gerbang bayar hanya tanda).
--  #5  Kurir boleh mencatat uang COD sebelum invoice terbit; konfirmasi Finance memakai invoice aktif saat itu.
--  #6  Serah terima antar petugas bisa ditarik (pemberi) atau ditolak (penerima).
--  #7  Antrean pesanan depo/Sales: batas 200 jadi 1000, yang aktif selalu di atas, dan dihitung koli yang sudah dibuatkan resi.
--  #9  Kasir boleh menetapkan tagihan BORONGAN (kendaraan dan alat berat tanpa timbang).
--  #11 Void/terbit ulang invoice tidak mematikan setoran COD yang menunggu (konfirmasi memakai invoice aktif).
--  #13 Revisi tujuan resi COD ke luar Sulawesi Selatan ditolak.
--  #14 Hapus permanen resi tidak menghapus pesanan induk (hanya melepas tautannya).
CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS text LANGUAGE plpgsql AS $$
BEGIN
  IF position(a in n) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan: %', left(a, 80); END IF;
  RETURN replace(n, a, b);
END $$;

-- ===== #5, #11: COD tanpa invoice dan konfirmasi memakai invoice aktif =====
ALTER TABLE public.cod_collections ALTER COLUMN invoice_id DROP NOT NULL;

CREATE OR REPLACE FUNCTION public.cod_collect(p_shipment uuid, p_amount bigint, p_note text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE s public.shipments; inv public.invoices; out_ bigint; cid uuid;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','DRIVER','CONTAINER_DRIVER']);
  SELECT * INTO s FROM public.shipments WHERE id = p_shipment;
  IF NOT FOUND OR NOT public.can_see(p_shipment) THEN RAISE EXCEPTION 'Resi tidak ditemukan atau bukan tugas Anda.' USING ERRCODE = '42501'; END IF;
  IF coalesce(s.extra->>'caraBayar', '') <> 'COD' THEN RAISE EXCEPTION 'Resi ini bukan COD.'; END IF;
  IF s.status IN ('CANCELLED') THEN RAISE EXCEPTION 'Resi ini sudah dibatalkan.'; END IF;
  IF p_amount IS NULL OR p_amount <= 0 OR p_amount > 100000000000 THEN RAISE EXCEPTION 'Jumlah uang COD harus lebih dari nol.'; END IF;
  IF length(coalesce(p_note, '')) > 300 THEN RAISE EXCEPTION 'Catatan terlalu panjang.'; END IF;
  SELECT * INTO inv FROM public.invoices WHERE shipment_id = p_shipment AND status <> 'VOID' ORDER BY created_at DESC LIMIT 1;
  IF FOUND THEN
    out_ := inv.total - public.invoice_paid(inv.id);
    IF out_ <= 0 THEN RAISE EXCEPTION 'Tagihan resi ini sudah lunas.'; END IF;
    IF p_amount > out_ THEN RAISE EXCEPTION 'Jumlah melebihi sisa tagihan (Rp%).', out_; END IF;
  END IF;
  IF EXISTS (SELECT 1 FROM public.cod_collections WHERE shipment_id = p_shipment AND status = 'MENUNGGU') THEN
    RAISE EXCEPTION 'Setoran COD resi ini masih menunggu konfirmasi Finance.'; END IF;
  INSERT INTO public.cod_collections(shipment_id, invoice_id, amount, collected_by, note)
  VALUES (p_shipment, CASE WHEN inv.id IS NULL THEN NULL ELSE inv.id END, p_amount, auth.uid(), nullif(btrim(p_note), '')) RETURNING id INTO cid;
  PERFORM public.log_audit('cod_collect', 'cod_collections', cid, NULL, jsonb_build_object('resi', s.resi_no, 'amount', p_amount, 'tanpaInvoice', inv.id IS NULL));
  RETURN jsonb_build_object('id', cid, 'amount', p_amount, 'status', 'MENUNGGU', 'menungguInvoice', inv.id IS NULL);
END $$;

CREATE OR REPLACE FUNCTION public.cod_confirm(p_id uuid, p_received bigint DEFAULT NULL, p_note text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE c public.cod_collections; inv public.invoices; amt bigint; r jsonb; pid uuid;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','FINANCE']);
  SELECT * INTO c FROM public.cod_collections WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Setoran COD tidak ditemukan.'; END IF;
  IF c.status <> 'MENUNGGU' THEN RAISE EXCEPTION 'Setoran ini sudah diputuskan.'; END IF;
  IF c.collected_by = auth.uid() THEN RAISE EXCEPTION 'Pencatat setoran tidak boleh mengonfirmasi setorannya sendiri.' USING ERRCODE = '42501'; END IF;
  amt := coalesce(p_received, c.amount);
  IF amt <= 0 THEN RAISE EXCEPTION 'Jumlah diterima harus lebih dari nol.'; END IF;
  IF amt <> c.amount AND coalesce(btrim(p_note), '') = '' THEN RAISE EXCEPTION 'Jumlah berbeda dari catatan kurir. Isi alasannya di catatan.'; END IF;
  -- selalu pakai invoice AKTIF resi ini (kurir mungkin mencatat sebelum invoice terbit, atau invoice lama sudah di-void/diterbitkan ulang)
  SELECT * INTO inv FROM public.invoices WHERE shipment_id = c.shipment_id AND status <> 'VOID' ORDER BY created_at DESC LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'Resi ini belum punya invoice aktif. Terbitkan invoice dulu lewat Resi belum ditagih, lalu konfirmasi setoran ini.'; END IF;
  r := public.record_payment(inv.id, 'TUNAI', amt, NULL, 'COD ' || coalesce(nullif(btrim(p_note), ''), 'dikonfirmasi Finance'), NULL);
  SELECT pa.payment_id INTO pid FROM public.payment_allocations pa WHERE pa.invoice_id = inv.id ORDER BY pa.created_at DESC LIMIT 1;
  UPDATE public.cod_collections SET status = 'DITERIMA', invoice_id = inv.id, decided_by = auth.uid(), decided_at = now(), received_amount = amt, decision_note = nullif(btrim(p_note), ''), payment_id = pid WHERE id = p_id;
  PERFORM public.log_audit('cod_confirm', 'cod_collections', p_id, jsonb_build_object('catatan', c.amount), jsonb_build_object('diterima', amt));
  RETURN r;
END $$;

DO $$
DECLARE d text; n text;
BEGIN
  -- cod_list: setoran tanpa invoice tetap tampil
  d := pg_get_functiondef('public.cod_list'::regproc);
  n := pg_temp._ganti(d, 'JOIN public.invoices i ON i.id = c.invoice_id', 'LEFT JOIN public.invoices i ON i.id = c.invoice_id');
  EXECUTE n;

  -- ===== #3: pembatalan resi =====
  d := pg_get_functiondef('public.shipment_cancel'::regproc);
  n := pg_temp._ganti(d, 'SELECT * INTO inv FROM public.invoices WHERE shipment_id = p_id AND status <> ''VOID'' FOR UPDATE;',
    'IF EXISTS (SELECT 1 FROM public.shipment_payments WHERE shipment_id = p_id) THEN RAISE EXCEPTION ''Uang pembayaran resi ini sudah tercatat di loket. Hubungi Pemilik untuk pengembalian dana sebelum membatalkan.''; END IF;
  IF EXISTS (SELECT 1 FROM public.cod_collections WHERE shipment_id = p_id AND status = ''MENUNGGU'') THEN RAISE EXCEPTION ''Ada setoran COD resi ini yang menunggu konfirmasi Finance. Selesaikan dulu.''; END IF;
  SELECT * INTO inv FROM public.invoices WHERE shipment_id = p_id AND status <> ''VOID'' FOR UPDATE;');
  EXECUTE n;

  -- ===== #4: ambil sendiri di gudang tidak terkunci belum lunas =====
  d := pg_get_functiondef('public.record_pod'::regproc);
  n := pg_temp._ganti(d, 'IF coalesce(s.extra->>''caraBayar'', '''') <> ''COD'' AND EXISTS (
         SELECT 1 FROM public.invoices v WHERE v.shipment_id = p_id AND v.status IN (''UNPAID'',''PARTIAL'') AND v.billing_rule = ''SEBELUM_DOORING'') THEN
      RAISE EXCEPTION ''Ongkir resi ini belum lunas. Customer retail wajib melunasi sebelum barang diambil. Minta Kasir atau Finance mencatat pembayarannya dulu.''; END IF;', '');
  EXECUTE n;

  -- ===== #9: tagihan Kasir borongan =====
  d := pg_get_functiondef('public.resi_set_tagihan'::regproc);
  n := pg_temp._ganti(d, 'IF p_satuan NOT IN (''KG'',''M3'') THEN RAISE EXCEPTION ''Pilih satuan harga: per kg atau per m3.''; END IF;',
                         'IF p_satuan NOT IN (''KG'',''M3'',''BORONGAN'') THEN RAISE EXCEPTION ''Pilih satuan harga: per kg, per m3, atau borongan.''; END IF;');
  n := pg_temp._ganti(n, 'IF coalesce(p_dasar, '''') NOT IN (''TERBESAR'',''AKTUAL'',''VOLUME'') THEN', 'IF p_satuan <> ''BORONGAN'' AND coalesce(p_dasar, '''') NOT IN (''TERBESAR'',''AKTUAL'',''VOLUME'') THEN');
  n := pg_temp._ganti(n, 'IF akt = 0 AND vol_cm3 = 0 THEN RAISE EXCEPTION ''Data timbang belum ada.''; END IF;',
                         'IF akt = 0 AND vol_cm3 = 0 AND p_satuan <> ''BORONGAN'' THEN RAISE EXCEPTION ''Data timbang belum ada. Untuk kendaraan atau alat berat tanpa timbangan, pilih Borongan.''; END IF;');
  n := pg_temp._ganti(n, '  IF p_satuan = ''KG'' THEN
    mn :=', '  IF p_satuan = ''BORONGAN'' THEN
    qty := 1;
  ELSIF p_satuan = ''KG'' THEN
    mn :=');
  n := pg_temp._ganti(n, '''dasar'', p_dasar,', '''dasar'', coalesce(p_dasar, ''TERBESAR''),');
  EXECUTE n;

  -- ===== #13: revisi tujuan resi COD =====
  d := pg_get_functiondef('public.shipment_revise'::regproc);
  n := pg_temp._ganti(d, 'area := p_changes->''area''; PERFORM public._valid_area(area);',
    'area := p_changes->''area''; PERFORM public._valid_area(area);
      IF coalesce(s.extra->>''caraBayar'', '''') = ''COD'' AND lower(btrim(coalesce(area->>''province'', ''''))) <> ''sulawesi selatan'' THEN
        RAISE EXCEPTION ''COD hanya untuk tujuan Sulawesi Selatan. Ubah cara bayar resi ini dulu bila tujuan harus dipindah.''; END IF;');
  EXECUTE n;

  -- ===== #7: antrean pesanan depo/Sales =====
  d := pg_get_functiondef('public.depo_intake_list'::regproc);
  n := pg_temp._ganti(d, 'ORDER BY i.created_at DESC LIMIT 200) x', 'ORDER BY (i.status IN (''BARU'',''DIAMBIL'')) DESC, i.created_at DESC LIMIT 1000) x');
  n := pg_temp._ganti(n, 'ORDER BY x."createdAt" DESC)', 'ORDER BY (x.status IN (''BARU'',''DIAMBIL'')) DESC, x."createdAt" DESC)');
  n := pg_temp._ganti(n, 'AS "resiSemua",', 'AS "resiSemua",
             (SELECT count(*) FROM public.depo_intake_resi l JOIN public.shipment_items it ON it.shipment_id = l.shipment_id WHERE l.intake_id = i.id) AS "koliResi",');
  EXECUTE n;

  -- ===== #5: antrean Finance: tanda COD menunggu invoice =====
  d := pg_get_functiondef('public.invoice_unbilled'::regproc);
  n := pg_temp._ganti(d, '''caraBayar'', s.extra->>''caraBayar'',', '''caraBayar'', s.extra->>''caraBayar'',
        ''codMenunggu'', EXISTS (SELECT 1 FROM public.cod_collections cc WHERE cc.shipment_id = s.id AND cc.status = ''MENUNGGU''),');
  n := pg_temp._ganti(n, 'ORDER BY ts DESC)', 'ORDER BY (x->>''codMenunggu'')::boolean DESC, ts DESC)');
  EXECUTE n;
END $$;

-- ===== #14: hapus permanen resi hanya melepas tautan pesanan induk =====
DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public._hapus_turunan'::regproc);
  n := pg_temp._ganti(d, '    IF EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid = c.t AND attname = ''id'' AND NOT attisdropped) THEN',
    '    IF c.t::oid IN (coalesce(to_regclass(''public.depo_intakes'')::oid, 0::oid), coalesce(to_regclass(''public.driver_intakes'')::oid, 0::oid)) THEN
      EXECUTE format(''UPDATE %s SET %I = NULL WHERE %I = ANY($1)'', c.t, c.col, c.col) USING p_ids;
      CONTINUE;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid = c.t AND attname = ''id'' AND NOT attisdropped) THEN');
  EXECUTE n;
END $$;

-- ===== #6: serah terima bisa ditarik atau ditolak =====
ALTER TABLE public.handover_events DROP CONSTRAINT IF EXISTS handover_events_state_check;
ALTER TABLE public.handover_events ADD CONSTRAINT handover_events_state_check CHECK (state IN ('PENDING_ACK','ACCEPTED','DIBATALKAN','DITOLAK'));
ALTER TABLE public.handover_events ADD COLUMN IF NOT EXISTS closed_note text;
ALTER TABLE public.handover_events ADD COLUMN IF NOT EXISTS closed_by uuid;

CREATE OR REPLACE FUNCTION public.handover_batal(p_handover uuid, p_reason text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE h public.handover_events; s public.shipments; nt text := btrim(coalesce(p_reason, '')); aksi text;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','KEPALA_OPS','HUB_MANAGER','DRIVER','WAREHOUSE','CONTAINER_DRIVER','MITRA_POS']);
  SELECT * INTO h FROM public.handover_events WHERE id = p_handover FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Serah terima tidak ditemukan.'; END IF;
  IF h.state <> 'PENDING_ACK' THEN RAISE EXCEPTION 'Serah terima ini sudah selesai atau ditutup.'; END IF;
  IF auth.uid() NOT IN (h.from_user_id, h.to_user_id) AND public.my_role() <> 'SUPER_ADMIN' THEN RAISE EXCEPTION 'Hanya pemberi, penerima, atau Super Admin yang dapat menutup serah terima ini.' USING ERRCODE = '42501'; END IF;
  IF length(nt) < 3 OR length(nt) > 300 THEN RAISE EXCEPTION 'Tulis alasan (3 sampai 300 huruf).'; END IF;
  aksi := CASE WHEN auth.uid() = h.to_user_id THEN 'DITOLAK' ELSE 'DIBATALKAN' END;
  UPDATE public.handover_events SET state = aksi, closed_note = nt, closed_by = auth.uid() WHERE id = p_handover;
  SELECT * INTO s FROM public.shipments WHERE id = h.shipment_id;
  PERFORM public.log_audit('handover_' || lower(aksi), 'handover_events', p_handover, jsonb_build_object('state', 'PENDING_ACK'), jsonb_build_object('resi', s.resi_no, 'alasan', nt));
  RETURN jsonb_build_object('state', aksi);
END $$;

CREATE OR REPLACE FUNCTION public.my_outgoing_handovers() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','KEPALA_OPS','HUB_MANAGER','DRIVER','WAREHOUSE','CONTAINER_DRIVER','MITRA_POS']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', h.id, 'shipmentId', s.id, 'resiNo', s.resi_no, 'toName', u.full_name, 'createdAt', h.created_at) ORDER BY h.created_at)
    FROM public.handover_events h JOIN public.shipments s ON s.id = h.shipment_id JOIN public.users u ON u.id = h.to_user_id
    WHERE h.from_user_id = auth.uid() AND h.state = 'PENDING_ACK'), '[]'::jsonb);
END $$;

REVOKE ALL ON FUNCTION public.handover_batal(uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.my_outgoing_handovers() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.handover_batal(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.my_outgoing_handovers() TO authenticated;
REVOKE ALL ON FUNCTION public.cod_collect(uuid, bigint, text), public.cod_confirm(uuid, bigint, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.cod_collect(uuid, bigint, text), public.cod_confirm(uuid, bigint, text) TO authenticated;
