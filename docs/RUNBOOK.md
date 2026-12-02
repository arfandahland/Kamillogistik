# Runbook: menjalankan, menguji, memasang, memulihkan

## Aturan emas
1. **Migrasi database dipasang ke produksi dulu, baru kode di-push.** Push ke cabang kerja langsung men-deploy produksi.
2. Setiap migrasi baru wajib didaftarkan di `db/test/run.sh` dan `e2e/setup.sh` (dua daftar terpisah).
3. Jangan pernah meng-commit `graphify-out/.rebuild.lock`.
4. Jangan membangun (`next build`) atau mematikan proses (`pkill`) saat e2e berjalan.

## Pemeriksaan lokal
```bash
cd apps/web && npx tsc --noEmit -p .        # pemeriksaan tipe
npm test -w @kamil/core                      # tes logika inti
pg_ctlcluster 16 main start                  # bila Postgres lokal mati (lingkungan awan)
bash db/test/run.sh                          # semua migrasi + semua tes SQL
```
Catatan: tiga tes absensi (`hr_kepegawaian`, `absensi`, `absen_finance_cuti`) bergantung pada jam. Antara pukul 16:00 dan 24:00 UTC (00:00 sampai 08:00 WITA) tes itu gagal; lihat `KEPUTUSAN-DAN-UTANG.md`.

## Uji peramban penuh (e2e)
```bash
env -u GTM_ID bash e2e/run.sh > /tmp/e2e.log 2>&1
```
Lama sekitar 80 menit. Jalankan dengan `setsid nohup` dan pantau lognya. Di lingkungan awan, mesin virtual bisa ditangguhkan saat tidak ada sesi aktif sehingga proses mati tanpa ringkasan; kalau log berhenti tanpa baris penutup, ulangi dan pastikan sesi tetap aktif sampai selesai. Hasil sah hanya bila log berakhir dengan ringkasan lulus/gagal.

## Memasang perubahan
1. Tulis migrasi `db/migrations/NNN_nama.sql`, daftarkan di dua daftar di atas, jalankan `bash db/test/run.sh`.
2. Pasang migrasi ke produksi (Supabase `apply_migration`), lalu cek hasilnya dengan satu kueri.
3. Jalankan `tsc` dan build, lalu `graphify update .`.
4. Commit dan push ke cabang kerja. Vercel men-deploy produksi; cek statusnya sampai `READY`.
5. Jalankan e2e penuh dan catat hasilnya jujur.

Akhir sesi: tunggu `pgrep -f graphify` kosong, `git add -A .`, `git reset -q -- graphify-out/.rebuild.lock`, commit, push.

## Data harga publik
- Sumber: berkas Excel PRICE LIST, dimuat ke `db/seed/seed_daftar_harga.sql` (`TRUNCATE` lalu isi ulang `price_list` dan `price_list_notes`). Jalankan berkas itu di produksi untuk memuat ulang. Hasil yang benar saat ini: 1469 baris, 4 kota asal, 25 catatan, jumlah tarif 13.421.900.
- Super Admin mengubah tarif dan catatan lewat menu Harga › Harga publik; halaman pelanggan ikut berubah (cache dibersihkan oleh tag `daftar-harga`).
- Master tarif Kasir (`routes_services`) terpisah dan **tidak** otomatis mengikuti daftar publik. Untuk menyamakan sekali waktu: ubah `unit_price`, `min_chargeable`, `eta_days` rute `PER_KG` publik yang nama kotanya cocok dengan `price_list` (lihat contoh di riwayat pekerjaan 1 Des 2026). Perubahan tercatat otomatis di `route_price_history`.

## Memulihkan
- **Kode salah di produksi:** di Vercel, promosikan deployment sebelumnya (rollback). Cepat dan tidak menyentuh data.
- **Migrasi salah:** jangan mengubah migrasi lama. Tulis migrasi baru yang membalikkan atau memperbaikinya, uji, pasang.
- **Resi salah dibuat:** Kasir membatalkan lewat panel Revisi (resi yang belum masuk manifest dan invoicenya belum dibayar). Selebihnya lewat Kepala gudang atau Pemilik.
- **Data contoh yang harus hilang total:** hanya Super Admin, menu Sistem › Hapus resi (permanen, alasan wajib, tercatat).
- **Backup:** pemulihan database memakai fitur backup Supabase; lakukan dari dasbor Supabase.

## Tugas yang hanya bisa dilakukan pemilik akun
- Mengaktifkan perlindungan kata sandi bocor (leaked password protection) di Supabase Auth.
- Menonaktifkan akun uji berakhiran `@kamil-uji.test` di produksi.
- Mengganti kata sandi sementara.
