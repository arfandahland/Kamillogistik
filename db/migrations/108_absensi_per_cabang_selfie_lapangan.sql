-- 108: Absensi per cabang, selfie wajib dari kamera, absen lapangan, tinjauan HRD, foto acuan wajah.
-- Keputusan pemilik (Des 2026):
--   1. QR absen dibuat dari pusat, KHUSUS per cabang/kantor (satu QR aktif per cabang). QR tunggal lama dicabut.
--   2. Semua karyawan wajib absen. Karyawan Konten ikut didaftarkan (Super Admin dan Pemilik tidak).
--   3. Selfie wajib untuk setiap absen masuk dan pulang; aplikasi mengambilnya langsung dari kamera (bukan unggah galeri).
--   4. Petugas yang langsung ke depo/lokasi lain memakai absen lapangan (tanpa QR): selfie + lokasi GPS wajib, dicocokkan ke lokasi terdaftar,
--      bila tidak cocok ditandai untuk ditinjau HRD.
--   5. Pengenalan wajah bertahap: foto acuan wajah per karyawan (disetujui HRD) dan tinjauan berdampingan. Kolom skor disiapkan untuk pencocokan otomatis.
--   6. Tombol absen satu ketukan di menu Akun dihapus (tanpa selfie dan lokasi).

-- ===== QR per cabang =====
ALTER TABLE public.hr_qr ADD COLUMN IF NOT EXISTS branch_id uuid REFERENCES public.branches_partners(id);
DROP INDEX IF EXISTS public.hr_qr_aktif_idx;
UPDATE public.hr_qr SET aktif = false, dicabut_at = now() WHERE aktif AND branch_id IS NULL;
ALTER TABLE public.hr_qr DROP CONSTRAINT IF EXISTS hr_qr_cabang_wajib;
ALTER TABLE public.hr_qr ADD CONSTRAINT hr_qr_cabang_wajib CHECK (branch_id IS NOT NULL OR NOT aktif);
CREATE UNIQUE INDEX IF NOT EXISTS hr_qr_cabang_aktif_idx ON public.hr_qr(branch_id) WHERE aktif;

-- ===== Karyawan: absen lapangan + foto acuan wajah =====
ALTER TABLE public.hr_employees
  ADD COLUMN IF NOT EXISTS absen_lapangan boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS wajah_acuan text,
  ADD COLUMN IF NOT EXISTS wajah_status text NOT NULL DEFAULT 'BELUM' CHECK (wajah_status IN ('BELUM','MENUNGGU','DISETUJUI')),
  ADD COLUMN IF NOT EXISTS wajah_acuan_at timestamptz;
UPDATE public.hr_employees SET absen_lapangan = true WHERE position IN ('DRIVER','CONTAINER_DRIVER','DEPO','MV','MV_MASTER') AND NOT absen_lapangan;

-- ===== Absensi: mode, QR yang dipindai, lokasi, tinjauan =====
ALTER TABLE public.hr_absensi
  ADD COLUMN IF NOT EXISTS mode text NOT NULL DEFAULT 'KANTOR' CHECK (mode IN ('KANTOR','LAPANGAN')),
  ADD COLUMN IF NOT EXISTS qr_cabang uuid REFERENCES public.branches_partners(id),
  ADD COLUMN IF NOT EXISTS lokasi_nama text,
  ADD COLUMN IF NOT EXISTS tinjau text NOT NULL DEFAULT 'TIDAK' CHECK (tinjau IN ('TIDAK','MENUNGGU','DISETUJUI','DITOLAK')),
  ADD COLUMN IF NOT EXISTS tinjau_alasan text,
  ADD COLUMN IF NOT EXISTS tinjau_oleh uuid REFERENCES public.users(id),
  ADD COLUMN IF NOT EXISTS tinjau_at timestamptz,
  ADD COLUMN IF NOT EXISTS tinjau_catatan text,
  ADD COLUMN IF NOT EXISTS in_wajah_skor numeric(5,3),
  ADD COLUMN IF NOT EXISTS out_wajah_skor numeric(5,3);
CREATE INDEX IF NOT EXISTS hr_absensi_tinjau_idx ON public.hr_absensi(work_date DESC) WHERE tinjau = 'MENUNGGU';

-- Semua petugas (kecuali Super Admin dan Pemilik) otomatis jadi karyawan. Konten ikut, karena karyawan wajib absen.
CREATE OR REPLACE FUNCTION public._hr_sync_akun() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid; nm text;
BEGIN
  IF NEW.role IN ('SUPER_ADMIN','OWNER') THEN RETURN NEW; END IF;
  b := coalesce(NEW.branch_id, public._hr_cabang_pusat());
  IF b IS NULL THEN RETURN NEW; END IF;
  SELECT full_name INTO nm FROM public.users WHERE id = NEW.user_id;
  INSERT INTO public.hr_employees(code, full_name, branch_id, position, user_id, joined_on, absen_lapangan)
  VALUES (public._hr_kode_baru(b), coalesce(nm, 'Petugas'), b, NEW.role, NEW.user_id, current_date, NEW.role IN ('DRIVER','CONTAINER_DRIVER','DEPO','MV','MV_MASTER'))
  ON CONFLICT (user_id) DO UPDATE SET branch_id = EXCLUDED.branch_id, position = EXCLUDED.position, updated_at = now();
  RETURN NEW;
END $$;

DO $$ DECLARE r record; b uuid;
BEGIN
  FOR r IN SELECT e.branch_id, e.role, u.id AS uid, u.full_name, u.status, u.created_at FROM public.employee_profiles e JOIN public.users u ON u.id = e.user_id
           WHERE e.role = 'KONTEN' ORDER BY u.created_at LOOP
    b := coalesce(r.branch_id, public._hr_cabang_pusat());
    CONTINUE WHEN b IS NULL OR EXISTS (SELECT 1 FROM public.hr_employees h WHERE h.user_id = r.uid);
    INSERT INTO public.hr_employees(code, full_name, branch_id, position, user_id, status, joined_on)
    VALUES (public._hr_kode_baru(b), r.full_name, b, r.role, r.uid, CASE WHEN r.status = 'ACTIVE' THEN 'ACTIVE' ELSE 'INACTIVE' END, r.created_at::date);
  END LOOP;
END $$;

-- ===== Tombol absen satu ketukan dihapus: absen wajib lewat QR cabang atau absen lapangan, keduanya dengan selfie =====
CREATE OR REPLACE FUNCTION public.hr_attend(p_action text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  RAISE EXCEPTION 'Absen dilakukan dengan scan QR cabang lalu selfie. Bila Anda bertugas di luar kantor, pakai Absen lapangan.';
END $$;

-- Status pribadi: ditambah kode pegawai, cabang, dan izin absen lapangan.
CREATE OR REPLACE FUNCTION public.hr_my_status() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE z text; d date; e public.hr_employees; cab text;
BEGIN
  IF public.my_role() IS NULL THEN RAISE EXCEPTION 'Akun Anda belum terdaftar sebagai petugas. Hubungi pemilik.' USING ERRCODE = '42501'; END IF;
  SELECT * INTO e FROM public.hr_employees WHERE user_id = auth.uid();
  SELECT b.absen_zona, b.name INTO z, cab FROM public.branches_partners b WHERE b.id = e.branch_id;
  d := (now() AT TIME ZONE coalesce(z, 'Asia/Makassar'))::date;
  RETURN jsonb_build_object(
    'tanggal', d,
    'wajibAbsen', e.id IS NOT NULL AND e.status = 'ACTIVE',
    'kode', e.code, 'cabang', cab, 'lapangan', coalesce(e.absen_lapangan, false), 'pinAda', e.pin_hash IS NOT NULL,
    'masuk', (SELECT check_in FROM public.hr_attendance WHERE user_id = auth.uid() AND work_date = d),
    'pulang', (SELECT check_out FROM public.hr_attendance WHERE user_id = auth.uid() AND work_date = d),
    'shiftHariIni', (SELECT shift FROM public.hr_shifts WHERE user_id = auth.uid() AND work_date = d),
    'shiftBesok', (SELECT shift FROM public.hr_shifts WHERE user_id = auth.uid() AND work_date = d + 1),
    'cuti', coalesce((SELECT jsonb_agg(jsonb_build_object('id', l.id, 'kind', l.kind, 'dari', l.from_date, 'sampai', l.to_date, 'alasan', l.reason, 'status', l.status, 'catatan', l.decision_note) ORDER BY l.from_date DESC)
      FROM (SELECT * FROM public.hr_leaves WHERE user_id = auth.uid() ORDER BY from_date DESC LIMIT 6) l), '[]'::jsonb),
    'dokumenHampirHabis', coalesce((SELECT jsonb_agg(jsonb_build_object('kind', x.kind, 'berlaku', x.expires_on) ORDER BY x.expires_on)
      FROM public.hr_documents x WHERE x.user_id = auth.uid() AND x.expires_on IS NOT NULL AND x.expires_on <= d + 30), '[]'::jsonb));
END $$;

-- ===== QR per cabang (dibuat dari pusat) =====
DROP FUNCTION IF EXISTS public.hr_qr_get();
DROP FUNCTION IF EXISTS public.hr_qr_ganti();

CREATE OR REPLACE FUNCTION public.hr_qr_get(p_branch uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE q public.hr_qr; b public.branches_partners;
BEGIN
  PERFORM public.require_role(ARRAY['FINANCE','HRD','OWNER','SUPER_ADMIN']);
  SELECT * INTO b FROM public.branches_partners WHERE id = p_branch AND status = 'ACTIVE';
  IF NOT FOUND THEN RAISE EXCEPTION 'Cabang tidak ditemukan.'; END IF;
  SELECT * INTO q FROM public.hr_qr WHERE branch_id = p_branch AND aktif;
  IF NOT FOUND THEN
    IF public.my_role() = 'OWNER' THEN RAISE EXCEPTION 'QR cabang ini belum dibuat. Minta Finance atau HRD membuatnya.'; END IF;
    INSERT INTO public.hr_qr(token, branch_id, created_by) VALUES (encode(extensions.gen_random_bytes(16), 'hex'), p_branch, auth.uid()) RETURNING * INTO q;
    PERFORM public.log_audit('hr_qr_baru', 'hr_qr', q.id, NULL, jsonb_build_object('cabang', b.name));
  END IF;
  RETURN jsonb_build_object('token', q.token, 'dibuat', q.created_at, 'cabangId', b.id, 'cabang', b.name, 'kode', b.code);
END $$;

CREATE OR REPLACE FUNCTION public.hr_qr_ganti(p_branch uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE q public.hr_qr; b public.branches_partners;
BEGIN
  PERFORM public.require_role(ARRAY['FINANCE','HRD','SUPER_ADMIN']);
  SELECT * INTO b FROM public.branches_partners WHERE id = p_branch AND status = 'ACTIVE';
  IF NOT FOUND THEN RAISE EXCEPTION 'Cabang tidak ditemukan.'; END IF;
  UPDATE public.hr_qr SET aktif = false, dicabut_at = now() WHERE branch_id = p_branch AND aktif;
  INSERT INTO public.hr_qr(token, branch_id, created_by) VALUES (encode(extensions.gen_random_bytes(16), 'hex'), p_branch, auth.uid()) RETURNING * INTO q;
  PERFORM public.log_audit('hr_qr_ganti', 'hr_qr', q.id, NULL, jsonb_build_object('cabang', b.name));
  RETURN jsonb_build_object('token', q.token, 'dibuat', q.created_at, 'cabangId', b.id, 'cabang', b.name, 'kode', b.code);
END $$;

-- Daftar cabang yang bisa dibuatkan QR (untuk pilihan di halaman QR) beserta status QR-nya.
CREATE OR REPLACE FUNCTION public.hr_qr_cabang_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['FINANCE','HRD','OWNER','SUPER_ADMIN']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', b.id, 'kode', b.code, 'nama', b.name, 'kota', b.city,
      'adaQr', EXISTS (SELECT 1 FROM public.hr_qr q WHERE q.branch_id = b.id AND q.aktif),
      'karyawan', (SELECT count(*) FROM public.hr_employees h WHERE h.branch_id = b.id AND h.status = 'ACTIVE')) ORDER BY b.name)
    FROM public.branches_partners b WHERE b.status = 'ACTIVE' AND (b.type = 'HUB' OR EXISTS (SELECT 1 FROM public.hr_employees h WHERE h.branch_id = b.id))), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.absen_info(p_token text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE q public.hr_qr; nm text;
BEGIN
  IF p_token IS NULL OR p_token !~ '^[0-9a-f]{32}$' THEN RETURN jsonb_build_object('berlaku', false); END IF;
  SELECT * INTO q FROM public.hr_qr WHERE token = p_token AND aktif;
  IF NOT FOUND THEN RETURN jsonb_build_object('berlaku', false); END IF;
  SELECT name INTO nm FROM public.branches_partners WHERE id = q.branch_id;
  RETURN jsonb_build_object('berlaku', true, 'cabang', nm);
END $$;

-- ===== Inti pencatatan absen (dipakai absen QR dan absen lapangan) =====
-- p_alasan: alasan tinjauan yang sudah dihitung pemanggil (NULL bila bersih).
CREATE OR REPLACE FUNCTION public._absen_proses(e public.hr_employees, p_mode text, p_qr_cabang uuid, p_lat double precision, p_lng double precision, p_akurasi int,
  p_jarak int, p_luar boolean, p_foto text, p_dev text, p_lokasi text, p_alasan text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE b public.branches_partners; a public.hr_absensi; d date; aksi text; lokal timestamp; telat boolean := false; menit int := 0; nowt timestamptz := now();
  alasan text := p_alasan; acuanBaru boolean := false; ada boolean;
BEGIN
  SELECT * INTO b FROM public.branches_partners WHERE id = e.branch_id;
  d := (nowt AT TIME ZONE b.absen_zona)::date;
  -- Shift malam: bila ada absen masuk terbuka dalam 16 jam terakhir, absen ini dihitung pulang.
  SELECT * INTO a FROM public.hr_absensi WHERE employee_id = e.id AND check_out IS NULL AND check_in > nowt - interval '16 hours' ORDER BY check_in DESC LIMIT 1 FOR UPDATE;
  ada := FOUND;
  IF ada THEN
    IF nowt - a.check_in < interval '10 minutes' THEN
      aksi := 'SUDAH_MASUK';
    ELSE
      IF p_foto IS NULL THEN RETURN jsonb_build_object('ok', false, 'perluFoto', true, 'pesan', 'Selfie wajib. Ambil foto langsung dari kamera.'); END IF;
      UPDATE public.hr_absensi SET check_out = nowt, out_lat = p_lat, out_lng = p_lng, out_akurasi_m = p_akurasi, out_jarak_m = p_jarak, out_luar = p_luar, out_foto = p_foto,
        perangkat = coalesce(perangkat, p_dev),
        tinjau = CASE WHEN alasan IS NOT NULL AND tinjau IN ('TIDAK','DISETUJUI') THEN 'MENUNGGU' ELSE tinjau END,
        tinjau_alasan = CASE WHEN alasan IS NOT NULL THEN concat_ws('; ', tinjau_alasan, 'Pulang: ' || alasan) ELSE tinjau_alasan END
      WHERE id = a.id RETURNING * INTO a;
      aksi := 'PULANG';
    END IF;
  ELSE
    SELECT * INTO a FROM public.hr_absensi WHERE employee_id = e.id AND work_date = d;
    IF FOUND THEN
      aksi := 'LENGKAP';
    ELSE
      IF e.user_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.hr_leaves WHERE user_id = e.user_id AND status = 'DISETUJUI' AND d BETWEEN from_date AND to_date) THEN
        RETURN jsonb_build_object('ok', false, 'pesan', 'Hari ini Anda sedang cuti atau izin yang sudah disetujui.'); END IF;
      IF p_foto IS NULL THEN RETURN jsonb_build_object('ok', false, 'perluFoto', true, 'pesan', 'Selfie wajib. Ambil foto langsung dari kamera.'); END IF;
      IF e.wajah_status = 'BELUM' THEN acuanBaru := true; alasan := concat_ws('; ', alasan, 'Foto acuan wajah pertama: periksa dan setujui'); END IF;
      INSERT INTO public.hr_absensi(employee_id, work_date, check_in, in_lat, in_lng, in_akurasi_m, in_jarak_m, in_luar, in_foto, sumber, perangkat, mode, qr_cabang, lokasi_nama, tinjau, tinjau_alasan)
      VALUES (e.id, d, nowt, p_lat, p_lng, p_akurasi, p_jarak, p_luar, p_foto, 'QR', p_dev, p_mode, p_qr_cabang, p_lokasi, CASE WHEN alasan IS NOT NULL THEN 'MENUNGGU' ELSE 'TIDAK' END, alasan)
      RETURNING * INTO a;
      aksi := 'MASUK';
    END IF;
  END IF;
  -- Foto selfie pertama menjadi calon foto acuan wajah; menunggu persetujuan HRD.
  IF acuanBaru THEN UPDATE public.hr_employees SET wajah_acuan = p_foto, wajah_status = 'MENUNGGU', wajah_acuan_at = nowt WHERE id = e.id; END IF;
  lokal := (a.check_in AT TIME ZONE b.absen_zona);
  IF aksi = 'MASUK' THEN
    menit := greatest(0, (extract(epoch FROM (lokal::time - b.absen_jam_masuk)) / 60)::int);
    telat := menit > b.absen_toleransi_menit;
  END IF;
  RETURN jsonb_build_object('ok', true, 'aksi', aksi, 'nama', e.full_name, 'kode', e.code, 'cabang', b.name, 'zona', b.absen_zona, 'mode', a.mode, 'lokasi', a.lokasi_nama,
    'masuk', to_char(a.check_in AT TIME ZONE b.absen_zona, 'HH24:MI'), 'pulang', to_char(a.check_out AT TIME ZONE b.absen_zona, 'HH24:MI'),
    'telat', telat, 'menitTelat', CASE WHEN telat THEN menit ELSE 0 END, 'luarLokasi', CASE WHEN aksi = 'PULANG' THEN a.out_luar ELSE a.in_luar END,
    'jarakM', CASE WHEN aksi = 'PULANG' THEN a.out_jarak_m ELSE a.in_jarak_m END, 'tanpaLokasi', p_lat IS NULL, 'perluTinjau', a.tinjau = 'MENUNGGU');
END $$;

-- ===== Absen lewat QR cabang (tanpa login) =====
CREATE OR REPLACE FUNCTION public.absen_catat(p_token text, p_kode text, p_pin text, p_lat double precision DEFAULT NULL, p_lng double precision DEFAULT NULL,
  p_akurasi int DEFAULT NULL, p_foto text DEFAULT NULL, p_perangkat text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE rr record; e public.hr_employees; msg text; q public.hr_qr; qb public.branches_partners; jarak int; luar boolean := false; dev text; alasan text;
BEGIN
  IF p_token IS NULL OR p_token !~ '^[0-9a-f]{32}$' THEN RAISE EXCEPTION 'QR ini sudah tidak berlaku. Minta QR terbaru ke Finance atau HRD.'; END IF;
  SELECT * INTO q FROM public.hr_qr WHERE token = p_token AND aktif;
  IF NOT FOUND THEN RAISE EXCEPTION 'QR ini sudah tidak berlaku. Minta QR terbaru ke Finance atau HRD.'; END IF;
  SELECT * INTO rr FROM public._pegawai_masuk(p_kode, p_pin); msg := rr.pesan; e := rr.emp;
  IF msg IS NOT NULL THEN RETURN jsonb_build_object('ok', false, 'pesan', msg); END IF;
  SELECT * INTO qb FROM public.branches_partners WHERE id = q.branch_id;
  dev := nullif(left(regexp_replace(coalesce(p_perangkat, ''), '[^A-Za-z0-9_-]', '', 'g'), 64), '');
  IF p_lat IS NOT NULL AND (p_lat NOT BETWEEN -90 AND 90 OR p_lng IS NULL OR p_lng NOT BETWEEN -180 AND 180) THEN p_lat := NULL; p_lng := NULL; END IF;
  IF p_foto IS NOT NULL AND (p_foto NOT LIKE 'data:image/jpeg;base64,%' OR length(p_foto) > 600000) THEN RAISE EXCEPTION 'Foto selfie harus berformat JPEG dan tidak terlalu besar.'; END IF;
  IF p_lat IS NOT NULL AND qb.lat IS NOT NULL AND qb.lng IS NOT NULL THEN
    jarak := public._jarak_m(p_lat, p_lng, qb.lat, qb.lng); luar := jarak > qb.absen_radius_m;
  END IF;
  IF q.branch_id <> e.branch_id THEN alasan := concat_ws('; ', alasan, 'Memindai QR cabang lain (' || qb.name || ')'); END IF;
  IF luar THEN alasan := concat_ws('; ', alasan, 'Di luar radius ' || qb.name || ' (' || jarak || ' m)'); END IF;
  IF p_lat IS NULL THEN alasan := concat_ws('; ', alasan, 'Lokasi tidak terbaca'); END IF;
  RETURN public._absen_proses(e, 'KANTOR', q.branch_id, p_lat, p_lng, p_akurasi, jarak, luar, p_foto, dev, NULL, alasan);
END $$;

-- ===== Absen lapangan: langsung ke depo atau lokasi lain, tanpa QR. Selfie dan GPS wajib. =====
CREATE OR REPLACE FUNCTION public.absen_lapangan(p_kode text, p_pin text, p_lat double precision, p_lng double precision, p_akurasi int DEFAULT NULL,
  p_foto text DEFAULT NULL, p_perangkat text DEFAULT NULL, p_lokasi text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE rr record; e public.hr_employees; msg text; dev text; n record; ln text; alasan text; jarak int; luar boolean := false; cat text := nullif(left(btrim(coalesce(p_lokasi, '')), 120), '');
BEGIN
  SELECT * INTO rr FROM public._pegawai_masuk(p_kode, p_pin); msg := rr.pesan; e := rr.emp;
  IF msg IS NOT NULL THEN RETURN jsonb_build_object('ok', false, 'pesan', msg); END IF;
  IF NOT e.absen_lapangan THEN RETURN jsonb_build_object('ok', false, 'pesan', 'Absen lapangan belum diaktifkan untuk Anda. Absen dengan scan QR cabang, atau minta HRD mengaktifkan.'); END IF;
  IF p_lat IS NULL OR p_lng IS NULL OR p_lat NOT BETWEEN -90 AND 90 OR p_lng NOT BETWEEN -180 AND 180 THEN
    RETURN jsonb_build_object('ok', false, 'pesan', 'Lokasi (GPS) wajib untuk absen lapangan. Aktifkan izin lokasi di peramban.'); END IF;
  IF p_foto IS NOT NULL AND (p_foto NOT LIKE 'data:image/jpeg;base64,%' OR length(p_foto) > 600000) THEN RAISE EXCEPTION 'Foto selfie harus berformat JPEG dan tidak terlalu besar.'; END IF;
  dev := nullif(left(regexp_replace(coalesce(p_perangkat, ''), '[^A-Za-z0-9_-]', '', 'g'), 64), '');
  -- Lokasi terdaftar terdekat (cabang, gudang, depo, pelabuhan) yang radius absennya mencakup titik ini.
  SELECT b.name, public._jarak_m(p_lat, p_lng, b.lat, b.lng) AS jarak, b.absen_radius_m AS radius INTO n
    FROM public.branches_partners b WHERE b.status = 'ACTIVE' AND b.lat IS NOT NULL AND b.lng IS NOT NULL
    ORDER BY public._jarak_m(p_lat, p_lng, b.lat, b.lng) LIMIT 1;
  IF n.name IS NOT NULL AND n.jarak <= n.radius THEN
    ln := 'Dekat ' || n.name || ' (' || n.jarak || ' m)'; jarak := n.jarak;
  ELSE
    luar := true; jarak := n.jarak; ln := coalesce(cat, 'Lokasi lapangan');
    alasan := concat_ws('; ', alasan, 'Lapangan di luar lokasi terdaftar' || CASE WHEN n.name IS NOT NULL THEN ' (terdekat ' || n.name || ', ' || n.jarak || ' m)' ELSE '' END);
  END IF;
  IF cat IS NOT NULL AND ln NOT LIKE '%' || cat || '%' THEN ln := ln || ' · ' || cat; END IF;
  IF p_akurasi IS NOT NULL AND p_akurasi > 200 THEN alasan := concat_ws('; ', alasan, 'Akurasi GPS rendah (' || p_akurasi || ' m)'); END IF;
  RETURN public._absen_proses(e, 'LAPANGAN', NULL, p_lat, p_lng, p_akurasi, jarak, luar, p_foto, dev, ln, alasan);
END $$;

-- ===== HRD: izin absen lapangan, foto acuan wajah, tinjauan =====
CREATE OR REPLACE FUNCTION public.hr_pegawai_lapangan(p_id uuid, p_boleh boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['HRD','SUPER_ADMIN']);
  UPDATE public.hr_employees SET absen_lapangan = coalesce(p_boleh, false), updated_at = now() WHERE id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Karyawan tidak ditemukan.'; END IF;
  PERFORM public.log_audit('hr_pegawai_lapangan', 'hr_employees', p_id, NULL, jsonb_build_object('boleh', p_boleh));
END $$;

CREATE OR REPLACE FUNCTION public.hr_wajah_reset(p_emp uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['HRD','SUPER_ADMIN']);
  UPDATE public.hr_employees SET wajah_acuan = NULL, wajah_status = 'BELUM', wajah_acuan_at = NULL, updated_at = now() WHERE id = p_emp;
  IF NOT FOUND THEN RAISE EXCEPTION 'Karyawan tidak ditemukan.'; END IF;
  PERFORM public.log_audit('hr_wajah_reset', 'hr_employees', p_emp, NULL, NULL);
END $$;

CREATE OR REPLACE FUNCTION public.hr_absen_tinjau_list(p_status text DEFAULT 'MENUNGGU', p_branch uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['HRD','SUPER_ADMIN','OWNER','FINANCE']);
  IF p_status NOT IN ('MENUNGGU','DISETUJUI','DITOLAK') THEN RAISE EXCEPTION 'Pilih status tinjauan.'; END IF;
  RETURN coalesce((SELECT jsonb_agg(x ORDER BY tgl DESC, jam DESC) FROM (
    SELECT a.work_date AS tgl, a.check_in AS jam, jsonb_build_object('id', a.id, 'tanggal', a.work_date, 'nama', h.full_name, 'kode', h.code, 'jabatan', h.position, 'cabang', b.name,
      'masuk', to_char(a.check_in AT TIME ZONE b.absen_zona, 'HH24:MI'), 'pulang', to_char(a.check_out AT TIME ZONE b.absen_zona, 'HH24:MI'),
      'mode', a.mode, 'lokasi', a.lokasi_nama, 'alasan', a.tinjau_alasan, 'jarakM', a.in_jarak_m, 'status', a.tinjau, 'catatan', a.tinjau_catatan,
      'acuan', h.wajah_status, 'fotoMasuk', a.in_foto IS NOT NULL, 'fotoPulang', a.out_foto IS NOT NULL, 'empId', h.id) AS x
    FROM public.hr_absensi a JOIN public.hr_employees h ON h.id = a.employee_id JOIN public.branches_partners b ON b.id = h.branch_id
    WHERE a.tinjau = p_status AND (p_branch IS NULL OR h.branch_id = p_branch) ORDER BY a.work_date DESC, a.check_in DESC LIMIT 100) s), '[]'::jsonb);
END $$;

-- Foto absen berdampingan dengan foto acuan wajah (tertutup: hanya peran keuangan, HRD, Pemilik, Super Admin).
CREATE OR REPLACE FUNCTION public.hr_absen_foto_banding(p_absen uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r record;
BEGIN
  PERFORM public.require_role(ARRAY['HRD','SUPER_ADMIN','OWNER','FINANCE']);
  SELECT a.in_foto, a.out_foto, h.wajah_acuan, h.wajah_status, h.full_name, h.code INTO r
    FROM public.hr_absensi a JOIN public.hr_employees h ON h.id = a.employee_id WHERE a.id = p_absen;
  IF NOT FOUND THEN RAISE EXCEPTION 'Absen tidak ditemukan.'; END IF;
  RETURN jsonb_build_object('nama', r.full_name, 'kode', r.code, 'masuk', r.in_foto, 'pulang', r.out_foto, 'acuan', r.wajah_acuan, 'acuanStatus', r.wajah_status);
END $$;

CREATE OR REPLACE FUNCTION public.hr_absen_tinjau(p_absen uuid, p_hasil text, p_catatan text DEFAULT NULL, p_acuan boolean DEFAULT false) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE a public.hr_absensi; ct text := nullif(left(btrim(coalesce(p_catatan, '')), 300), ''); f text;
BEGIN
  PERFORM public.require_role(ARRAY['HRD','SUPER_ADMIN']);
  IF p_hasil NOT IN ('SETUJU','TOLAK') THEN RAISE EXCEPTION 'Pilih setujui atau tolak.'; END IF;
  IF p_hasil = 'TOLAK' AND (ct IS NULL OR length(ct) < 5) THEN RAISE EXCEPTION 'Tulis alasan menolak (minimal 5 huruf).'; END IF;
  SELECT * INTO a FROM public.hr_absensi WHERE id = p_absen FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Absen tidak ditemukan.'; END IF;
  IF a.tinjau <> 'MENUNGGU' THEN RAISE EXCEPTION 'Absen ini tidak sedang menunggu tinjauan.'; END IF;
  UPDATE public.hr_absensi SET tinjau = CASE WHEN p_hasil = 'SETUJU' THEN 'DISETUJUI' ELSE 'DITOLAK' END, tinjau_oleh = auth.uid(), tinjau_at = now(), tinjau_catatan = ct WHERE id = p_absen;
  IF p_hasil = 'SETUJU' AND p_acuan THEN
    f := coalesce(a.in_foto, a.out_foto);
    IF f IS NULL THEN RAISE EXCEPTION 'Absen ini tidak punya foto untuk dijadikan acuan.'; END IF;
    UPDATE public.hr_employees SET wajah_acuan = f, wajah_status = 'DISETUJUI', wajah_acuan_at = now(), updated_at = now() WHERE id = a.employee_id;
  END IF;
  PERFORM public.log_audit('hr_absen_tinjau', 'hr_absensi', p_absen, NULL, jsonb_build_object('hasil', p_hasil, 'acuan', p_acuan));
END $$;

-- ===== Ringkasan hari ini: siapa yang belum absen (semua karyawan wajib) =====
CREATE OR REPLACE FUNCTION public.hr_hari_ini(p_branch uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE hasil jsonb;
BEGIN
  PERFORM public.require_role(ARRAY['HRD','SUPER_ADMIN','OWNER','FINANCE']);
  WITH r AS (
    SELECT h.id, h.code, h.full_name, h.position, h.pin_hash IS NOT NULL AS pin_ada, h.absen_lapangan, b.id AS bid, b.name AS bname,
      (SELECT a.id FROM public.hr_absensi a WHERE a.employee_id = h.id AND a.work_date = (now() AT TIME ZONE b.absen_zona)::date) AS aid,
      (h.user_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.hr_leaves l WHERE l.user_id = h.user_id AND l.status = 'DISETUJUI' AND (now() AT TIME ZONE b.absen_zona)::date BETWEEN l.from_date AND l.to_date)) AS cuti,
      ((now() AT TIME ZONE b.absen_zona)::time > b.absen_jam_masuk + make_interval(mins => b.absen_toleransi_menit)) AS lewat_jam
    FROM public.hr_employees h JOIN public.branches_partners b ON b.id = h.branch_id
    WHERE h.status = 'ACTIVE' AND (p_branch IS NULL OR h.branch_id = p_branch) AND coalesce(h.joined_on, current_date) <= (now() AT TIME ZONE b.absen_zona)::date)
  SELECT jsonb_build_object(
    'wajib', (SELECT count(*) FROM r WHERE NOT cuti),
    'hadir', (SELECT count(*) FROM r WHERE aid IS NOT NULL),
    'cuti', (SELECT count(*) FROM r WHERE cuti AND aid IS NULL),
    'belum', (SELECT count(*) FROM r WHERE aid IS NULL AND NOT cuti),
    'belumLewatJam', (SELECT count(*) FROM r WHERE aid IS NULL AND NOT cuti AND lewat_jam),
    'tanpaPin', (SELECT count(*) FROM r WHERE NOT pin_ada),
    'menungguTinjau', (SELECT count(*) FROM public.hr_absensi a JOIN public.hr_employees h ON h.id = a.employee_id WHERE a.tinjau = 'MENUNGGU' AND (p_branch IS NULL OR h.branch_id = p_branch)),
    'daftarBelum', coalesce((SELECT jsonb_agg(jsonb_build_object('id', id, 'kode', code, 'nama', full_name, 'jabatan', position, 'cabang', bname, 'lewatJam', lewat_jam, 'pinAda', pin_ada, 'lapangan', absen_lapangan)
      ORDER BY lewat_jam DESC, bname, full_name) FROM r WHERE aid IS NULL AND NOT cuti), '[]'::jsonb)) INTO hasil;
  RETURN hasil;
END $$;

-- Daftar karyawan: ditambah izin lapangan dan status foto acuan wajah.
CREATE OR REPLACE FUNCTION public.hr_pegawai_list(p_branch uuid DEFAULT NULL, p_q text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE q text := nullif(btrim(coalesce(p_q, '')), '');
BEGIN
  PERFORM public.require_role(ARRAY['HRD','SUPER_ADMIN','OWNER','FINANCE']);
  RETURN coalesce((SELECT jsonb_agg(x ORDER BY cab, nama) FROM (
    SELECT b.name AS cab, h.full_name AS nama, jsonb_build_object('id', h.id, 'kode', h.code, 'nama', h.full_name, 'cabangId', b.id, 'cabang', b.name, 'jabatan', h.position, 'telepon', h.phone,
      'aktif', h.status = 'ACTIVE', 'akun', h.user_id IS NOT NULL, 'pinAda', h.pin_hash IS NOT NULL, 'terkunci', h.locked_until IS NOT NULL AND h.locked_until > now(),
      'bergabung', h.joined_on, 'lapangan', h.absen_lapangan, 'wajah', h.wajah_status,
      'masuk', (SELECT to_char(a.check_in AT TIME ZONE b.absen_zona, 'HH24:MI') FROM public.hr_absensi a WHERE a.employee_id = h.id AND a.work_date = (now() AT TIME ZONE b.absen_zona)::date),
      'pulang', (SELECT to_char(a.check_out AT TIME ZONE b.absen_zona, 'HH24:MI') FROM public.hr_absensi a WHERE a.employee_id = h.id AND a.work_date = (now() AT TIME ZONE b.absen_zona)::date)) AS x
    FROM public.hr_employees h JOIN public.branches_partners b ON b.id = h.branch_id
    WHERE (p_branch IS NULL OR h.branch_id = p_branch)
      AND (q IS NULL OR h.full_name ILIKE '%' || q || '%' OR h.code ILIKE '%' || q || '%')) s), '[]'::jsonb);
END $$;

-- Rincian harian: ditambah mode (kantor/lapangan), lokasi, dan status tinjauan.
CREATE OR REPLACE FUNCTION public.fin_kehadiran_harian(p_date date, p_branch uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['FINANCE','HRD','OWNER','SUPER_ADMIN']);
  IF p_date IS NULL OR p_branch IS NULL THEN RAISE EXCEPTION 'Pilih tanggal dan cabang.'; END IF;
  RETURN coalesce((SELECT jsonb_agg(x ORDER BY ord, nama) FROM (
    SELECT CASE WHEN a.id IS NULL THEN 1 ELSE 0 END AS ord, h.full_name AS nama, jsonb_build_object('id', h.id, 'kode', h.code, 'nama', h.full_name, 'jabatan', h.position,
      'masuk', to_char(a.check_in AT TIME ZONE b.absen_zona, 'HH24:MI'), 'pulang', to_char(a.check_out AT TIME ZONE b.absen_zona, 'HH24:MI'),
      'telat', a.id IS NOT NULL AND (a.check_in AT TIME ZONE b.absen_zona)::time > b.absen_jam_masuk + make_interval(mins => b.absen_toleransi_menit),
      'luar', a.in_luar OR a.out_luar, 'jarakM', a.in_jarak_m, 'tanpaLokasi', a.id IS NOT NULL AND a.in_lat IS NULL AND a.sumber = 'QR',
      'sumber', a.sumber, 'catatan', a.catatan, 'fotoMasuk', a.in_foto IS NOT NULL, 'fotoPulang', a.out_foto IS NOT NULL, 'absenId', a.id,
      'mode', a.mode, 'lokasi', a.lokasi_nama, 'tinjau', a.tinjau, 'tinjauAlasan', a.tinjau_alasan,
      'perangkatBersama', a.perangkat IS NOT NULL AND (SELECT count(DISTINCT x2.employee_id) FROM public.hr_absensi x2 WHERE x2.perangkat = a.perangkat AND x2.work_date = a.work_date) >= 4,
      'cuti', h.user_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.hr_leaves l WHERE l.user_id = h.user_id AND l.status = 'DISETUJUI' AND p_date BETWEEN l.from_date AND l.to_date)) AS x
    FROM public.hr_employees h JOIN public.branches_partners b ON b.id = h.branch_id
    LEFT JOIN public.hr_absensi a ON a.employee_id = h.id AND a.work_date = p_date
    WHERE h.branch_id = p_branch AND (h.status = 'ACTIVE' OR a.id IS NOT NULL)) s), '[]'::jsonb);
END $$;

-- ===== Izin eksekusi =====
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['_absen_proses(public.hr_employees,text,uuid,double precision,double precision,int,int,boolean,text,text,text,text)',
    'hr_qr_get(uuid)','hr_qr_ganti(uuid)','hr_qr_cabang_list()','absen_info(text)',
    'absen_catat(text,text,text,double precision,double precision,int,text,text)','absen_lapangan(text,text,double precision,double precision,int,text,text,text)',
    'hr_pegawai_lapangan(uuid,boolean)','hr_wajah_reset(uuid)','hr_absen_tinjau_list(text,uuid)','hr_absen_foto_banding(uuid)','hr_absen_tinjau(uuid,text,text,boolean)',
    'hr_hari_ini(uuid)','hr_pegawai_list(uuid,text)','fin_kehadiran_harian(date,uuid)','hr_attend(text)','hr_my_status()','_hr_sync_akun()'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
  END LOOP;
  FOREACH f IN ARRAY ARRAY['hr_qr_get(uuid)','hr_qr_ganti(uuid)','hr_qr_cabang_list()','hr_pegawai_lapangan(uuid,boolean)','hr_wajah_reset(uuid)','hr_absen_tinjau_list(text,uuid)',
    'hr_absen_foto_banding(uuid)','hr_absen_tinjau(uuid,text,text,boolean)','hr_hari_ini(uuid)','hr_pegawai_list(uuid,text)','fin_kehadiran_harian(date,uuid)','hr_attend(text)','hr_my_status()'] LOOP
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
  GRANT EXECUTE ON FUNCTION public.absen_info(text), public.absen_catat(text,text,text,double precision,double precision,int,text,text),
    public.absen_lapangan(text,text,double precision,double precision,int,text,text,text) TO anon, authenticated;
END $$;
