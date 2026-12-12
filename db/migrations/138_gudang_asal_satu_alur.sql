-- 138: Satu alur di gudang ASAL untuk Kepala Gudang (arahan pemilik, 12 Des 2026):
--   pindai resi/barang -> terima fisik -> ukur berat/volume per barang -> QC -> tempatkan (Gudang 1/2 bila ada) -> otomatis jadi stok siap muat.
-- Perbaikan masalah: resi baru dari Kasir berstatus CREATED sehingga tidak muncul di beranda/antrean Kepala Gudang.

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

ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS origin_warehouse_id uuid REFERENCES public.warehouses(id);
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS origin_qc_status text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS origin_qc_note text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS origin_qc_at timestamptz;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS origin_qc_by uuid REFERENCES public.users(id);
DO $$ BEGIN
  ALTER TABLE public.shipments ADD CONSTRAINT shipments_origin_qc_chk CHECK (origin_qc_status IS NULL OR origin_qc_status IN ('LOLOS','RUSAK','KURANG'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
-- Resi yang sudah lewat tahap ukur sebelum alur ini dianggap sudah beres (tidak masuk antrean baru).
UPDATE public.shipments SET origin_qc_status = 'LOLOS', origin_qc_at = now(), origin_qc_note = 'Data lama sebelum alur satu pindai'
 WHERE origin_qc_status IS NULL AND status NOT IN ('CREATED','PICKED_UP','AT_ORIGIN_HUB');

-- Resi yang perlu diproses Kepala Gudang di cabang asalnya.
CREATE OR REPLACE FUNCTION public._perlu_proses_asal(s public.shipments) RETURNS boolean
LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT s.origin_id = public.my_branch() AND s.origin_qc_status IS NULL AND s.manifest_id IS NULL AND s.closed_at IS NULL
     AND (s.status IN ('PICKED_UP','AT_ORIGIN_HUB','SORTED_INVOICED') OR (s.status = 'CREATED' AND s.pickup_type = 'DROPOFF'));
$$;

-- Antrean: semua resi yang menunggu diproses.
CREATE OR REPLACE FUNCTION public.gudang_asal_antrean() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid := public.my_branch();
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER']);
  IF b IS NULL THEN RETURN '[]'::jsonb; END IF;
  RETURN coalesce((SELECT jsonb_agg(to_jsonb(z) ORDER BY z."dibuat") FROM (
    SELECT s.id, s.resi_no AS "resiNo", s.receiver_name AS receiver, d.city AS tujuan, s.status, s.created_at AS "dibuat",
      (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id)::int AS koli,
      (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id AND i.weight_kg IS NOT NULL)::int AS ditimbang
    FROM public.shipments s JOIN public.branches_partners d ON d.id = s.dest_id
    WHERE public._perlu_proses_asal(s) ORDER BY s.created_at LIMIT 300) z), '[]'::jsonb);
END $$;

-- Data satu resi untuk layar proses.
CREATE OR REPLACE FUNCTION public.gudang_asal_ambil(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; b uuid := public.my_branch();
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id;
  IF NOT FOUND OR s.origin_id IS DISTINCT FROM b THEN RAISE EXCEPTION 'Resi ini bukan dari gudang cabang Anda.'; END IF;
  RETURN jsonb_build_object('id', s.id, 'resiNo', s.resi_no, 'status', s.status, 'pickup', s.pickup_type, 'mode', s.mode,
    'basis', (SELECT c.billing_basis FROM public.companies c WHERE c.id = s.company_id),
    'receiver', s.receiver_name, 'sender', s.sender_name, 'tujuan', (SELECT city FROM public.branches_partners WHERE id = s.dest_id),
    'contents', s.contents, 'packaging', s.packaging, 'fragile', s.fragile, 'note', NULL,
    'selesai', s.origin_qc_status IS NOT NULL, 'qc', s.origin_qc_status, 'qcNote', s.origin_qc_note,
    'gudangId', s.origin_warehouse_id, 'gudangNama', (SELECT w.name FROM public.warehouses w WHERE w.id = s.origin_warehouse_id),
    'bisaUbah', public._perlu_proses_asal(s) AND NOT EXISTS (SELECT 1 FROM public.invoices iv WHERE iv.shipment_id = s.id AND iv.status <> 'VOID'),
    'bisaProses', public._perlu_proses_asal(s),
    'gudang', coalesce((SELECT jsonb_agg(jsonb_build_object('id', w.id, 'nama', w.name) ORDER BY w.sort_order, w.name) FROM public.warehouses w WHERE w.branch_id = b AND w.is_active), '[]'::jsonb),
    'items', (SELECT coalesce(jsonb_agg(jsonb_build_object('barcode', i.barcode, 'berat', i.weight_kg, 'l', i.l_cm, 'w', i.w_cm, 'h', i.h_cm) ORDER BY i.barcode), '[]'::jsonb) FROM public.shipment_items i WHERE i.shipment_id = s.id));
END $$;

-- Proses sekaligus: terima fisik + ukur + QC + tempatkan. Setelah ini resi otomatis menjadi stok siap muat (SORTED_INVOICED).
CREATE OR REPLACE FUNCTION public.gudang_asal_proses(p_id uuid, p_items jsonb, p_gudang uuid, p_qc text, p_catatan text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid := public.my_branch(); s public.shipments; e jsonb; it public.shipment_items; basis text; w numeric; l numeric; wd numeric; h numeric;
  ng int; gid uuid; kondisi text; kemasan text; ada_invoice boolean; kg numeric; belum int;
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER']);
  IF p_qc NOT IN ('LOLOS','RUSAK','KURANG') THEN RAISE EXCEPTION 'Pilih hasil QC.'; END IF;
  IF p_qc <> 'LOLOS' AND coalesce(length(trim(p_catatan)), 0) < 3 THEN RAISE EXCEPTION 'Jelaskan kondisi barang di catatan (wajib bila rusak atau kurang koli).'; END IF;
  SELECT * INTO s FROM public.shipments WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR s.origin_id IS DISTINCT FROM b THEN RAISE EXCEPTION 'Resi ini bukan dari gudang cabang Anda.'; END IF;
  IF NOT public._perlu_proses_asal(s) THEN RAISE EXCEPTION 'Resi ini tidak sedang menunggu diproses (sudah selesai, sudah masuk manifest, atau barang belum dijemput).'; END IF;
  SELECT c.billing_basis INTO basis FROM public.companies c WHERE c.id = s.company_id;
  ada_invoice := EXISTS (SELECT 1 FROM public.invoices WHERE shipment_id = s.id AND status <> 'VOID');

  -- Penempatan: wajib bila cabang punya gudang; otomatis bila hanya satu.
  SELECT count(*) INTO ng FROM public.warehouses WHERE branch_id = b AND is_active;
  IF ng > 0 THEN
    IF p_gudang IS NULL AND ng = 1 THEN SELECT id INTO gid FROM public.warehouses WHERE branch_id = b AND is_active; ELSE gid := p_gudang; END IF;
    IF gid IS NULL OR NOT EXISTS (SELECT 1 FROM public.warehouses WHERE id = gid AND branch_id = b AND is_active) THEN RAISE EXCEPTION 'Pilih gudang penempatan.'; END IF;
  END IF;

  -- Ukur: berat dan ukuran tiap barang (dikunci bila invoice sudah terbit)
  IF NOT ada_invoice THEN
    IF jsonb_typeof(coalesce(p_items, 'null'::jsonb)) <> 'array' THEN RAISE EXCEPTION 'Data ukur tidak valid.'; END IF;
    FOR e IN SELECT * FROM jsonb_array_elements(p_items) LOOP
      SELECT * INTO it FROM public.shipment_items WHERE shipment_id = s.id AND barcode = upper(trim(e->>'barcode'));
      IF NOT FOUND THEN RAISE EXCEPTION 'Barang % bukan bagian dari resi ini.', e->>'barcode'; END IF;
      w := nullif(e->>'berat', '')::numeric; l := nullif(e->>'l', '')::numeric; wd := nullif(e->>'w', '')::numeric; h := nullif(e->>'h', '')::numeric;
      IF basis = 'M3' THEN
        IF l IS NULL OR wd IS NULL OR h IS NULL THEN RAISE EXCEPTION 'Akun ini ditagih per m3. Isi panjang, lebar, tinggi untuk barang %.', it.barcode; END IF;
        w := 0;
      ELSIF coalesce(w, 0) <= 0 OR w > 50000 THEN RAISE EXCEPTION 'Berat barang % harus lebih dari 0 dan paling banyak 50.000 kg.', it.barcode; END IF;
      IF (l IS NOT NULL AND (l <= 0 OR l > 2000)) OR (wd IS NOT NULL AND (wd <= 0 OR wd > 2000)) OR (h IS NOT NULL AND (h <= 0 OR h > 2000)) THEN
        RAISE EXCEPTION 'Ukuran barang % tidak wajar (1 sampai 2.000 cm).', it.barcode; END IF;
      IF (l IS NULL) <> (wd IS NULL) OR (wd IS NULL) <> (h IS NULL) THEN RAISE EXCEPTION 'Ukuran barang % diisi lengkap (p, l, t) atau kosongkan semua.', it.barcode; END IF;
      UPDATE public.shipment_items SET weight_kg = w, l_cm = l, w_cm = wd, h_cm = h WHERE id = it.id;
    END LOOP;
  END IF;
  SELECT count(*) INTO belum FROM public.shipment_items WHERE shipment_id = s.id AND weight_kg IS NULL;
  IF belum > 0 THEN RAISE EXCEPTION 'Masih % barang yang belum diukur. Isi berat dan ukuran semua barang.', belum; END IF;

  kondisi := CASE p_qc WHEN 'LOLOS' THEN 'BAIK' WHEN 'RUSAK' THEN 'PENYOK' ELSE 'KURANG_JUMLAH' END;
  kemasan := CASE WHEN s.packaging IN ('KARDUS','KARUNG','PLASTIK','KAYU','PALET','TANPA','LAINNYA') THEN s.packaging ELSE 'LAINNYA' END;

  -- Terima fisik (jika belum): jejak pelacakan dan catatan pemeriksaan tetap terisi, seperti alur terima biasa.
  IF s.status IN ('CREATED','PICKED_UP') THEN
    INSERT INTO public.shipment_inspections(shipment_id, stage, contents, packaging, conditions, note, reported_by)
    VALUES (s.id, 'ORIGIN_HUB', coalesce(nullif(trim(s.contents), ''), 'Barang kiriman'), kemasan, ARRAY[kondisi], nullif(trim(p_catatan), ''), auth.uid());
    UPDATE public.shipments SET status = 'AT_ORIGIN_HUB', current_holder_user_id = auth.uid() WHERE id = s.id;
    INSERT INTO public.tracking_logs(shipment_id, status, location, user_id, note)
    VALUES (s.id, 'AT_ORIGIN_HUB', (SELECT name FROM public.branches_partners WHERE id = b), auth.uid(), 'Diterima di gudang (satu alur pindai)');
    s.status := 'AT_ORIGIN_HUB';
  END IF;
  IF s.status = 'AT_ORIGIN_HUB' THEN
    UPDATE public.shipments SET status = 'SORTED_INVOICED' WHERE id = s.id;
    INSERT INTO public.tracking_logs(shipment_id, status, location, user_id)
    VALUES (s.id, 'SORTED_INVOICED', (SELECT name FROM public.branches_partners WHERE id = b), auth.uid());
  END IF;
  UPDATE public.shipments SET origin_warehouse_id = gid, origin_qc_status = p_qc, origin_qc_note = nullif(trim(p_catatan), ''), origin_qc_at = now(), origin_qc_by = auth.uid(), updated_at = now() WHERE id = s.id;
  SELECT coalesce(sum(weight_kg), 0) INTO kg FROM public.shipment_items WHERE shipment_id = s.id;
  PERFORM public.log_audit('gudang_asal_proses', 'shipments', s.id, NULL, jsonb_build_object('qc', p_qc, 'gudang', gid, 'kg', kg));
  RETURN jsonb_build_object('ok', true, 'resiNo', s.resi_no, 'kg', kg, 'gudang', (SELECT name FROM public.warehouses WHERE id = gid));
END $$;

REVOKE ALL ON FUNCTION public._perlu_proses_asal(public.shipments) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.gudang_asal_antrean() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.gudang_asal_ambil(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.gudang_asal_proses(uuid, jsonb, uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public._perlu_proses_asal(public.shipments) TO authenticated;
GRANT EXECUTE ON FUNCTION public.gudang_asal_antrean() TO authenticated;
GRANT EXECUTE ON FUNCTION public.gudang_asal_ambil(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.gudang_asal_proses(uuid, jsonb, uuid, text, text) TO authenticated;

-- Beranda Kepala Gudang: resi baru (CREATED diantar, PICKED_UP) ikut terhitung sebagai "Menunggu diproses".
SELECT pg_temp.ganti('hub_dashboard',
  'WHEN s.origin_id = b AND s.status = ''AT_ORIGIN_HUB'' THEN ''Menunggu ditimbang''',
  'WHEN s.origin_id = b AND s.origin_qc_status IS NULL AND (s.status IN (''AT_ORIGIN_HUB'',''PICKED_UP'') OR (s.status = ''CREATED'' AND s.pickup_type = ''DROPOFF'')) THEN ''Menunggu ditimbang''');
SELECT pg_temp.ganti('hub_dashboard',
  'NOT IN (''DELIVERED'',''CANCELLED'',''CREATED'',''PICKED_UP'',''IN_TRANSIT_SEA'',''EXCEPTION'')',
  'NOT IN (''DELIVERED'',''CANCELLED'',''IN_TRANSIT_SEA'',''EXCEPTION'')');

-- Pencarian/pindai: kabarkan bila resi perlu diproses Kepala Gudang.
SELECT pg_temp.ganti('staff_find_shipment',
  'RETURN jsonb_build_object(''id'', sid, ''resiNo'', rn, ''status'', st, ''item'', item);',
  'RETURN jsonb_build_object(''id'', sid, ''resiNo'', rn, ''status'', st, ''item'', item, ''perluProses'', coalesce((SELECT public._perlu_proses_asal(x) FROM public.shipments x WHERE x.id = sid), false));');
