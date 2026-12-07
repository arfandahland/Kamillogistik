-- 102: Perombakan Admin Depo. Admin depo hanya memvalidasi barang secara fisik di depo, kontainer, dan pelabuhan.
--  * Hak membuat resi, mengubah atau membatalkan resi, dan menyusun manifest DICABUT dari Admin depo (tetap milik Kasir).
--  * Kondisi A (masuk dari cabang pengirim): daftar barang akan tiba + rincian manifest, nomor kontainer, kode segel.
--  * Kondisi B (muat kontainer): daftar barang yang sudah dinyatakan siap kirim oleh gudang pengirim.
--  * Kondisi C (masuk langsung ke depo): Admin depo mencatat data awal, diteruskan ke Kasir untuk dibuatkan resi resmi.
--  * Rekonsiliasi fisik manifest: barang kurang (dengan catatan) dan barang fisik yang belum terdata (ditambahkan ke manifest tanpa resi baru).
--  * Semua tercatat dengan pelapor, waktu, dan audit log.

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

CREATE OR REPLACE FUNCTION pg_temp.cabut_depo(p_name text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE n int; d text; o oid; d2 text;
BEGIN
  SELECT count(*), min(p.oid) INTO n, o FROM pg_proc p WHERE p.proname = p_name AND p.pronamespace = 'public'::regnamespace;
  IF n <> 1 THEN RAISE EXCEPTION 'Fungsi % ditemukan % kali (harus 1).', p_name, n; END IF;
  d := pg_get_functiondef(o);
  IF position('''DEPO''' IN d) = 0 THEN RETURN; END IF;
  d2 := replace(d, '''MITRA_POS'',''DEPO''', '''MITRA_POS''');
  d2 := replace(d2, ',''DEPO'',', ',');
  d2 := replace(d2, ',''DEPO''', '');
  IF position('''DEPO''' IN d2) > 0 THEN RAISE EXCEPTION 'Masih ada DEPO di %', p_name; END IF;
  EXECUTE d2;
END $$;

SELECT pg_temp.cabut_depo(f) FROM unnest(ARRAY[
  'create_shipment','create_shipment_full','create_shipment_from_pickup',
  'manifest_create','manifest_update','manifest_add','manifest_remove','manifest_seal','manifest_unseal','manifest_cancel','manifest_candidates',
  'manifest_destinations','manifest_voyage_set','manifest_moda_set','manifest_cost_add','manifest_cost_delete','manifest_costs_get',
  'shipment_cancel','shipment_revise','shipment_revisions_list',
  'staff_dest_hubs','staff_list_customers','route_modes',
  'staff_pickups','staff_pickup_set','staff_pickup_get'
]) AS f;

-- Rekonsiliasi fisik manifest
CREATE TABLE IF NOT EXISTS public.manifest_recon (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  manifest_id uuid NOT NULL REFERENCES public.manifests(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('KURANG','LEBIH')),
  shipment_id uuid REFERENCES public.shipments(id),
  description text NOT NULL CHECK (length(description) BETWEEN 3 AND 300),
  qty integer NOT NULL DEFAULT 1 CHECK (qty BETWEEN 1 AND 100000),
  weight_kg numeric(10,1) CHECK (weight_kg IS NULL OR weight_kg >= 0),
  note text CHECK (note IS NULL OR length(note) <= 500),
  status text NOT NULL DEFAULT 'TERBUKA' CHECK (status IN ('TERBUKA','SELESAI')),
  reported_by uuid REFERENCES public.users(id),
  reported_at timestamptz NOT NULL DEFAULT now(),
  resolved_by uuid REFERENCES public.users(id),
  resolved_at timestamptz,
  resolution_note text CHECK (resolution_note IS NULL OR length(resolution_note) <= 500),
  linked_shipment_id uuid REFERENCES public.shipments(id)
);
CREATE INDEX IF NOT EXISTS manifest_recon_manifest ON public.manifest_recon(manifest_id, reported_at);
CREATE INDEX IF NOT EXISTS manifest_recon_shipment ON public.manifest_recon(shipment_id);
CREATE INDEX IF NOT EXISTS manifest_recon_linked ON public.manifest_recon(linked_shipment_id);
CREATE INDEX IF NOT EXISTS manifest_recon_reported_by ON public.manifest_recon(reported_by);
CREATE INDEX IF NOT EXISTS manifest_recon_resolved_by ON public.manifest_recon(resolved_by);
ALTER TABLE public.manifest_recon ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.manifest_recon FROM PUBLIC, anon, authenticated;

-- Barang masuk langsung ke depo (tanpa gudang pengirim)
CREATE TABLE IF NOT EXISTS public.depo_intakes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  branch_id uuid NOT NULL REFERENCES public.branches_partners(id),
  sender_name text NOT NULL CHECK (length(sender_name) BETWEEN 2 AND 120),
  sender_phone text CHECK (sender_phone IS NULL OR length(sender_phone) <= 30),
  receiver_name text CHECK (receiver_name IS NULL OR length(receiver_name) <= 120),
  receiver_phone text CHECK (receiver_phone IS NULL OR length(receiver_phone) <= 30),
  destination text CHECK (destination IS NULL OR length(destination) <= 160),
  item_desc text NOT NULL CHECK (length(item_desc) BETWEEN 3 AND 300),
  qty integer NOT NULL DEFAULT 1 CHECK (qty BETWEEN 1 AND 100000),
  weight_kg numeric(10,1) CHECK (weight_kg IS NULL OR weight_kg > 0),
  container_no text CHECK (container_no IS NULL OR length(container_no) <= 40),
  note text CHECK (note IS NULL OR length(note) <= 500),
  status text NOT NULL DEFAULT 'BARU' CHECK (status IN ('BARU','DIAMBIL','RESI_DIBUAT','BATAL')),
  shipment_id uuid REFERENCES public.shipments(id),
  created_by uuid REFERENCES public.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  handled_by uuid REFERENCES public.users(id),
  handled_at timestamptz,
  handle_note text CHECK (handle_note IS NULL OR length(handle_note) <= 300)
);
CREATE INDEX IF NOT EXISTS depo_intakes_branch ON public.depo_intakes(branch_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS depo_intakes_shipment ON public.depo_intakes(shipment_id);
CREATE INDEX IF NOT EXISTS depo_intakes_created_by ON public.depo_intakes(created_by);
CREATE INDEX IF NOT EXISTS depo_intakes_handled_by ON public.depo_intakes(handled_by);
ALTER TABLE public.depo_intakes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.depo_intakes FROM PUBLIC, anon, authenticated;
CREATE SEQUENCE IF NOT EXISTS public.depo_intake_seq;

-- Kondisi C: Admin depo mencatat barang masuk langsung
CREATE OR REPLACE FUNCTION public.depo_intake_create(p_sender text, p_sender_phone text, p_receiver text, p_receiver_phone text, p_destination text,
  p_item text, p_qty integer, p_weight numeric, p_container text, p_note text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE b uuid := public.my_branch(); iid uuid; c text;
BEGIN
  PERFORM public.require_role(ARRAY['DEPO']);
  IF b IS NULL THEN RAISE EXCEPTION 'Akun Anda belum terhubung ke depo.'; END IF;
  IF coalesce(length(trim(p_sender)), 0) < 2 THEN RAISE EXCEPTION 'Isi nama pengirim.'; END IF;
  IF coalesce(length(trim(p_item)), 0) < 3 THEN RAISE EXCEPTION 'Isi keterangan barang (minimal 3 huruf).'; END IF;
  c := 'DI-' || to_char((now() AT TIME ZONE 'Asia/Makassar')::date, 'YYMMDD') || '-' || lpad(nextval('public.depo_intake_seq')::text, 4, '0');
  INSERT INTO public.depo_intakes(code, branch_id, sender_name, sender_phone, receiver_name, receiver_phone, destination, item_desc, qty, weight_kg, container_no, note, created_by)
  VALUES (c, b, trim(p_sender), nullif(trim(coalesce(p_sender_phone, '')), ''), nullif(trim(coalesce(p_receiver, '')), ''), nullif(trim(coalesce(p_receiver_phone, '')), ''),
          nullif(trim(coalesce(p_destination, '')), ''), trim(p_item), greatest(coalesce(p_qty, 1), 1), p_weight, nullif(trim(coalesce(p_container, '')), ''), nullif(trim(coalesce(p_note, '')), ''), auth.uid())
  RETURNING id INTO iid;
  PERFORM public.log_audit('depo_intake_create', 'depo_intakes', iid, NULL, jsonb_build_object('kode', c));
  RETURN jsonb_build_object('ok', true, 'id', iid, 'code', c);
END $$;

CREATE OR REPLACE FUNCTION public.depo_intake_list(p_status text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE r text; b uuid := public.my_branch();
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','OWNER','DEPO','MITRA_POS']);
  RETURN jsonb_build_object(
    'counts', (SELECT coalesce(jsonb_object_agg(status, n), '{}'::jsonb) FROM (SELECT status, count(*) n FROM public.depo_intakes WHERE r IN ('SUPER_ADMIN','OWNER') OR branch_id = b GROUP BY status) c),
    'items', coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x."createdAt" DESC) FROM (
      SELECT i.id, i.code, i.sender_name AS pengirim, i.sender_phone AS "hpPengirim", i.receiver_name AS penerima, i.receiver_phone AS "hpPenerima", i.destination AS tujuan,
             i.item_desc AS barang, i.qty, i.weight_kg AS "beratKg", i.container_no AS kontainer, i.note AS catatan, i.status, i.shipment_id AS "shipmentId",
             (SELECT s.resi_no FROM public.shipments s WHERE s.id = i.shipment_id) AS "resiNo", i.created_at AS "createdAt",
             (SELECT u.full_name FROM public.users u WHERE u.id = i.created_by) AS "dicatatOleh", i.handled_at AS "diprosesAt", i.handle_note AS "catatanKasir"
      FROM public.depo_intakes i WHERE (r IN ('SUPER_ADMIN','OWNER') OR i.branch_id = b) AND (p_status IS NULL OR i.status = p_status)
      ORDER BY i.created_at DESC LIMIT 200) x), '[]'::jsonb));
END $$;

-- Kasir: ambil alih, hubungkan dengan resi yang sudah dibuat, atau batalkan. Admin depo hanya dapat membatalkan catatannya yang belum diambil Kasir.
CREATE OR REPLACE FUNCTION public.depo_intake_set(p_id uuid, p_action text, p_shipment uuid DEFAULT NULL, p_note text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE r text; b uuid := public.my_branch(); i public.depo_intakes; s public.shipments; n text := nullif(trim(coalesce(p_note, '')), '');
BEGIN
  r := public.require_role(ARRAY['MITRA_POS','DEPO','SUPER_ADMIN']);
  IF p_action NOT IN ('AMBIL','RESI','BATAL') THEN RAISE EXCEPTION 'Aksi tidak dikenal.'; END IF;
  IF length(coalesce(p_note, '')) > 300 THEN RAISE EXCEPTION 'Catatan terlalu panjang.'; END IF;
  SELECT * INTO i FROM public.depo_intakes WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR (r <> 'SUPER_ADMIN' AND i.branch_id IS DISTINCT FROM b) THEN RAISE EXCEPTION 'Catatan barang tidak ditemukan.'; END IF;
  IF i.status IN ('RESI_DIBUAT','BATAL') THEN RAISE EXCEPTION 'Catatan ini sudah selesai.'; END IF;
  IF p_action = 'BATAL' THEN
    IF r = 'DEPO' AND i.status <> 'BARU' THEN RAISE EXCEPTION 'Sudah diambil Kasir; hanya Kasir yang dapat membatalkan.'; END IF;
    IF coalesce(length(n), 0) < 3 THEN RAISE EXCEPTION 'Tulis alasan pembatalan.'; END IF;
    UPDATE public.depo_intakes SET status = 'BATAL', handled_by = auth.uid(), handled_at = now(), handle_note = n WHERE id = p_id;
  ELSIF p_action = 'AMBIL' THEN
    IF r NOT IN ('MITRA_POS','SUPER_ADMIN') THEN RAISE EXCEPTION 'Hanya Kasir yang mengambil catatan ini.'; END IF;
    UPDATE public.depo_intakes SET status = 'DIAMBIL', handled_by = auth.uid(), handled_at = now(), handle_note = coalesce(n, handle_note) WHERE id = p_id;
  ELSE
    IF r NOT IN ('MITRA_POS','SUPER_ADMIN') THEN RAISE EXCEPTION 'Hanya Kasir yang membuat resi.'; END IF;
    SELECT * INTO s FROM public.shipments WHERE id = p_shipment;
    IF NOT FOUND THEN RAISE EXCEPTION 'Resi tidak ditemukan.'; END IF;
    IF r <> 'SUPER_ADMIN' AND s.origin_id IS DISTINCT FROM b THEN RAISE EXCEPTION 'Resi ini bukan dari cabang Anda.'; END IF;
    UPDATE public.depo_intakes SET status = 'RESI_DIBUAT', shipment_id = p_shipment, handled_by = auth.uid(), handled_at = now(), handle_note = coalesce(n, handle_note) WHERE id = p_id;
  END IF;
  PERFORM public.log_audit('depo_intake_' || lower(p_action), 'depo_intakes', p_id, jsonb_build_object('status', i.status), jsonb_build_object('catatan', n, 'resi', p_shipment));
  RETURN jsonb_build_object('ok', true);
END $$;

-- Kondisi A: barang akan tiba (manifest menuju depo/cabang ini) dengan kontainer dan segel
CREATE OR REPLACE FUNCTION public.depo_inbound() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE r text; b uuid := public.my_branch();
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','OWNER','DEPO']);
  RETURN coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x."eta" NULLS LAST, x.code) FROM (
    SELECT m.id, m.code, m.status, m.mode, m.container_no AS kontainer, m.seal_no AS segel, m.voyage_no AS voyage, m.carrier_name AS pengangkut, m.eta, m.departed_at AS "berangkatAt", m.arrived_at AS "tibaAt",
           o.city AS asal, d.city AS tujuan,
           (m.status = 'ARRIVED') AS "siapBongkar",
           (SELECT count(*) FROM public.shipments s WHERE s.manifest_id = m.id) AS resi,
           (SELECT count(*) FROM public.manifest_items mi WHERE mi.manifest_id = m.id) AS koli,
           (SELECT count(*) FROM public.manifest_recon c WHERE c.manifest_id = m.id AND c.status = 'TERBUKA') AS "selisihTerbuka"
    FROM public.manifests m JOIN public.branches_partners o ON o.id = m.origin_id JOIN public.branches_partners d ON d.id = m.dest_id
    WHERE m.status IN ('SEALED','IN_TRANSIT','ARRIVED') AND (r IN ('SUPER_ADMIN','OWNER') OR m.dest_id = b)) x), '[]'::jsonb);
END $$;

-- Kondisi B: barang yang sudah dinyatakan siap kirim oleh gudang pengirim dan menunggu dimuat ke kontainer
CREATE OR REPLACE FUNCTION public.depo_outbound() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE r text; b uuid := public.my_branch();
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','OWNER','DEPO']);
  RETURN jsonb_build_object(
    'siapMuat', coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.tujuan, x."resiNo") FROM (
      SELECT s.id, s.resi_no AS "resiNo", s.sender_name AS pengirim, s.receiver_name AS penerima, d.city AS tujuan, s.mode,
             (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id) AS koli,
             (SELECT coalesce(sum(i.weight_kg), 0) FROM public.shipment_items i WHERE i.shipment_id = s.id) AS kg,
             s.manifest_id AS "manifestId", (SELECT m.code FROM public.manifests m WHERE m.id = s.manifest_id) AS manifest,
             (SELECT max(t.server_ts) FROM public.tracking_logs t WHERE t.shipment_id = s.id AND t.status = 'SORTED_INVOICED') AS "siapAt",
             (SELECT u.full_name FROM public.tracking_logs t JOIN public.users u ON u.id = t.user_id WHERE t.shipment_id = s.id AND t.status = 'SORTED_INVOICED' ORDER BY t.server_ts DESC LIMIT 1) AS "dinyatakanOleh"
      FROM public.shipments s JOIN public.branches_partners d ON d.id = s.dest_id
      WHERE s.status = 'SORTED_INVOICED' AND (r IN ('SUPER_ADMIN','OWNER') OR s.origin_id = b) ORDER BY d.city LIMIT 400) x), '[]'::jsonb),
    'manifest', coalesce((SELECT jsonb_agg(to_jsonb(y) ORDER BY y."createdAt" DESC) FROM (
      SELECT m.id, m.code, m.status, m.mode, m.container_no AS kontainer, m.seal_no AS segel, d.city AS tujuan, m.created_at AS "createdAt",
             (SELECT count(*) FROM public.shipments s WHERE s.manifest_id = m.id) AS resi,
             (SELECT count(*) FROM public.manifest_recon c WHERE c.manifest_id = m.id AND c.status = 'TERBUKA') AS "selisihTerbuka"
      FROM public.manifests m JOIN public.branches_partners d ON d.id = m.dest_id
      WHERE m.status IN ('OPEN','SEALED') AND (r IN ('SUPER_ADMIN','OWNER') OR m.origin_id = b) LIMIT 100) y), '[]'::jsonb));
END $$;

-- Rekonsiliasi: catat barang kurang atau barang fisik yang belum terdata di sebuah manifest
CREATE OR REPLACE FUNCTION public.manifest_recon_add(p_manifest uuid, p_kind text, p_shipment uuid DEFAULT NULL, p_desc text DEFAULT NULL, p_qty integer DEFAULT 1, p_weight numeric DEFAULT NULL, p_note text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE r text; m public.manifests; s public.shipments; d text := nullif(trim(coalesce(p_desc, '')), ''); n text := nullif(trim(coalesce(p_note, '')), ''); rid uuid;
BEGIN
  r := public.require_role(ARRAY['DEPO','MITRA_POS','SUPER_ADMIN']);
  IF p_kind NOT IN ('KURANG','LEBIH') THEN RAISE EXCEPTION 'Jenis selisih tidak dikenal.'; END IF;
  IF NOT public.manifest_visible(p_manifest) AND r <> 'SUPER_ADMIN' THEN RAISE EXCEPTION 'Manifest tidak ditemukan atau bukan tugas Anda.'; END IF;
  SELECT * INTO m FROM public.manifests WHERE id = p_manifest FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Manifest tidak ditemukan.'; END IF;
  IF m.status = 'UNLOADED' THEN RAISE EXCEPTION 'Manifest ini sudah selesai dibongkar.'; END IF;
  IF p_kind = 'KURANG' THEN
    IF p_shipment IS NULL THEN RAISE EXCEPTION 'Pilih resi yang barangnya kurang.'; END IF;
    SELECT * INTO s FROM public.shipments WHERE id = p_shipment AND manifest_id = p_manifest;
    IF NOT FOUND THEN RAISE EXCEPTION 'Resi ini tidak ada di manifest.'; END IF;
    IF coalesce(length(n), 0) < 5 THEN RAISE EXCEPTION 'Tulis catatan detail barang yang kurang atau tidak sesuai (minimal 5 huruf).'; END IF;
    d := coalesce(d, 'Barang kurang pada resi ' || s.resi_no);
  ELSE
    IF d IS NULL OR length(d) < 3 THEN RAISE EXCEPTION 'Isi keterangan barang yang ada di kontainer tetapi belum terdata.'; END IF;
    IF p_shipment IS NOT NULL THEN
      PERFORM 1 FROM public.shipments WHERE id = p_shipment;
      IF NOT FOUND THEN RAISE EXCEPTION 'Resi tidak ditemukan.'; END IF;
    END IF;
  END IF;
  IF p_weight IS NOT NULL AND (p_weight < 0 OR p_weight > 100000) THEN RAISE EXCEPTION 'Berat tidak masuk akal.'; END IF;
  INSERT INTO public.manifest_recon(manifest_id, kind, shipment_id, description, qty, weight_kg, note, reported_by)
  VALUES (p_manifest, p_kind, p_shipment, d, greatest(coalesce(p_qty, 1), 1), p_weight, n, auth.uid()) RETURNING id INTO rid;
  PERFORM public.log_audit('manifest_recon_add', 'manifests', p_manifest, NULL, jsonb_build_object('jenis', p_kind, 'resi', p_shipment, 'barang', d, 'qty', p_qty));
  RETURN jsonb_build_object('ok', true, 'id', rid);
END $$;

-- Menutup selisih: Kasir, Kepala gudang, atau Super Admin. LEBIH boleh dihubungkan ke resi yang dibuat Kasir setelahnya.
CREATE OR REPLACE FUNCTION public.manifest_recon_resolve(p_id uuid, p_note text, p_shipment uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE c public.manifest_recon; n text := nullif(trim(coalesce(p_note, '')), '');
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS','HUB_MANAGER','SUPER_ADMIN']);
  IF coalesce(length(n), 0) < 3 THEN RAISE EXCEPTION 'Tulis keterangan penyelesaian.'; END IF;
  SELECT * INTO c FROM public.manifest_recon WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Data selisih tidak ditemukan.'; END IF;
  IF NOT public.manifest_visible(c.manifest_id) THEN RAISE EXCEPTION 'Manifest ini bukan tugas Anda.'; END IF;
  IF c.status = 'SELESAI' THEN RAISE EXCEPTION 'Selisih ini sudah ditutup.'; END IF;
  UPDATE public.manifest_recon SET status = 'SELESAI', resolved_by = auth.uid(), resolved_at = now(), resolution_note = n, linked_shipment_id = p_shipment WHERE id = p_id;
  PERFORM public.log_audit('manifest_recon_resolve', 'manifests', c.manifest_id, jsonb_build_object('selisih', p_id), jsonb_build_object('catatan', n, 'resi', p_shipment));
  RETURN jsonb_build_object('ok', true);
END $$;

-- Rekonsiliasi ikut tampil di rincian manifest
SELECT pg_temp.ganti('manifest_get',
  $q$'cases', coalesce((SELECT jsonb_agg(jsonb_build_object('id', c.id,$q$,
  $q$'recon', coalesce((SELECT jsonb_agg(jsonb_build_object('id', rc.id, 'kind', rc.kind, 'resiNo', (SELECT s2.resi_no FROM public.shipments s2 WHERE s2.id = rc.shipment_id), 'description', rc.description, 'qty', rc.qty, 'kg', rc.weight_kg, 'note', rc.note, 'status', rc.status, 'oleh', (SELECT u.full_name FROM public.users u WHERE u.id = rc.reported_by), 'at', rc.reported_at, 'resolution', rc.resolution_note, 'linkedResi', (SELECT s3.resi_no FROM public.shipments s3 WHERE s3.id = rc.linked_shipment_id)) ORDER BY rc.reported_at) FROM public.manifest_recon rc WHERE rc.manifest_id = m.id), '[]'::jsonb),
    'cases', coalesce((SELECT jsonb_agg(jsonb_build_object('id', c.id,$q$);

-- Beranda Admin depo menampilkan barang akan tiba, catatan masuk langsung, dan selisih terbuka
SELECT pg_temp.ganti('depo_dashboard',
  $q$'cabang', bname,$q$,
  $q$'cabang', bname,
    'akanTiba', (SELECT count(*) FROM public.manifests WHERE dest_id = b AND status IN ('SEALED','IN_TRANSIT','ARRIVED')),
    'siapBongkar', (SELECT count(*) FROM public.manifests WHERE dest_id = b AND status = 'ARRIVED'),
    'intakeBaru', (SELECT count(*) FROM public.depo_intakes WHERE branch_id = b AND status IN ('BARU','DIAMBIL')),
    'selisihTerbuka', (SELECT count(*) FROM public.manifest_recon c JOIN public.manifests m ON m.id = c.manifest_id WHERE c.status = 'TERBUKA' AND (m.origin_id = b OR m.dest_id = b)),$q$);

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['depo_intake_create(text,text,text,text,text,text,integer,numeric,text,text)', 'depo_intake_list(text)', 'depo_intake_set(uuid,text,uuid,text)', 'depo_inbound()', 'depo_outbound()',
    'manifest_recon_add(uuid,text,uuid,text,integer,numeric,text)', 'manifest_recon_resolve(uuid,text,uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
