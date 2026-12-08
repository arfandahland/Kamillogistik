# Rencana Penyempurnaan Aplikasi

Urutan disusun dari yang paling menentukan keberhasilan simulasi dan operasional.

## Tahap 0 — Sebelum simulasi (minggu ini)
1. Pasang migrasi 108 dan 109 ke produksi, lalu deploy (migrasi lebih dulu).
2. Cetak QR absen per cabang (Jakarta, Makassar, Surabaya). Poster lama tidak berlaku.
3. HRD mengisi PIN absen semua karyawan dan memberi izin "absen lapangan" ke kurir, sopir, depo, dan MV.
4. Uji absen selfie di HP nyata (Android dan iPhone, lewat https): izin kamera, GPS, selfie gelap.
5. Jalankan skenario di `docs/PERSIAPAN-SIMULASI.md`; catat temuan dalam satu daftar.

## Tahap 1 — Setelah simulasi (1–2 minggu)
1. **Rapikan hak peran**: perbaiki semua temuan "halaman bukan tugas peran ini". Satu peran, satu tugas. Kandidat sudah dicatat: Setoran COD terbuka untuk Kepala/Staf gudang (cukup Kurir catat, Finance cocokkan), tombol COD di detail resi untuk gudang.
2. **Kualitas absensi**: tombol ajukan koreksi absen (lupa absen), laporan keterlambatan bulanan untuk HRD, rekap ke penggajian.
3. **Pemulihan data uji**: ganti semua kata sandi dan PIN uji, bersihkan data uji.
4. **Kecepatan HP**: ukur halaman yang lebih dari 3 detik di jaringan 4G, perbaiki dahulu yang paling sering dibuka Kasir dan Kurir.

## Tahap 2 — Pengenalan wajah (2–4 minggu)
1. Pengenalan wajah di peramban (pustaka model ringan), membandingkan selfie dengan foto acuan; skor disimpan di `in_wajah_skor` dan `out_wajah_skor`.
2. Awalnya mode "bayangan": skor hanya dicatat, tidak menolak. HRD melihat sebaran skor, lalu menetapkan ambang.
3. Setelah ambang jelas: skor rendah otomatis masuk antrean Tinjau; skor tinggi lolos tanpa tinjauan.
4. Tambahkan uji kehidupan (liveness) sederhana: kedip atau tengok kepala, agar foto dari foto tidak lolos.

## Tahap 3 — Operasional
1. Notifikasi WhatsApp otomatis: jatuh tempo invoice, resi tertahan, absen belum masuk.
2. Pencadangan database terjadwal dan uji pemulihan (runbook sudah ada di `docs/RUNBOOK.md`).
3. Pemantauan galat produksi (log Vercel/Supabase) dengan peringatan ke Super Admin.
4. Penghitung pemakaian halaman untuk menentukan fitur yang tidak terpakai (dan layak dihapus).

## Tahap 4 — Pertumbuhan
Aplikasi pelanggan (lacak, tagihan, penilaian), integrasi pembayaran, laporan Pemilik yang lebih dalam, dan penambahan cabang baru lewat master cabang.

## Aturan kerja yang tetap
Migrasi produksi dipasang sebelum push kode; migrasi baru didaftarkan di `db/test/run.sh` dan `e2e/setup.sh`; jalankan `python3 tools/matriks-peran.py` setelah mengubah `requireRole`.
