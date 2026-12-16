---
name: audit-tampilan-otomatis
description: "Audit tampilan aplikasi Kamil Logistik Express (HP 390 dan komputer 1440, semua peran), langsung memperbaiki temuan yang aman di dalam Tema Malam Kamil, menguji ulang, lalu menulis laporan perubahan untuk pemilik. Pakai saat diminta 'audit tampilan', 'rapikan tampilan otomatis', atau 'laporan perubahan tampilan'."
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, Agent
---
# Audit tampilan otomatis + laporan perubahan

Tujuan: temukan masalah tampilan nyata, perbaiki sendiri yang aman, buktikan hasilnya, lalu kirim laporan singkat berbahasa Indonesia sederhana ke pemilik.

## Aturan tetap (jangan dilanggar)
- Hanya Tema Malam Kamil: pakai token warna yang ada di `apps/web/src/app/globals.css`; JANGAN menambah warna atau font baru.
- Jangan mengubah isi bisnis (harga, peran, alur, data). Hanya tata letak, ukuran, jarak, teks tombol/label yang membingungkan.
- Jangan sentuh `requireRole`, migrasi, atau data. Bila perubahan menyentuh itu, berhenti dan laporkan sebagai usulan.
- Akun uji `@uji.id` jangan diubah sandinya. Jangan unggah rahasia atau data pelanggan ke layanan luar.
- Dorong ke cabang produksi (`claude/admiring-hamilton-b8lpc2`) HANYA bila pemilik meminta "deploy" pada permintaan itu. Bawaan: commit lokal saja, lalu tanya.
- Jangan dorong cabang `refactor/kamil-logistik-v2`.

## Langkah
1. **Peta**: `graphify query "tata letak halaman <peran>"` sebelum membaca banyak berkas. Baca `docs/MATRIKS-PERAN.md` untuk tahu halaman tiap peran.
2. **Siapkan tumpukan uji** (lihat `docs/RUNBOOK.md`):
   `service postgresql start`; `export SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_PUBLISHABLE_KEY=e2e-key SITE_URL=http://localhost:3100`; `bash e2e/setup.sh`; `npm run build -w @kamil/web`. Jalankan `node e2e/fake-supabase.mjs` dan `(cd apps/web && npx next start -p 3100)` masing-masing dengan `setsid nohup … < /dev/null & disown` di panggilan terminal tersendiri. Catat proses yang dimulai agar hanya itu yang dihentikan di akhir.
3. **Audit**: `NODE_PATH="$(npm root -g)" OUT=/tmp/audit ROLES=<daftar> node e2e/audit-tampilan.cjs` (±3 menit per peran; jalankan beberapa peran per putaran, bukan semua sekaligus). Peran superadmin dan hrd gagal masuk secara lokal; tandai "tidak teraudit" di laporan, jangan pura-pura lolos.
4. **Pilah temuan**. Anggap nyata: gambar rusak, teks atau tombol keluar layar (`tepi`), tombol < 40 px tinggi di HP (`kecil`), halaman kosong, geser samping yang bukan tabel dengan gulir sendiri. Buka tangkapan layar sebelum memutuskan; banyak "geserSamping" pada tabel adalah positif palsu.
5. **Perbaiki**: untuk pekerjaan tata letak besar, panggil agen `ui-ux-designer`; untuk perubahan kecil, edit langsung. Pakai komponen tata letak yang sudah ada di `globals.css`. Satu perbaikan = satu alasan yang jelas.
6. **Buktikan**: `npx tsc --noEmit -p apps/web`; build ulang; audit ulang peran yang disentuh dan bandingkan tangkapan layar sebelum/sesudah; untuk perubahan besar jalankan `NODE_PATH="$(npm root -g)" node e2e/flow.cjs` (±13 menit) dan wajib 0 GAGAL sebelum deploy.
7. **Catat**: `graphify update .`, lalu commit (akhiri pesan dengan baris Co-Authored-By dan Claude-Session dari konteks sesi). Jangan masukkan nama model ke commit.
8. **Laporan perubahan**: tulis `docs/LAPORAN-PERUBAHAN-TAMPILAN-<tanggal>.md` dengan bagian:
   - Ringkasan (3 kalimat, bahasa sederhana).
   - Tabel: halaman, peran, masalah, perbaikan, berkas yang diubah, bukti (jalur tangkapan layar sebelum/sesudah).
   - Yang SENGAJA tidak diubah dan alasannya (positif palsu, butuh keputusan pemilik).
   - Yang tidak teraudit atau tidak terbukti (jujur).
   - Hasil uji: tsc, audit ulang, flow (angka OK/GAGAL).
   Kirim ke pemilik dengan `SendUserFile` dan tulis ringkasannya di chat. Kirim lewat email (Gmail) hanya bila pemilik meminta, dan hanya ke alamat yang ia sebut.
9. **Bersih-bersih**: hentikan hanya proses yang kamu mulai (`pkill -f next-server; pkill -f fake-supabase`).

## Laporan jujur
Bila sesuatu belum diuji di perangkat nyata (HP, printer), tulis "belum diuji di perangkat". Jangan menyatakan beres tanpa bukti tangkapan layar atau keluaran uji.
