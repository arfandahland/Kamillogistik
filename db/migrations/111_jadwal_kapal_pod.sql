-- 111: (A) Jadwal kapal: Kasir menyusun jadwal (kapal, voyage, ETD, ETA) dan mengikat manifest ke jadwal; pelanggan melihatnya saat cek resi.
--      (B) POD (proof of delivery): pilihan packing kayu dan asuransi wajib dicatat Kasir saat membuat resi, ketentuan berversi,
--          dokumen POD cetak untuk tanda tangan, dan kondisi barang saat diterima.
--      (C) Perbaikan: kolom "Biaya lain-lain" pada form Kasir selama ini dibuang oleh _clean_extra; kini tersimpan.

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

-- ================= A. JADWAL KAPAL =================
CREATE TABLE IF NOT EXISTS public.sailing_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vessel_name text NOT NULL CHECK (length(vessel_name) BETWEEN 2 AND 60),
  voyage_no text CHECK (voyage_no IS NULL OR length(voyage_no) <= 40),
  origin_id uuid NOT NULL REFERENCES public.branches_partners(id),
  dest_id uuid NOT NULL REFERENCES public.branches_partners(id),
  port_load text CHECK (port_load IS NULL OR length(port_load) <= 80),
  port_unload text CHECK (port_unload IS NULL OR length(port_unload) <= 80),
  etd timestamptz NOT NULL,
  eta timestamptz,
  closing_at timestamptz,
  status text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','CLOSED','DEPARTED','ARRIVED','CANCELLED')),
  note text CHECK (note IS NULL OR length(note) <= 300),
  created_by uuid REFERENCES public.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (origin_id <> dest_id),
  CHECK (eta IS NULL OR eta > etd),
  CHECK (closing_at IS NULL OR closing_at <= etd)
);
CREATE UNIQUE INDEX IF NOT EXISTS sailing_schedules_unik_idx ON public.sailing_schedules(lower(vessel_name), lower(coalesce(voyage_no, '')), origin_id, dest_id, etd);
CREATE INDEX IF NOT EXISTS sailing_schedules_etd_idx ON public.sailing_schedules(etd DESC);
CREATE INDEX IF NOT EXISTS sailing_schedules_origin_idx ON public.sailing_schedules(origin_id);
CREATE INDEX IF NOT EXISTS sailing_schedules_dest_idx ON public.sailing_schedules(dest_id);
CREATE INDEX IF NOT EXISTS sailing_schedules_created_by_idx ON public.sailing_schedules(created_by);
ALTER TABLE public.sailing_schedules ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.sailing_schedules FROM PUBLIC, anon, authenticated;

ALTER TABLE public.manifests ADD COLUMN IF NOT EXISTS schedule_id uuid REFERENCES public.sailing_schedules(id);
CREATE INDEX IF NOT EXISTS manifests_schedule_idx ON public.manifests(schedule_id) WHERE schedule_id IS NOT NULL;

-- Daftar jadwal untuk petugas. Kasir hanya melihat jadwal cabangnya; Kepala Cabang cabangnya (asal atau tujuan).
CREATE OR REPLACE FUNCTION public.jadwal_kapal_list(p_scope text DEFAULT 'AKTIF') RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; b uuid := public.my_branch();
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','OWNER','MITRA_POS','HUB_MANAGER','WAREHOUSE','DEPO','FINANCE','KEPALA_CABANG','MV','MV_MASTER']);
  RETURN coalesce((SELECT jsonb_agg(x ORDER BY etd) FROM (
    SELECT s.etd, jsonb_build_object('id', s.id, 'kapal', s.vessel_name, 'voyage', s.voyage_no,
      'asalId', s.origin_id, 'asal', o.name, 'asalKode', o.code, 'tujuanId', s.dest_id, 'tujuan', d.name, 'tujuanKode', d.code,
      'muat', s.port_load, 'bongkar', s.port_unload, 'etd', s.etd, 'eta', s.eta, 'tutup', s.closing_at, 'status', s.status, 'catatan', s.note,
      'manifest', (SELECT count(*) FROM public.manifests m WHERE m.schedule_id = s.id),
      'resi', (SELECT count(*) FROM public.shipments sh JOIN public.manifests m ON m.id = sh.manifest_id WHERE m.schedule_id = s.id)) AS x
    FROM public.sailing_schedules s JOIN public.branches_partners o ON o.id = s.origin_id JOIN public.branches_partners d ON d.id = s.dest_id
    WHERE (CASE WHEN coalesce(p_scope, 'AKTIF') = 'SEMUA' THEN s.etd >= now() - interval '120 days'
                ELSE s.status IN ('OPEN','CLOSED','DEPARTED') AND coalesce(s.eta, s.etd) >= now() - interval '7 days' END)
      AND (r NOT IN ('MITRA_POS','KEPALA_CABANG') OR (r = 'MITRA_POS' AND s.origin_id = b) OR (r = 'KEPALA_CABANG' AND (s.origin_id = b OR s.dest_id = b)))
    ORDER BY s.etd LIMIT 200) t), '[]'::jsonb);
END $$;

-- Membuat atau mengubah jadwal (Kasir cabang asal; Super Admin menyebut kode cabang asal).
CREATE OR REPLACE FUNCTION public.jadwal_kapal_save(p_vessel text, p_voyage text, p_dest text, p_etd timestamptz, p_eta timestamptz DEFAULT NULL, p_closing timestamptz DEFAULT NULL,
  p_port_load text DEFAULT NULL, p_port_unload text DEFAULT NULL, p_note text DEFAULT NULL, p_id uuid DEFAULT NULL, p_origin text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; ob uuid; did uuid; s public.sailing_schedules; sid uuid; v text := btrim(coalesce(p_vessel, '')); vy text := nullif(btrim(coalesce(p_voyage, '')), '');
  pl text := nullif(btrim(coalesce(p_port_load, '')), ''); pu text := nullif(btrim(coalesce(p_port_unload, '')), ''); nt text := nullif(btrim(coalesce(p_note, '')), '');
BEGIN
  r := public.require_role(ARRAY['MITRA_POS','SUPER_ADMIN']);
  IF r = 'MITRA_POS' THEN ob := public.my_branch();
  ELSE SELECT id INTO ob FROM public.branches_partners WHERE code = upper(btrim(coalesce(p_origin, ''))) AND status = 'ACTIVE'; END IF;
  IF ob IS NULL THEN RAISE EXCEPTION 'Cabang asal tidak ditemukan. Akun Anda belum terhubung ke cabang.'; END IF;
  IF length(v) < 2 OR length(v) > 60 THEN RAISE EXCEPTION 'Nama kapal 2 sampai 60 huruf.'; END IF;
  IF length(coalesce(vy, '')) > 40 OR length(coalesce(pl, '')) > 80 OR length(coalesce(pu, '')) > 80 OR length(coalesce(nt, '')) > 300 THEN RAISE EXCEPTION 'Isian terlalu panjang.'; END IF;
  SELECT id INTO did FROM public.branches_partners WHERE code = upper(btrim(coalesce(p_dest, ''))) AND status = 'ACTIVE';
  IF did IS NULL THEN RAISE EXCEPTION 'Kota tujuan tidak ditemukan.'; END IF;
  IF did = ob THEN RAISE EXCEPTION 'Kota tujuan tidak boleh sama dengan kota asal.'; END IF;
  IF p_etd IS NULL THEN RAISE EXCEPTION 'Isi perkiraan tanggal berangkat (ETD).'; END IF;
  IF p_eta IS NOT NULL AND p_eta <= p_etd THEN RAISE EXCEPTION 'Perkiraan tiba (ETA) harus setelah berangkat (ETD).'; END IF;
  IF p_closing IS NOT NULL AND p_closing > p_etd THEN RAISE EXCEPTION 'Batas terima barang harus sebelum atau tepat saat berangkat.'; END IF;
  IF p_id IS NULL THEN
    IF p_etd < now() - interval '1 day' THEN RAISE EXCEPTION 'Tanggal berangkat sudah lewat. Isi jadwal yang akan datang.'; END IF;
    BEGIN
      INSERT INTO public.sailing_schedules(vessel_name, voyage_no, origin_id, dest_id, port_load, port_unload, etd, eta, closing_at, note, created_by)
      VALUES (v, vy, ob, did, pl, pu, p_etd, p_eta, p_closing, nt, auth.uid()) RETURNING id INTO sid;
    EXCEPTION WHEN unique_violation THEN RAISE EXCEPTION 'Jadwal kapal yang sama (kapal, voyage, rute, dan tanggal berangkat) sudah ada.'; END;
    PERFORM public.log_audit('jadwal_kapal_baru', 'sailing_schedules', sid, NULL, jsonb_build_object('kapal', v, 'voyage', vy, 'etd', p_etd));
    RETURN jsonb_build_object('id', sid);
  END IF;
  SELECT * INTO s FROM public.sailing_schedules WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Jadwal tidak ditemukan.'; END IF;
  IF r = 'MITRA_POS' AND s.origin_id IS DISTINCT FROM ob THEN RAISE EXCEPTION 'Jadwal ini bukan milik cabang Anda.'; END IF;
  IF s.status IN ('ARRIVED','CANCELLED') THEN RAISE EXCEPTION 'Jadwal yang sudah tiba atau dibatalkan tidak bisa diubah.'; END IF;
  IF s.status = 'DEPARTED' THEN
    -- Sudah berangkat: hanya perkiraan tiba dan catatan yang boleh direvisi.
    UPDATE public.sailing_schedules SET eta = p_eta, note = nt, updated_at = now() WHERE id = p_id;
  ELSE
    BEGIN
      UPDATE public.sailing_schedules SET vessel_name = v, voyage_no = vy, dest_id = did, port_load = pl, port_unload = pu, etd = p_etd, eta = p_eta, closing_at = p_closing, note = nt, updated_at = now() WHERE id = p_id;
    EXCEPTION WHEN unique_violation THEN RAISE EXCEPTION 'Jadwal kapal yang sama (kapal, voyage, rute, dan tanggal berangkat) sudah ada.'; END;
  END IF;
  SELECT * INTO s FROM public.sailing_schedules WHERE id = p_id;
  -- Manifest yang terikat ikut diperbarui, supaya info di cek resi pelanggan selalu sama dengan jadwal.
  UPDATE public.manifests m SET carrier_name = s.vessel_name, voyage_no = s.voyage_no, port_load = s.port_load, port_unload = s.port_unload,
    departure_at = CASE WHEN m.status IN ('OPEN','SEALED') THEN s.etd ELSE m.departure_at END, eta = coalesce(s.eta, m.eta), updated_at = now()
    WHERE m.schedule_id = s.id AND m.status <> 'UNLOADED';
  IF s.eta IS NOT NULL THEN UPDATE public.vessel_voyages vv SET eta = s.eta, updated_at = now() WHERE vv.manifest_id IN (SELECT id FROM public.manifests WHERE schedule_id = s.id); END IF;
  PERFORM public.log_audit('jadwal_kapal_ubah', 'sailing_schedules', p_id, NULL, jsonb_build_object('kapal', s.vessel_name, 'voyage', s.voyage_no, 'etd', s.etd, 'eta', s.eta));
  RETURN jsonb_build_object('id', p_id);
END $$;

-- Mengubah status jadwal: OPEN <-> CLOSED, lalu DEPARTED, ARRIVED; atau CANCELLED.
CREATE OR REPLACE FUNCTION public.jadwal_kapal_status(p_id uuid, p_status text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; s public.sailing_schedules; ok boolean;
BEGIN
  r := public.require_role(ARRAY['MITRA_POS','SUPER_ADMIN']);
  IF p_status NOT IN ('OPEN','CLOSED','DEPARTED','ARRIVED','CANCELLED') THEN RAISE EXCEPTION 'Status jadwal tidak dikenal.'; END IF;
  SELECT * INTO s FROM public.sailing_schedules WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Jadwal tidak ditemukan.'; END IF;
  IF r = 'MITRA_POS' AND s.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Jadwal ini bukan milik cabang Anda.'; END IF;
  ok := (s.status = 'OPEN' AND p_status IN ('CLOSED','DEPARTED','CANCELLED')) OR (s.status = 'CLOSED' AND p_status IN ('OPEN','DEPARTED','CANCELLED'))
     OR (s.status = 'DEPARTED' AND p_status = 'ARRIVED');
  IF NOT ok THEN RAISE EXCEPTION 'Status % tidak bisa diubah menjadi %.', s.status, p_status; END IF;
  IF p_status = 'CANCELLED' THEN
    IF EXISTS (SELECT 1 FROM public.manifests WHERE schedule_id = p_id AND status NOT IN ('OPEN','SEALED')) THEN RAISE EXCEPTION 'Ada manifest yang sudah berangkat di jadwal ini, tidak bisa dibatalkan.'; END IF;
    UPDATE public.manifests SET schedule_id = NULL WHERE schedule_id = p_id;
  END IF;
  UPDATE public.sailing_schedules SET status = p_status, updated_at = now() WHERE id = p_id;
  PERFORM public.log_audit('jadwal_kapal_status', 'sailing_schedules', p_id, jsonb_build_object('status', s.status), jsonb_build_object('status', p_status));
END $$;

-- Kasir mengikat manifest ke jadwal kapal (atau melepasnya dengan p_schedule NULL). Data kapal di manifest disalin dari jadwal.
CREATE OR REPLACE FUNCTION public.manifest_set_jadwal(p_manifest uuid, p_schedule uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; s public.sailing_schedules;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS']);
  SELECT * INTO m FROM public.manifests WHERE id = p_manifest FOR UPDATE;
  IF NOT FOUND OR m.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Manifest tidak ditemukan atau bukan dari cabang Anda.'; END IF;
  IF m.status NOT IN ('OPEN','SEALED') THEN RAISE EXCEPTION 'Manifest sudah berangkat, jadwal kapalnya tidak bisa diubah lagi.'; END IF;
  IF p_schedule IS NULL THEN
    UPDATE public.manifests SET schedule_id = NULL, updated_at = now() WHERE id = p_manifest;
    PERFORM public.log_audit('manifest_lepas_jadwal', 'manifests', p_manifest, jsonb_build_object('jadwal', m.schedule_id), NULL);
    RETURN;
  END IF;
  IF m.mode <> 'LAUT' THEN RAISE EXCEPTION 'Jadwal kapal hanya untuk manifest jalur laut.'; END IF;
  SELECT * INTO s FROM public.sailing_schedules WHERE id = p_schedule;
  IF NOT FOUND THEN RAISE EXCEPTION 'Jadwal tidak ditemukan.'; END IF;
  IF s.status <> 'OPEN' THEN RAISE EXCEPTION 'Jadwal ini sudah ditutup untuk muatan baru (status %).', s.status; END IF;
  IF s.origin_id <> m.origin_id OR s.dest_id <> m.dest_id THEN RAISE EXCEPTION 'Rute jadwal tidak sama dengan rute manifest (asal dan tujuan harus sama).'; END IF;
  UPDATE public.manifests SET schedule_id = s.id, carrier_name = s.vessel_name, voyage_no = s.voyage_no, port_load = s.port_load, port_unload = s.port_unload,
    departure_at = s.etd, eta = s.eta, updated_at = now() WHERE id = p_manifest;
  PERFORM public.log_audit('manifest_ikat_jadwal', 'manifests', p_manifest, NULL, jsonb_build_object('jadwal', s.id, 'kapal', s.vessel_name, 'voyage', s.voyage_no));
END $$;

-- Manifest yang terikat jadwal: data kapal, berangkat, dan tiba mengikuti jadwal (tidak diubah manual dari manifest).
CREATE OR REPLACE FUNCTION public.manifest_update(p_id uuid, p_container text, p_carrier text, p_departure timestamptz, p_eta timestamptz, p_note text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Manifest tidak ditemukan atau bukan dari gudang Anda.'; END IF;
  IF m.status NOT IN ('OPEN','SEALED') THEN RAISE EXCEPTION 'Manifest sudah berangkat, datanya tidak bisa diubah lagi.'; END IF;
  UPDATE public.manifests SET container_no = nullif(trim(p_container), ''),
    carrier_name = CASE WHEN schedule_id IS NOT NULL THEN carrier_name ELSE nullif(trim(p_carrier), '') END,
    departure_at = CASE WHEN schedule_id IS NOT NULL THEN departure_at ELSE p_departure END,
    eta = CASE WHEN schedule_id IS NOT NULL THEN eta ELSE p_eta END, note = nullif(trim(p_note), '') WHERE id = p_id;
  PERFORM public.log_audit('manifest_update', 'manifests', p_id, NULL, jsonb_build_object('carrier', p_carrier, 'container', p_container));
END $$;

-- manifest_get memuat id jadwal yang terikat
SELECT pg_temp.ganti('manifest_get', '''voyage'', m.voyage_no,', '''voyage'', m.voyage_no, ''scheduleId'', m.schedule_id,');

-- Jadwal untuk publik (halaman /jadwal): hanya data umum, tanpa data cabang internal.
CREATE OR REPLACE FUNCTION public.jadwal_kapal_publik() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT coalesce(jsonb_agg(x ORDER BY etd), '[]'::jsonb) FROM (
    SELECT s.etd, jsonb_build_object('kapal', s.vessel_name, 'voyage', s.voyage_no, 'asal', o.city, 'tujuan', d.city, 'muat', s.port_load, 'bongkar', s.port_unload,
      'etd', s.etd, 'eta', s.eta, 'tutup', s.closing_at, 'status', s.status) AS x
    FROM public.sailing_schedules s JOIN public.branches_partners o ON o.id = s.origin_id JOIN public.branches_partners d ON d.id = s.dest_id
    WHERE s.status IN ('OPEN','CLOSED','DEPARTED') AND coalesce(s.eta, s.etd) >= now() - interval '7 days'
    ORDER BY s.etd LIMIT 60) t;
$$;

-- Cek resi publik: info kapal, voyage, berangkat, dan tiba dari manifest yang memuat barang
CREATE OR REPLACE FUNCTION public.public_track_extra(p_resi text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; r jsonb;
BEGIN
  IF p_resi IS NULL OR length(p_resi) > 60 THEN RETURN NULL; END IF;
  SELECT * INTO s FROM public.shipments WHERE resi_no = upper(trim(p_resi));
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT jsonb_build_object(
    'podPhoto', (SELECT p.photo_url FROM public.proof_of_deliveries p WHERE p.shipment_id = s.id),
    'via', (SELECT jsonb_build_object('hub', b.city, 'tujuanAkhir', fb.city) FROM public.branches_partners b, public.branches_partners fb
              WHERE s.final_dest_id IS NOT NULL AND b.id = s.dest_id AND fb.id = s.final_dest_id),
    'jadwal', (SELECT jsonb_build_object('kapal', m.carrier_name, 'voyage', m.voyage_no, 'berangkat', m.departure_at, 'tiba', m.eta,
                  'pelabuhanMuat', m.port_load, 'pelabuhanBongkar', m.port_unload, 'terjadwal', m.schedule_id IS NOT NULL, 'status', sc.status)
               FROM public.manifests m LEFT JOIN public.sailing_schedules sc ON sc.id = m.schedule_id
               WHERE m.id = s.manifest_id AND m.mode = 'LAUT' AND (m.schedule_id IS NOT NULL OR m.carrier_name IS NOT NULL)),
    'vendorEvents', coalesce((SELECT jsonb_agg(jsonb_build_object(
                'label', CASE v.kind WHEN 'FOTO_SERAH' THEN 'Barang diserahkan ke armada pengangkut' WHEN 'FOTO_PERJALANAN' THEN 'Barang dalam perjalanan' ELSE 'Barang tiba di kota tujuan' END,
                'at', v.created_at) ORDER BY v.created_at)
              FROM public.vendor_submissions v WHERE v.shipment_id = s.id AND v.kind <> 'LAPORAN'), '[]'::jsonb))
    INTO r;
  RETURN r;
END $$;

-- ================= C. _clean_extra: simpan biaya lain-lain, pilihan packing/asuransi, dan versi ketentuan =================
SELECT pg_temp.ganti('_clean_extra', 'x jsonb; nm text; q int;', 'x jsonb; nm text; q int; pk text; kv int; bl jsonb := ''[]''::jsonb; setuju boolean; bn text; bj bigint;');
SELECT pg_temp.ganti('_clean_extra', 'IF e ? ''rincian'' THEN',
  'pk := nullif(btrim(coalesce(e->>''packingKayu'', '''')), '''');
  IF pk IS NOT NULL AND pk NOT IN (''YA'',''TOLAK'',''TIDAK_PERLU'') THEN RAISE EXCEPTION ''Pilihan packing kayu tidak dikenal.''; END IF;
  kv := nullif(e->>''ketentuanVer'', '''')::int;
  IF kv IS NOT NULL AND (kv < 1 OR kv > 100) THEN RAISE EXCEPTION ''Versi ketentuan tidak valid.''; END IF;
  setuju := CASE WHEN jsonb_typeof(e->''ketentuanSetuju'') = ''boolean'' THEN (e->>''ketentuanSetuju'')::boolean END;
  IF e ? ''biayaLain'' AND jsonb_typeof(e->''biayaLain'') = ''array'' THEN
    IF jsonb_array_length(e->''biayaLain'') > 8 THEN RAISE EXCEPTION ''Biaya lain-lain paling banyak 8 baris.''; END IF;
    FOR x IN SELECT * FROM jsonb_array_elements(e->''biayaLain'') LOOP
      bn := btrim(coalesce(x->>''ket'', '''')); bj := coalesce(nullif(x->>''jumlah'', '''')::bigint, 0);
      CONTINUE WHEN bn = '''' AND bj = 0;
      IF length(bn) < 1 OR length(bn) > 80 THEN RAISE EXCEPTION ''Keterangan biaya lain-lain 1 sampai 80 huruf.''; END IF;
      IF bj < 1 OR bj > 1000000000 THEN RAISE EXCEPTION ''Jumlah biaya lain-lain harus lebih dari 0 dan tidak lebih dari Rp1.000.000.000.''; END IF;
      bl := bl || jsonb_build_object(''ket'', bn, ''jumlah'', bj);
    END LOOP;
  END IF;
  IF e ? ''rincian'' THEN');
SELECT pg_temp.ganti('_clean_extra', '''asuransi'', CASE WHEN asur THEN true END,',
  '''asuransi'', CASE WHEN e ? ''asuransi'' THEN asur END, ''packingKayu'', pk, ''ketentuanVer'', kv, ''ketentuanSetuju'', setuju, ''biayaLain'', CASE WHEN jsonb_array_length(bl) > 0 THEN bl END,');

-- ================= B. POD: pilihan layanan dan ketentuan =================
-- Validasi pilihan wajib saat Kasir membuat resi: packing kayu dan asuransi harus dipilih eksplisit (ya atau tidak), dan pelanggan sudah diberi tahu ketentuan.
CREATE OR REPLACE FUNCTION public._cek_ketentuan(p jsonb) RETURNS void
LANGUAGE plpgsql IMMUTABLE SET search_path = '' AS $$
DECLARE e jsonb := coalesce(p->'extra', '{}'::jsonb);
BEGIN
  IF coalesce(e->>'packingKayu', '') NOT IN ('YA','TOLAK','TIDAK_PERLU') THEN
    RAISE EXCEPTION 'Pilih packing kayu: dipakai, ditolak pelanggan, atau tidak perlu.'; END IF;
  IF jsonb_typeof(e->'asuransi') IS DISTINCT FROM 'boolean' THEN
    RAISE EXCEPTION 'Pilih asuransi: dipakai atau ditolak pelanggan.'; END IF;
  IF jsonb_typeof(e->'ketentuanSetuju') IS DISTINCT FROM 'boolean' OR NOT (e->>'ketentuanSetuju')::boolean THEN
    RAISE EXCEPTION 'Centang bahwa pelanggan sudah diberi tahu ketentuan pengiriman (packing kayu, asuransi, dan batas tanggung jawab).'; END IF;
  IF jsonb_typeof(e->'ketentuanVer') IS DISTINCT FROM 'number' THEN RAISE EXCEPTION 'Versi ketentuan belum tercatat.'; END IF;
END $$;
REVOKE ALL ON FUNCTION public._cek_ketentuan(jsonb) FROM PUBLIC, anon, authenticated;

DO $$
DECLARE d text; o oid;
BEGIN
  SELECT p.oid INTO o FROM pg_proc p WHERE p.proname = 'create_shipment_full' AND p.pronamespace = 'public'::regnamespace;
  d := pg_get_functiondef(o);
  IF position('_cek_ketentuan' IN d) = 0 THEN
    IF position('PERFORM public._valid_area(p_area);' IN d) = 0 THEN RAISE EXCEPTION 'Titik sisip tidak ditemukan di create_shipment_full'; END IF;
    EXECUTE replace(d, 'PERFORM public._valid_area(p_area);', 'PERFORM public._valid_area(p_area);
  IF p_details IS NOT NULL THEN PERFORM public._cek_ketentuan(p_details); END IF;');
  END IF;
END $$;

-- Kasir melengkapi atau mengoreksi pilihan layanan (resi lama, resi dari pesanan jemput, atau pelanggan berubah pikiran sebelum barang berangkat).
CREATE OR REPLACE FUNCTION public.resi_set_ketentuan(p_id uuid, p_packing text, p_asuransi boolean, p_setuju boolean, p_ver int) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; e jsonb;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS','SUPER_ADMIN']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Resi tidak ditemukan.'; END IF;
  IF public.my_role() = 'MITRA_POS' AND s.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Resi bukan dari cabang Anda.'; END IF;
  IF s.status IN ('DELIVERED','CANCELLED') THEN RAISE EXCEPTION 'Resi yang sudah diterima atau dibatalkan tidak bisa diubah.'; END IF;
  IF coalesce(p_packing, '') NOT IN ('YA','TOLAK','TIDAK_PERLU') THEN RAISE EXCEPTION 'Pilih packing kayu: dipakai, ditolak pelanggan, atau tidak perlu.'; END IF;
  IF p_asuransi IS NULL THEN RAISE EXCEPTION 'Pilih asuransi: dipakai atau ditolak pelanggan.'; END IF;
  IF NOT coalesce(p_setuju, false) THEN RAISE EXCEPTION 'Centang bahwa pelanggan sudah diberi tahu ketentuan pengiriman.'; END IF;
  IF p_ver IS NULL OR p_ver < 1 OR p_ver > 100 THEN RAISE EXCEPTION 'Versi ketentuan tidak valid.'; END IF;
  IF p_asuransi AND s.declared_value IS NULL THEN RAISE EXCEPTION 'Isi nilai barang bila memakai asuransi.'; END IF;
  e := coalesce(s.extra, '{}'::jsonb);
  UPDATE public.shipments SET extra = e || jsonb_build_object('asuransi', p_asuransi, 'packingKayu', p_packing, 'ketentuanVer', p_ver, 'ketentuanSetuju', true,
    'ketentuanAt', now(), 'ketentuanOleh', auth.uid()) WHERE id = p_id;
  PERFORM public.log_audit('resi_set_ketentuan', 'shipments', p_id,
    jsonb_build_object('asuransi', e->'asuransi', 'packingKayu', e->'packingKayu', 'ketentuanVer', e->'ketentuanVer'),
    jsonb_build_object('asuransi', p_asuransi, 'packingKayu', p_packing, 'ketentuanVer', p_ver, 'resi', s.resi_no));
  RETURN jsonb_build_object('ok', true);
END $$;

-- ================= B. POD: kondisi barang saat diterima =================
ALTER TABLE public.proof_of_deliveries
  ADD COLUMN IF NOT EXISTS condition text CHECK (condition IS NULL OR condition IN ('BAIK','ADA_CATATAN')),
  ADD COLUMN IF NOT EXISTS condition_note text CHECK (condition_note IS NULL OR length(condition_note) <= 300),
  ADD COLUMN IF NOT EXISTS paper_signed boolean NOT NULL DEFAULT false;

DROP FUNCTION IF EXISTS public.record_pod(uuid, text, text, text, double precision, double precision, uuid);
CREATE OR REPLACE FUNCTION public.record_pod(
  p_id uuid, p_receiver text, p_photo text, p_signature text,
  p_lat double precision DEFAULT NULL, p_lng double precision DEFAULT NULL, p_client_event_id uuid DEFAULT NULL,
  p_condition text DEFAULT NULL, p_condition_note text DEFAULT NULL, p_paper boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; s public.shipments; loc text; b uuid := public.my_branch(); rec text := trim(coalesce(p_receiver, '')); cn text := nullif(btrim(coalesce(p_condition_note, '')), '');
BEGIN
  r := public.require_role(ARRAY['HUB_MANAGER','DRIVER']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR NOT public.can_see(p_id) THEN RAISE EXCEPTION 'Resi tidak ditemukan atau bukan tugas Anda.'; END IF; PERFORM public._cek_lokasi(s);

  IF p_client_event_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.tracking_logs WHERE client_event_id = p_client_event_id) THEN
    RETURN jsonb_build_object('status', s.status, 'duplicate', true);
  END IF;

  IF s.status = 'DELIVERED' THEN RAISE EXCEPTION 'Resi ini sudah tercatat diterima.'; END IF;
  IF s.status <> 'OUT_FOR_DELIVERY' THEN
    RAISE EXCEPTION 'Barang belum dalam pengantaran. Status sekarang %.', s.status; END IF;
  IF r = 'DRIVER' AND s.current_holder_user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'Barang belum diserahkan kepada Anda. Minta pemegang barang melakukan serah terima dulu.'; END IF;

  IF length(rec) < 2 THEN RAISE EXCEPTION 'Isi nama penerima barang.'; END IF;
  IF length(rec) > 80 THEN RAISE EXCEPTION 'Nama penerima terlalu panjang.'; END IF;
  IF p_photo IS NULL OR p_photo NOT LIKE 'data:image/jpeg;base64,%' THEN
    RAISE EXCEPTION 'Foto barang yang sudah diterima wajib ada.'; END IF;
  IF p_signature IS NULL OR p_signature NOT LIKE 'data:image/png;base64,%' THEN
    RAISE EXCEPTION 'Tanda tangan penerima wajib ada.'; END IF;
  IF length(p_photo) > 600000 THEN RAISE EXCEPTION 'Foto terlalu besar. Ambil ulang fotonya.'; END IF;
  IF length(p_signature) > 150000 THEN RAISE EXCEPTION 'Tanda tangan terlalu besar. Ulangi tanda tangannya.'; END IF;
  IF p_signature = 'data:image/png;base64,' OR length(p_signature) < 400 THEN
    RAISE EXCEPTION 'Tanda tangan penerima masih kosong.'; END IF;

  IF coalesce(p_condition, '') NOT IN ('BAIK','ADA_CATATAN') THEN RAISE EXCEPTION 'Pilih kondisi barang saat diterima: baik, atau ada catatan.'; END IF;
  IF p_condition = 'ADA_CATATAN' AND (cn IS NULL OR length(cn) < 5) THEN RAISE EXCEPTION 'Tulis catatan kondisi barang (minimal 5 huruf), misalnya yang rusak atau kurang.'; END IF;
  IF length(coalesce(cn, '')) > 300 THEN RAISE EXCEPTION 'Catatan kondisi terlalu panjang (maksimal 300 huruf).'; END IF;

  INSERT INTO public.proof_of_deliveries(shipment_id, receiver_name, photo_url, signature_url, lat, lng, signed_at, condition, condition_note, paper_signed)
  VALUES (p_id, rec, p_photo, p_signature, p_lat, p_lng, now(), p_condition, CASE WHEN p_condition = 'ADA_CATATAN' THEN cn END, coalesce(p_paper, false));

  SELECT name INTO loc FROM public.branches_partners WHERE id = b;
  UPDATE public.shipments SET status = 'DELIVERED' WHERE id = p_id;
  INSERT INTO public.tracking_logs(shipment_id, status, note, location, user_id, client_event_id, lat, lng)
  VALUES (p_id, 'DELIVERED', 'Diterima oleh ' || rec || CASE WHEN p_condition = 'ADA_CATATAN' THEN ' (ada catatan kondisi)' ELSE '' END, coalesce(loc, 'Alamat penerima'), auth.uid(), p_client_event_id, p_lat, p_lng);
  PERFORM public.log_audit('record_pod', 'shipments', p_id, jsonb_build_object('status', s.status),
    jsonb_build_object('status', 'DELIVERED', 'receiver', rec, 'hasGps', p_lat IS NOT NULL, 'kondisi', p_condition, 'lembarCetak', coalesce(p_paper, false)));
  RETURN jsonb_build_object('status', 'DELIVERED', 'duplicate', false, 'receiver', rec);
END $$;
REVOKE ALL ON FUNCTION public.record_pod(uuid, text, text, text, double precision, double precision, uuid, text, text, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_pod(uuid, text, text, text, double precision, double precision, uuid, text, text, boolean) TO authenticated;

SELECT pg_temp.ganti('get_pod', '''signedAt'', p.signed_at,', '''signedAt'', p.signed_at, ''condition'', p.condition, ''conditionNote'', p.condition_note, ''paperSigned'', p.paper_signed,');

-- Data lengkap untuk dokumen POD cetak (Kasir mencetak; driver membawa untuk ditandatangani).
CREATE OR REPLACE FUNCTION public.pod_dokumen(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; o public.branches_partners; d public.branches_partners; kasir text; jd jsonb;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS','SUPER_ADMIN','OWNER','HUB_MANAGER','DRIVER','DEPO','WAREHOUSE']);
  IF NOT public.can_see(p_id) THEN RAISE EXCEPTION 'Resi tidak ditemukan atau bukan tugas Anda.'; END IF;
  SELECT * INTO s FROM public.shipments WHERE id = p_id;
  SELECT * INTO o FROM public.branches_partners WHERE id = s.origin_id;
  SELECT * INTO d FROM public.branches_partners WHERE id = s.dest_id;
  SELECT full_name INTO kasir FROM public.users WHERE id = s.created_by;
  SELECT jsonb_build_object('kapal', m.carrier_name, 'voyage', m.voyage_no, 'berangkat', m.departure_at, 'tiba', m.eta, 'muat', m.port_load, 'bongkar', m.port_unload, 'manifest', m.code)
    INTO jd FROM public.manifests m WHERE m.id = s.manifest_id AND m.mode = 'LAUT' AND (m.schedule_id IS NOT NULL OR m.carrier_name IS NOT NULL);
  RETURN jsonb_build_object(
    'id', s.id, 'resiNo', s.resi_no, 'dibuat', s.created_at, 'status', s.status, 'mode', s.mode, 'masuk', s.pickup_type,
    'asal', jsonb_build_object('kode', o.code, 'nama', o.name, 'kota', o.city), 'tujuan', jsonb_build_object('kode', d.code, 'nama', d.name, 'kota', d.city),
    'pengirim', jsonb_build_object('nama', s.sender_name, 'telp', s.sender_phone),
    'penerima', jsonb_build_object('nama', s.receiver_name, 'telp', s.receiver_phone, 'alamat', s.receiver_address,
      'wilayah', nullif(concat_ws(', ', s.dest_village, s.dest_district, s.dest_regency, s.dest_province), '')),
    'koli', (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id),
    'isi', s.contents, 'nilai', s.declared_value, 'kemasan', s.packaging, 'rapuh', s.fragile,
    'rincian', coalesce(s.extra->'rincian', '[]'::jsonb), 'biayaLain', coalesce(s.extra->'biayaLain', '[]'::jsonb),
    'pilihan', jsonb_build_object('packingKayu', s.extra->>'packingKayu', 'asuransi', CASE WHEN jsonb_typeof(s.extra->'asuransi') = 'boolean' THEN (s.extra->>'asuransi')::boolean END,
      'ketentuanVer', s.extra->'ketentuanVer', 'ketentuanSetuju', CASE WHEN jsonb_typeof(s.extra->'ketentuanSetuju') = 'boolean' THEN (s.extra->>'ketentuanSetuju')::boolean END,
      'ketentuanAt', s.extra->>'ketentuanAt'),
    'jadwal', jd, 'kasir', kasir);
END $$;

-- ================= Hak eksekusi =================
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['jadwal_kapal_list(text)','jadwal_kapal_save(text,text,text,timestamptz,timestamptz,timestamptz,text,text,text,uuid,text)','jadwal_kapal_status(uuid,text)',
    'manifest_set_jadwal(uuid,uuid)','manifest_update(uuid,text,text,timestamptz,timestamptz,text)','jadwal_kapal_publik()','public_track_extra(text)',
    'resi_set_ketentuan(uuid,text,boolean,boolean,int)','pod_dokumen(uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
  END LOOP;
  FOREACH f IN ARRAY ARRAY['jadwal_kapal_list(text)','jadwal_kapal_save(text,text,text,timestamptz,timestamptz,timestamptz,text,text,text,uuid,text)','jadwal_kapal_status(uuid,text)',
    'manifest_set_jadwal(uuid,uuid)','manifest_update(uuid,text,text,timestamptz,timestamptz,text)','resi_set_ketentuan(uuid,text,boolean,boolean,int)','pod_dokumen(uuid)'] LOOP
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
  GRANT EXECUTE ON FUNCTION public.jadwal_kapal_publik(), public.public_track_extra(text) TO anon, authenticated;
END $$;
