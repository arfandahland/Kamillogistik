# Kolaborasi dengan Google Antigravity

Claude Code (cloud) dan agen Antigravity (komputer pemilik) bekerja di repo dan branch yang sama: `arfandahland/kamillogistik`, branch `claude/admiring-hamilton-b8lpc2`. Push ke branch ini otomatis deploy ke produksi (Vercel), jadi baca bagian Aturan sebelum mengubah apa pun.

## Cara menyambung
1. Buka repo ini di Antigravity (clone, lalu `git checkout claude/admiring-hamilton-b8lpc2`).
2. Pasang MCP Stitch di Antigravity (Manage MCP Servers, tambah server HTTP): URL `https://stitch.googleapis.com/mcp`, header `X-Goog-Api-Key: <kunci Stitch milik pemilik>`. Jangan menulis kunci di repo atau chat.
3. Proyek Stitch: `11053426347075001754`. Design system: `assets/57f5c210d27f42cebdab2113d7b15d9b` (Kamil Malam, sudah berisi POLA HALAMAN BAKU).
4. Baca `CLAUDE.md`, `AGENTS.md`, dan berkas ini. Hasil desain yang sudah diunduh ada di `_stitch_export/`.

## Tujuan perombakan (arahan pemilik)
Rapikan tampilan SEMUA halaman, mulai dari peran KASIR (semua cabang bermula dari Kasir), satu halaman per satu halaman. Alur kerja dan fitur yang sudah berjalan TIDAK berubah. Hasil Stitch hanya rekomendasi tampilan.

Pola halaman baku (tiap tab menu bawah = satu tugas):
1. Bilah ringkasan 4 kartu angka di atas.
2. Dua sisi kerja dalam satu tab: kontrol dua segmen.
3. Satu kartu kerja utama dengan satu tombol aksi besar.
4. Antrean kartu di bawahnya, lalu pagination.
5. Halaman rincian: dua segmen (Rincian | Alur tracking), maksimal dua tombol aksi.
6. Menu bawah 4 sampai 7 tombol, satu fungsi per tombol.
7. Desktop 1440: bilah samping, ringkasan satu baris, daftar jadi tabel.

## Aturan UI wajib
- Dilarang hardcode hex; pakai CSS variables di `apps/web/src/app/globals.css` (Tema Malam Kamil, tetap terang, tanpa warna baru).
- Nomor resi, kg, Rupiah, tanggal: class `.tabular-angka`.
- Halaman `/app/*` dibungkus `<AppShell role>`; daftar pakai `<StandardList />`; tombol dan input minimal 44px (`.tap44`).
- Komponen ada di `apps/web/src/components/ui/`.

## Aturan repo
- Migrasi produksi dipasang SEBELUM push kode yang bergantung padanya; daftarkan di `db/test/run.sh` dan `e2e/setup.sh`.
- Setelah mengubah `requireRole` atau menu: `python3 tools/matriks-peran.py`.
- Setelah mengubah kode: `graphify update .`.
- Kasir menentukan harga resi sendiri dan hanya membatalkan resi; hapus permanen hanya Super Admin.
- Tes: `bash e2e/run.sh` (sekitar 25 menit, butuh PostgreSQL lokal).

## Pembagian kerja yang disarankan
- Antigravity: eksplorasi dan penyuntingan desain di Stitch, pratinjau, perapian CSS/komponen per halaman.
- Claude Code: penerapan ke kode, uji, migrasi, commit dan push, cek deploy.
- Satu halaman satu giliran; pull dulu sebelum mulai, commit kecil, jangan force-push.

## Urutan halaman
Kasir: Beranda (HP dan komputer sudah ada di Stitch), Resi baru (bilah ringkasan sudah masuk), Arus, Manifest, Serah, Pusat, Kas, COD, Jemput, Detail resi. Lalu: Timbang gudang, Muat depo, Tugas kurir, Lamaran HRD, peran lain.
