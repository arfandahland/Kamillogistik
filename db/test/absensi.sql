\set ON_ERROR_STOP on
-- 061: Absensi QR tanpa login. Karyawan = kode + PIN; data langsung terbaca Finance per cabang; HRD mengelola data.
RESET ROLE;
SELECT set_config('t.b_jkt', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false), set_config('t.b_mks', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false), set_config('t.b_sub', (SELECT id::text FROM public.branches_partners WHERE code='SUB'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.hrd', (public.owner_create_staff('hrd-absen@uji.id','HRD Absen','HRD',NULL,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.fin', (public.owner_create_staff('fin-absen@uji.id','Finance Absen','FINANCE',current_setting('t.b_jkt')::uuid,'Sandi1234'))->>'userId', false);
END $$;
RESET ROLE;

-- Akun petugas otomatis punya baris karyawan; absen lama lewat aplikasi tetap jalan dan terbaca lewat view lama.
DO $$ BEGIN
  ASSERT EXISTS (SELECT 1 FROM public.hr_employees WHERE user_id = '00000000-0000-0000-0000-000000000003'::uuid), 'akun kurir otomatis jadi karyawan';
  ASSERT NOT EXISTS (SELECT 1 FROM public.hr_employees WHERE user_id = '00000000-0000-0000-0000-000000000001'::uuid), 'Super Admin tidak otomatis jadi karyawan';
END $$;
INSERT INTO public.hr_absensi(employee_id, work_date, check_in, sumber) SELECT h.id, (now() AT TIME ZONE b.absen_zona)::date, now(), 'APLIKASI' FROM public.hr_employees h JOIN public.branches_partners b ON b.id = h.branch_id WHERE h.user_id = '00000000-0000-0000-0000-000000000004';
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM public.hr_absensi a JOIN public.hr_employees h ON h.id = a.employee_id WHERE h.user_id = '00000000-0000-0000-0000-000000000004'::uuid AND a.sumber = 'APLIKASI') = 1, 'absen aplikasi masuk ke tabel baru';
  ASSERT (SELECT count(*) FROM public.hr_attendance WHERE user_id = '00000000-0000-0000-0000-000000000004'::uuid) = 1, 'view lama membaca absen baru';
  ASSERT (SELECT count(*) FROM public.hr_attendance WHERE user_id = '00000000-0000-0000-0000-000000000003'::uuid) >= 1, 'absen kurir dari uji HRD lama tetap terbaca lewat view';
END $$;

-- Hak akses pengelolaan: hanya HRD dan Super Admin; Finance hanya membaca.
SELECT t.as_user('00000000-0000-0000-0000-000000000003');
SELECT t.fails($$select public.hr_pegawai_simpan(NULL, 'Budi Santoso', current_setting('t.b_mks')::uuid, 'Helper', '0811', NULL)$$, 'izin');
SELECT t.fails($$select public.fin_kehadiran_rekap(current_date - 7, current_date, NULL)$$, 'izin');
SELECT t.fails($$select public.hr_qr_get(current_setting('t.b_mks')::uuid)$$, 'izin');
SELECT t.fails($$select * from public.hr_employees$$, 'permission denied');
RESET ROLE;
SELECT t.as_user(current_setting('t.fin')::uuid);
SELECT t.fails($$select public.hr_pegawai_simpan(NULL, 'Budi Santoso', current_setting('t.b_mks')::uuid, 'Helper', '0811', NULL)$$, 'izin');
DO $$ BEGIN
  PERFORM set_config('t.foto', 'data:image/jpeg;base64,/9j/4AAQSkZJRg==', false);
  PERFORM set_config('t.token', (public.hr_qr_get(current_setting('t.b_mks')::uuid))->>'token', false);
  PERFORM set_config('t.token_jkt', (public.hr_qr_get(current_setting('t.b_jkt')::uuid))->>'token', false);
  PERFORM set_config('t.token_sub', (public.hr_qr_get(current_setting('t.b_sub')::uuid))->>'token', false);
  ASSERT current_setting('t.token') ~ '^[0-9a-f]{32}$', 'token QR 32 heks';
  ASSERT (public.hr_qr_get(current_setting('t.b_mks')::uuid))->>'token' = current_setting('t.token'), 'token QR stabil sampai diganti';
  ASSERT current_setting('t.token') <> current_setting('t.token_jkt') AND current_setting('t.token_jkt') <> current_setting('t.token_sub'), 'tiap cabang punya QR sendiri';
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM public.hr_qr WHERE aktif) >= 3 AND NOT EXISTS (SELECT 1 FROM public.hr_qr WHERE aktif AND branch_id IS NULL), 'QR aktif selalu milik satu cabang';
END $$;

-- HRD membuat karyawan dua cabang berbeda
SELECT t.as_user(current_setting('t.hrd')::uuid);
SELECT t.fails($$select public.hr_pegawai_simpan(NULL, 'Bu', current_setting('t.b_mks')::uuid, 'Helper', '0811', NULL)$$, 'nama');
SELECT t.fails($$select public.hr_pegawai_simpan(NULL, 'Budi Santoso', NULL, 'Helper', '0811', NULL)$$, 'cabang');
DO $$ DECLARE r jsonb; BEGIN
  r := public.hr_pegawai_simpan(NULL, 'Budi Santoso', current_setting('t.b_mks')::uuid, 'Helper gudang', '0811-2222-3333', NULL);
  ASSERT r->>'kode' ~ '^KL-MKS-[0-9]{3}$', 'kode pegawai mengikuti cabang Makassar';
  ASSERT r->>'pin' ~ '^[0-9]{6}$', 'PIN enam angka';
  PERFORM set_config('t.mks', r->>'id', false); PERFORM set_config('t.mks_kode', r->>'kode', false); PERFORM set_config('t.mks_pin', r->>'pin', false);
  r := public.hr_pegawai_simpan(NULL, 'Sinta Rahma', current_setting('t.b_jkt')::uuid, 'Admin', '0812', NULL);
  ASSERT r->>'kode' ~ '^KL-JKT-[0-9]{3}$', 'kode pegawai mengikuti cabang Jakarta';
  PERFORM set_config('t.jkt', r->>'id', false); PERFORM set_config('t.jkt_kode', r->>'kode', false); PERFORM set_config('t.jkt_pin', r->>'pin', false);
  r := public.hr_pegawai_simpan(NULL, 'Tono Wijaya', current_setting('t.b_sub')::uuid, 'Sopir', '0813', NULL);
  ASSERT r->>'kode' ~ '^KL-SUB-[0-9]{3}$', 'kode pegawai mengikuti cabang Surabaya';
  PERFORM set_config('t.sub', r->>'id', false); PERFORM set_config('t.sub_kode', r->>'kode', false); PERFORM set_config('t.sub_pin', r->>'pin', false);
  ASSERT (SELECT bool_and(x->>'cabangId' = current_setting('t.b_mks')) FROM jsonb_array_elements(public.hr_pegawai_list(current_setting('t.b_mks')::uuid, NULL)) x), 'daftar per cabang hanya memuat karyawan cabang itu';
  ASSERT EXISTS (SELECT 1 FROM jsonb_array_elements(public.hr_pegawai_list(current_setting('t.b_mks')::uuid, NULL)) x WHERE x->>'kode' = current_setting('t.mks_kode')), 'karyawan baru ada di daftar Makassar';
  ASSERT NOT EXISTS (SELECT 1 FROM jsonb_array_elements(public.hr_pegawai_list(current_setting('t.b_mks')::uuid, NULL)) x WHERE x->>'kode' = current_setting('t.jkt_kode')), 'karyawan Jakarta tidak muncul di daftar Makassar';
  ASSERT jsonb_array_length(public.hr_pegawai_list(NULL, 'Sinta')) = 1, 'pencarian nama';
END $$;
RESET ROLE;
-- PIN disimpan sebagai hash, bukan teks
DO $$ BEGIN ASSERT (SELECT pin_hash FROM public.hr_employees WHERE id = current_setting('t.mks')::uuid) <> current_setting('t.mks_pin'), 'PIN tersimpan sebagai hash'; END $$;

-- Halaman publik (tanpa login)
SELECT t.as_anon();
DO $$ BEGIN
  ASSERT (public.absen_info(current_setting('t.token')))->>'berlaku' = 'true', 'token berlaku';
  ASSERT (public.absen_info(current_setting('t.token')))->>'cabang' ILIKE '%Makassar%', 'info QR menyebut cabangnya';
  ASSERT (public.absen_info('abc'))->>'berlaku' = 'false', 'token asal-asalan tidak berlaku';
END $$;
SELECT t.fails($$select * from public.hr_absensi$$, 'permission denied');
SELECT t.fails($$select * from public.hr_employees$$, 'permission denied');
SELECT t.fails($$select public.fin_kehadiran_rekap(current_date - 7, current_date, NULL)$$, 'permission denied');
SELECT t.fails($$select public.hr_pegawai_list(NULL, NULL)$$, 'permission denied');
SELECT t.fails($$select public.absen_catat('00000000000000000000000000000000', 'KL-MKS-001', '123456')$$, 'tidak berlaku');
-- PIN salah: pesan umum, tidak membocorkan apakah kode ada; lima kali salah mengunci
DO $$ DECLARE r jsonb; i int; BEGIN
  r := public.absen_catat(current_setting('t.token'), 'KL-XXX-999', '123456');
  ASSERT r->>'ok' = 'false' AND r->>'pesan' = 'Kode pegawai atau PIN salah.', 'kode tidak dikenal memberi pesan umum';
  r := public.absen_catat(current_setting('t.token'), current_setting('t.mks_kode'), '000000');
  ASSERT r->>'ok' = 'false' AND r->>'pesan' = 'Kode pegawai atau PIN salah.', 'PIN salah memberi pesan umum';
  FOR i IN 1..4 LOOP r := public.absen_catat(current_setting('t.token'), current_setting('t.mks_kode'), '000000'); END LOOP;
  ASSERT r->>'pesan' ILIKE '%terkunci%' OR r->>'pesan' ILIKE '%dikunci%', 'kelima kali salah mengunci';
  r := public.absen_catat(current_setting('t.token'), current_setting('t.mks_kode'), current_setting('t.mks_pin'));
  ASSERT r->>'ok' = 'false' AND r->>'pesan' ILIKE '%terkunci%', 'PIN benar pun ditolak saat terkunci';
END $$;
RESET ROLE;
-- HRD mereset PIN: kunci terbuka dan PIN baru berlaku
SELECT t.as_user(current_setting('t.hrd')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.hr_pegawai_pin(current_setting('t.mks')::uuid);
  ASSERT r->>'pin' ~ '^[0-9]{6}$', 'PIN baru dibuat';
  PERFORM set_config('t.mks_pin', r->>'pin', false);
END $$;
RESET ROLE;

-- Alur masuk, pulang, dan pengulangan (Makassar, di lokasi)
SELECT t.as_anon();
DO $$ DECLARE r jsonb; BEGIN
  r := public.absen_catat(current_setting('t.token'), current_setting('t.mks_kode'), current_setting('t.mks_pin'), -5.1478, 119.4328, 20, current_setting('t.foto'), 'hp-budi-1');
  ASSERT r->>'ok' = 'true' AND r->>'aksi' = 'MASUK', 'scan pertama = masuk';
  ASSERT r->>'nama' = 'Budi Santoso' AND r->>'cabang' ILIKE '%Makassar%', 'nama dan cabang tampil';
  ASSERT r->>'luarLokasi' = 'false', 'di dalam radius cabang';
  r := public.absen_catat(current_setting('t.token'), lower(current_setting('t.mks_kode')), current_setting('t.mks_pin'), -5.1478, 119.4328, 20, current_setting('t.foto'), 'hp-budi-1');
  ASSERT r->>'aksi' = 'SUDAH_MASUK', 'scan ulang dalam 10 menit tidak dihitung pulang (kode huruf kecil pun dikenali)';
END $$;
RESET ROLE;
UPDATE public.hr_absensi SET check_in = now() - interval '9 hours' WHERE employee_id = current_setting('t.mks')::uuid;
SELECT t.as_anon();
DO $$ DECLARE r jsonb; BEGIN
  r := public.absen_catat(current_setting('t.token'), current_setting('t.mks_kode'), current_setting('t.mks_pin'), -5.1478, 119.4328, 20, current_setting('t.foto'), 'hp-budi-1');
  ASSERT r->>'aksi' = 'PULANG', 'scan sesudah lama = pulang';
  r := public.absen_catat(current_setting('t.token'), current_setting('t.mks_kode'), current_setting('t.mks_pin'), -5.1478, 119.4328, 20, current_setting('t.foto'), 'hp-budi-1');
  ASSERT r->>'aksi' = 'LENGKAP', 'sesudah pulang, hari itu lengkap';
END $$;
RESET ROLE;

-- Di luar radius ditandai (tidak diblokir); tanpa lokasi tercatat tersendiri
SELECT t.as_anon();
DO $$ DECLARE r jsonb; BEGIN
  r := public.absen_catat(current_setting('t.token_jkt'), current_setting('t.jkt_kode'), current_setting('t.jkt_pin'), -5.1478, 119.4328, 20, current_setting('t.foto'), 'hp-sinta');
  ASSERT r->>'ok' = 'true' AND r->>'luarLokasi' = 'true' AND (r->>'jarakM')::int > 1000000, 'karyawan Jakarta absen dari Makassar: ditandai di luar lokasi';
  r := public.absen_catat(current_setting('t.token_sub'), current_setting('t.sub_kode'), current_setting('t.sub_pin'), NULL, NULL, NULL, current_setting('t.foto'), 'hp-tono');
  ASSERT r->>'ok' = 'true' AND r->>'tanpaLokasi' = 'true', 'tanpa lokasi tetap tercatat dan ditandai';
END $$;
RESET ROLE;

-- Selfie wajib di semua cabang (tidak tergantung pengaturan cabang)
SELECT t.as_user(current_setting('t.hrd')::uuid);
SELECT t.fails($$select public.hr_cabang_absen_set(current_setting('t.b_mks')::uuid, 10, true, '08:00', 15)$$, 'radius');
SELECT t.fails($$select public.hr_cabang_absen_set(current_setting('t.b_mks')::uuid, 300, true, '08:00', 500)$$, 'toleransi');
DO $$ BEGIN PERFORM public.hr_cabang_absen_set(current_setting('t.b_mks')::uuid, 300, true, '08:00', 15); END $$;
RESET ROLE;
DELETE FROM public.hr_absensi WHERE employee_id = current_setting('t.mks')::uuid;
SELECT t.as_anon();
DO $$ DECLARE r jsonb; BEGIN
  r := public.absen_catat(current_setting('t.token'), current_setting('t.mks_kode'), current_setting('t.mks_pin'), -5.1478, 119.4328, 20, NULL, 'hp-budi-1');
  ASSERT r->>'ok' = 'false' AND r->>'perluFoto' = 'true', 'selfie wajib: tanpa foto ditolak';
END $$;
SELECT t.fails($$select public.absen_catat(current_setting('t.token'), current_setting('t.mks_kode'), current_setting('t.mks_pin'), -5.1478, 119.4328, 20, 'data:image/png;base64,AAAA', 'hp-budi-1')$$, 'JPEG');
DO $$ DECLARE r jsonb; BEGIN
  r := public.absen_catat(current_setting('t.token'), current_setting('t.mks_kode'), current_setting('t.mks_pin'), -5.1478, 119.4328, 20, 'data:image/jpeg;base64,/9j/4AAQSkZJRg==', 'hp-budi-1');
  ASSERT r->>'ok' = 'true' AND r->>'aksi' = 'MASUK', 'dengan selfie JPEG, absen tercatat';
END $$;
RESET ROLE;
-- Terlambat dihitung per cabang (zona waktu cabang)
SELECT t.as_user(current_setting('t.hrd')::uuid);
DO $$ BEGIN PERFORM public.hr_cabang_absen_set(current_setting('t.b_mks')::uuid, 300, false, '00:00', 0); END $$;
RESET ROLE;
DELETE FROM public.hr_absensi WHERE employee_id = current_setting('t.mks')::uuid;
SELECT t.as_anon();
DO $$ DECLARE r jsonb; BEGIN
  r := public.absen_catat(current_setting('t.token'), current_setting('t.mks_kode'), current_setting('t.mks_pin'), -5.1478, 119.4328, 20, current_setting('t.foto'), 'hp-budi-1');
  ASSERT r->>'telat' = 'true' AND (r->>'menitTelat')::int >= 0, 'masuk lewat jam standar ditandai telat';
END $$;
RESET ROLE;
SELECT t.as_user(current_setting('t.hrd')::uuid);
DO $$ BEGIN PERFORM public.hr_cabang_absen_set(current_setting('t.b_mks')::uuid, 300, false, '08:00', 15); END $$;
RESET ROLE;

-- Portal pegawai (kode + PIN): riwayat sendiri
SELECT t.as_anon();
DO $$ DECLARE r jsonb; BEGIN
  r := public.absen_portal(current_setting('t.token'), current_setting('t.mks_kode'), current_setting('t.mks_pin'));
  ASSERT r->>'ok' = 'true' AND jsonb_array_length(r->'riwayat') >= 1, 'portal menampilkan riwayat';
  r := public.absen_portal(current_setting('t.token'), current_setting('t.mks_kode'), '111111');
  ASSERT r->>'ok' = 'false', 'portal menolak PIN salah';
END $$;
RESET ROLE;
-- reset hitungan salah supaya langkah berikutnya tidak terkunci
UPDATE public.hr_employees SET pin_fail = 0, locked_until = NULL WHERE id = current_setting('t.mks')::uuid;

-- Finance: rekap per cabang, terpisah antar cabang, dengan rincian harian
SELECT t.as_user(current_setting('t.fin')::uuid);
DO $$ DECLARE r jsonb; c jsonb; BEGIN
  r := public.fin_kehadiran_rekap(current_date - 3, current_date + 2, NULL);
  c := (SELECT x FROM jsonb_array_elements(r->'cabang') x WHERE x->>'kode' = 'MKS');
  ASSERT (c->>'hadir')::int = 1 AND (c->>'telat')::int = ((public.fin_kehadiran_pegawai(current_setting('t.mks')::uuid, current_date - 3, current_date + 2))->'hari'->0->>'telat')::boolean::int, 'rekap Makassar: 1 hadir, telat sama dengan rincian harian';
  c := (SELECT x FROM jsonb_array_elements(r->'cabang') x WHERE x->>'kode' = 'JKT');
  ASSERT (c->>'luar')::int >= 1, 'rekap Jakarta: karyawan yang absen di luar lokasi terhitung';
  c := (SELECT x FROM jsonb_array_elements(r->'cabang') x WHERE x->>'kode' = 'SUB');
  ASSERT (c->>'tanpaLokasi')::int = 1, 'rekap Surabaya: satu absen tanpa lokasi';
  r := public.fin_kehadiran_rekap(current_date - 3, current_date + 2, current_setting('t.b_mks')::uuid);
  ASSERT (SELECT bool_and(p->>'cabang' ILIKE '%Makassar%') FROM jsonb_array_elements(r->'pegawai') p), 'saringan cabang hanya memuat karyawan cabang itu';
  ASSERT jsonb_array_length(public.fin_kehadiran_harian((now() AT TIME ZONE 'Asia/Makassar')::date, current_setting('t.b_mks')::uuid)) >= 1, 'rincian harian cabang';
  ASSERT jsonb_array_length((public.fin_kehadiran_pegawai(current_setting('t.mks')::uuid, current_date - 3, current_date + 2))->'hari') = 1, 'rincian harian satu karyawan';
END $$;
SELECT t.fails($$select public.fin_kehadiran_rekap(current_date - 200, current_date, NULL)$$, 'rentang');
RESET ROLE;

-- Foto selfie tertutup: Finance boleh, kurir dan anon tidak
DELETE FROM public.hr_absensi WHERE employee_id = current_setting('t.mks')::uuid;
SELECT t.as_user(current_setting('t.hrd')::uuid);
DO $$ BEGIN PERFORM public.hr_cabang_absen_set(current_setting('t.b_mks')::uuid, 300, true, '08:00', 15); END $$;
RESET ROLE;
SELECT t.as_anon();
DO $$ BEGIN PERFORM public.absen_catat(current_setting('t.token'), current_setting('t.mks_kode'), current_setting('t.mks_pin'), -5.1478, 119.4328, 20, 'data:image/jpeg;base64,/9j/4AAQSkZJRg==', 'hp-budi-1'); END $$;
RESET ROLE;
SELECT set_config('t.aid', (SELECT id::text FROM public.hr_absensi WHERE employee_id = current_setting('t.mks')::uuid), false);
SELECT t.as_anon();
SELECT t.fails($$select public.fin_kehadiran_foto(current_setting('t.aid')::uuid, 'MASUK')$$, 'permission denied');
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000003');
SELECT t.fails($$select public.fin_kehadiran_foto(current_setting('t.aid')::uuid, 'MASUK')$$, 'izin');
RESET ROLE;
SELECT t.as_user(current_setting('t.fin')::uuid);
DO $$ BEGIN ASSERT public.fin_kehadiran_foto(current_setting('t.aid')::uuid, 'MASUK') LIKE 'data:image/jpeg;base64,%', 'Finance dapat melihat selfie'; END $$;
RESET ROLE;

-- Koreksi HRD: wajib alasan, tertanda di laporan
SELECT t.as_user(current_setting('t.hrd')::uuid);
SELECT t.fails($$select public.hr_absen_koreksi(current_setting('t.mks')::uuid, current_date, now() - interval '8 hours', now(), 'x')$$, 'alasan');
SELECT t.fails($$select public.hr_absen_koreksi(current_setting('t.mks')::uuid, current_date, now(), now() - interval '1 hour', 'lupa absen pulang')$$, 'sesudah');
DO $$ BEGIN PERFORM public.hr_absen_koreksi(current_setting('t.mks')::uuid, current_date, now() - interval '8 hours', now(), 'Lupa absen, dikonfirmasi kepala gudang'); END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT sumber FROM public.hr_absensi WHERE employee_id = current_setting('t.mks')::uuid AND work_date = current_date) = 'KOREKSI', 'koreksi tertanda';
  ASSERT EXISTS (SELECT 1 FROM public.audit_logs WHERE action = 'hr_absen_koreksi'), 'koreksi tercatat di catatan aktivitas';
END $$;

-- Mengganti QR mencabut yang lama
SELECT t.as_user(current_setting('t.fin')::uuid);
DO $$ BEGIN PERFORM set_config('t.token2', (public.hr_qr_ganti(current_setting('t.b_mks')::uuid))->>'token', false); ASSERT current_setting('t.token2') <> current_setting('t.token'), 'token baru berbeda'; END $$;
RESET ROLE;
SELECT t.as_anon();
DO $$ BEGIN
  ASSERT (public.absen_info(current_setting('t.token')))->>'berlaku' = 'false', 'QR lama dicabut';
  ASSERT (public.absen_info(current_setting('t.token2')))->>'berlaku' = 'true', 'QR baru berlaku';
  ASSERT (public.absen_info(current_setting('t.token_jkt')))->>'berlaku' = 'true', 'mengganti QR satu cabang tidak mencabut QR cabang lain';
END $$;
SELECT t.fails($$select public.absen_catat(current_setting('t.token'), current_setting('t.mks_kode'), current_setting('t.mks_pin'))$$, 'tidak berlaku');
RESET ROLE;

-- Karyawan nonaktif tidak bisa absen
SELECT t.as_user(current_setting('t.hrd')::uuid);
DO $$ BEGIN PERFORM public.hr_pegawai_aktif(current_setting('t.sub')::uuid, false); END $$;
RESET ROLE;
SELECT t.as_anon();
DO $$ BEGIN ASSERT (public.absen_catat(current_setting('t.token_sub'), current_setting('t.sub_kode'), current_setting('t.sub_pin'))->>'pesan') ILIKE '%tidak aktif%', 'karyawan nonaktif ditolak'; END $$;
RESET ROLE;

-- ===== 108: absen lapangan, foto acuan wajah, tinjauan HRD, belum absen =====
-- Sejak migrasi 245 (arahan pemilik) akun Konten tidak wajib absen, sama seperti Super Admin dan Pemilik.
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN PERFORM set_config('t.kont', (public.owner_create_staff('konten-absen@uji.id','Konten Absen','KONTEN',NULL,'Sandi1234'))->>'userId', false); END $$;
RESET ROLE;
DO $$ BEGIN ASSERT NOT EXISTS (SELECT 1 FROM public.hr_employees WHERE user_id = current_setting('t.kont')::uuid AND status = 'ACTIVE'), 'akun Konten tidak wajib absen'; END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000003');
SELECT t.fails($$select public.hr_attend('MASUK')$$, 'scan QR cabang');
RESET ROLE;

-- Karyawan baru Rina (Makassar): tanpa izin lapangan dulu
SELECT t.as_user(current_setting('t.hrd')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.hr_pegawai_simpan(NULL, 'Rina Lapangan', current_setting('t.b_mks')::uuid, 'Sopir', '0814', NULL);
  PERFORM set_config('t.rina', r->>'id', false); PERFORM set_config('t.rina_kode', r->>'kode', false); PERFORM set_config('t.rina_pin', r->>'pin', false);
END $$;
RESET ROLE;
SELECT t.as_anon();
DO $$ DECLARE r jsonb; BEGIN
  r := public.absen_lapangan(current_setting('t.rina_kode'), current_setting('t.rina_pin'), -5.1478, 119.4328, 20, current_setting('t.foto'), 'hp-rina', NULL);
  ASSERT r->>'ok' = 'false' AND r->>'pesan' ILIKE '%belum diaktifkan%', 'absen lapangan butuh izin HRD';
END $$;
RESET ROLE;
SELECT t.as_user(current_setting('t.fin')::uuid);
SELECT t.fails($$select public.hr_pegawai_lapangan(current_setting('t.rina')::uuid, true)$$, 'izin');
SELECT t.fails($$select public.hr_absen_tinjau(gen_random_uuid(), 'SETUJU', NULL, false)$$, 'izin');
RESET ROLE;
SELECT t.as_user(current_setting('t.hrd')::uuid);
DO $$ BEGIN PERFORM public.hr_pegawai_lapangan(current_setting('t.rina')::uuid, true); END $$;
RESET ROLE;
SELECT t.as_anon();
DO $$ DECLARE r jsonb; BEGIN
  r := public.absen_lapangan(current_setting('t.rina_kode'), current_setting('t.rina_pin'), NULL, NULL, NULL, current_setting('t.foto'), 'hp-rina', NULL);
  ASSERT r->>'ok' = 'false' AND r->>'pesan' ILIKE '%GPS%', 'absen lapangan wajib GPS';
  r := public.absen_lapangan(current_setting('t.rina_kode'), current_setting('t.rina_pin'), -5.1478, 119.4328, 20, NULL, 'hp-rina', NULL);
  ASSERT r->>'ok' = 'false' AND r->>'perluFoto' = 'true', 'absen lapangan wajib selfie';
  r := public.absen_lapangan(current_setting('t.rina_kode'), '000000', -5.1478, 119.4328, 20, current_setting('t.foto'), 'hp-rina', NULL);
  ASSERT r->>'ok' = 'false', 'absen lapangan tetap butuh PIN benar';
END $$;
SELECT t.fails($$select public.absen_lapangan(current_setting('t.rina_kode'), current_setting('t.rina_pin'), -5.1478, 119.4328, 20, 'data:image/png;base64,AAAA', 'hp-rina', NULL)$$, 'JPEG');
-- Dekat lokasi terdaftar (Makassar): tercatat, lokasi dikenali. Foto pertama = calon foto acuan, jadi tetap menunggu persetujuan HRD.
DO $$ DECLARE r jsonb; BEGIN
  r := public.absen_lapangan(current_setting('t.rina_kode'), current_setting('t.rina_pin'), -5.1478, 119.4328, 20, current_setting('t.foto'), 'hp-rina', 'Depo Pelabuhan');
  ASSERT r->>'ok' = 'true' AND r->>'aksi' = 'MASUK' AND r->>'mode' = 'LAPANGAN', 'absen lapangan masuk tercatat';
  ASSERT r->>'lokasi' ILIKE 'Dekat %', 'lokasi terdaftar dikenali otomatis';
  ASSERT r->>'luarLokasi' = 'false', 'tidak di luar lokasi terdaftar';
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT wajah_status FROM public.hr_employees WHERE id = current_setting('t.rina')::uuid) = 'MENUNGGU', 'selfie pertama menjadi calon foto acuan';
  ASSERT (SELECT tinjau FROM public.hr_absensi WHERE employee_id = current_setting('t.rina')::uuid) = 'MENUNGGU', 'absen dengan foto acuan baru menunggu tinjauan';
END $$;

-- HRD meninjau berdampingan, menyetujui, dan menjadikan foto acuan
SELECT t.as_user(current_setting('t.hrd')::uuid);
DO $$ DECLARE l jsonb; aid uuid; f jsonb; BEGIN
  l := public.hr_absen_tinjau_list('MENUNGGU', NULL);
  ASSERT EXISTS (SELECT 1 FROM jsonb_array_elements(l) x WHERE x->>'kode' = current_setting('t.rina_kode') AND x->>'mode' = 'LAPANGAN'), 'antrean tinjauan memuat absen Rina';
  aid := (SELECT (x->>'id')::uuid FROM jsonb_array_elements(l) x WHERE x->>'kode' = current_setting('t.rina_kode') LIMIT 1);
  f := public.hr_absen_foto_banding(aid);
  ASSERT f->>'masuk' LIKE 'data:image/jpeg%' AND f->>'acuanStatus' = 'MENUNGGU', 'foto dan acuan tampil berdampingan';
  PERFORM set_config('t.aid_rina', aid::text, false);
END $$;
SELECT t.fails($$select public.hr_absen_tinjau(current_setting('t.aid_rina')::uuid, 'TOLAK', 'x', false)$$, 'alasan');
DO $$ BEGIN PERFORM public.hr_absen_tinjau(current_setting('t.aid_rina')::uuid, 'SETUJU', 'Wajah sesuai', true); END $$;
SELECT t.fails($$select public.hr_absen_tinjau(current_setting('t.aid_rina')::uuid, 'SETUJU', NULL, false)$$, 'tidak sedang menunggu');
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT wajah_status FROM public.hr_employees WHERE id = current_setting('t.rina')::uuid) = 'DISETUJUI', 'foto acuan disetujui HRD';
  ASSERT (SELECT tinjau FROM public.hr_absensi WHERE id = current_setting('t.aid_rina')::uuid) = 'DISETUJUI', 'tinjauan tercatat';
END $$;

-- Pulang dari lokasi tak dikenal: ditandai untuk ditinjau (tidak diblokir)
UPDATE public.hr_absensi SET check_in = now() - interval '9 hours' WHERE employee_id = current_setting('t.rina')::uuid;
SELECT t.as_anon();
DO $$ DECLARE r jsonb; BEGIN
  r := public.absen_lapangan(current_setting('t.rina_kode'), current_setting('t.rina_pin'), -10.0, 100.0, 20, current_setting('t.foto'), 'hp-rina', 'Gudang vendor');
  ASSERT r->>'ok' = 'true' AND r->>'aksi' = 'PULANG' AND r->>'luarLokasi' = 'true' AND r->>'perluTinjau' = 'true', 'lokasi tak dikenal ditandai, tetap tercatat';
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT tinjau_alasan FROM public.hr_absensi WHERE id = current_setting('t.aid_rina')::uuid) ILIKE '%di luar lokasi terdaftar%', 'alasan tinjauan menyebut lokasi'; END $$;

-- Memindai QR cabang lain ditandai; ditolak HRD bila tidak sah
UPDATE public.hr_employees SET pin_fail = 0, locked_until = NULL;
DELETE FROM public.hr_absensi WHERE employee_id = current_setting('t.jkt')::uuid;
SELECT t.as_anon();
DO $$ DECLARE r jsonb; BEGIN
  r := public.absen_catat(current_setting('t.token2'), current_setting('t.jkt_kode'), current_setting('t.jkt_pin'), -5.1478, 119.4328, 20, current_setting('t.foto'), 'hp-sinta');
  ASSERT r->>'ok' = 'true' AND r->>'perluTinjau' = 'true' AND r->>'luarLokasi' = 'false', 'karyawan Jakarta memindai QR Makassar di Makassar: dalam radius QR, tetapi cabang berbeda ditandai';
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT tinjau_alasan FROM public.hr_absensi WHERE employee_id = current_setting('t.jkt')::uuid) ILIKE '%QR cabang lain%', 'alasan menyebut QR cabang lain'; END $$;
SELECT t.as_user(current_setting('t.hrd')::uuid);
DO $$ DECLARE aid uuid; BEGIN
  aid := (SELECT (x->>'id')::uuid FROM jsonb_array_elements(public.hr_absen_tinjau_list('MENUNGGU', NULL)) x WHERE x->>'kode' = current_setting('t.jkt_kode') LIMIT 1);
  PERFORM public.hr_absen_tinjau(aid, 'TOLAK', 'Bukan sedang dinas di Makassar', false);
  ASSERT EXISTS (SELECT 1 FROM jsonb_array_elements(public.hr_absen_tinjau_list('DITOLAK', NULL)) x WHERE x->>'kode' = current_setting('t.jkt_kode') AND x->>'status' = 'DITOLAK'), 'HRD dapat menolak absen mencurigakan';
END $$;
RESET ROLE;

-- Siapa yang belum absen hari ini (semua karyawan aktif wajib)
SELECT t.as_user(current_setting('t.fin')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.hr_hari_ini(NULL);
  ASSERT (r->>'wajib')::int >= 3 AND (r->>'belum')::int >= 1, 'ringkasan hari ini menghitung yang belum absen';
  ASSERT (r->>'hadir')::int + (r->>'belum')::int + (r->>'cuti')::int = (r->>'wajib')::int + (r->>'cuti')::int, 'hadir + belum = wajib';
  ASSERT jsonb_array_length(r->'daftarBelum') = (r->>'belum')::int + (r->>'cuti')::int - (r->>'cuti')::int, 'daftar belum absen sesuai hitungan';
END $$;
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000003');
SELECT t.fails($$select public.hr_hari_ini(NULL)$$, 'izin');
SELECT t.fails($$select public.hr_absen_tinjau_list('MENUNGGU', NULL)$$, 'izin');
RESET ROLE;
SELECT t.as_anon();
SELECT t.fails($$select public.hr_wajah_reset(current_setting('t.rina')::uuid)$$, 'permission denied');
RESET ROLE;
SELECT t.as_user(current_setting('t.hrd')::uuid);
DO $$ BEGIN PERFORM public.hr_wajah_reset(current_setting('t.rina')::uuid); END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT wajah_status FROM public.hr_employees WHERE id = current_setting('t.rina')::uuid) = 'BELUM', 'foto acuan dapat direset HRD'; END $$;

SELECT 'absensi OK' AS hasil;
