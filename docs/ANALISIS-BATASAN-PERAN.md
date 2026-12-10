# Analisis batasan akses per peran (10 Des 2026)

Tujuan: tiap peran hanya melihat yang boleh ia lakukan, dan yang tidak boleh sebaiknya tidak tampil sama sekali (bukan tampil lalu ditolak). Analisis ini dibuat dari kode (`requireRole`, menu `StaffShell`, `pusat.ts`, halaman resi dan manifest, fungsi RPC) dan matriks `docs/MATRIKS-PERAN.md`. Belum dicoba satu per satu di produksi; langkah ujinya ada di `docs/SKENARIO-TES-MANUAL.md`.

Tiga lapis pagar yang berlaku: (1) menu, apa yang terlihat; (2) `requireRole` di halaman, apa yang bisa dibuka lewat alamat; (3) database (`require_role`, RLS, `can_see`), apa yang benar-benar bisa dibaca dan diubah. Lapis 3 yang menentukan keamanan. Lapis 1 dan 2 menentukan tidak membingungkan.

## A. Temuan (diurutkan menurut dampak)

| # | Temuan | Peran terdampak | Dampak | Perbaikan yang disarankan | Status |
|---|---|---|---|---|---|
| 1 | Halaman Tugas operasional menampilkan tombol "Serahkan ke PIC" juga kepada Pemilik, padahal fungsi `ops_serah_manifest` hanya mengizinkan Super Admin dan Kepala Operasional. Pemilik menekan lalu ditolak. | Pemilik | Membingungkan; melanggar aturan Pemilik hanya memantau | Sembunyikan tombol untuk Pemilik, tampilkan daftar saja | Selesai (Des 2026) |
| 2 | Matriks peran (`tools/matriks-peran.py`) tidak punya kolom Marketing dan Kepala Operasional, sehingga halaman Marketing, Prospek, Penawaran, dan Operasi tampak "tidak bisa dibuka siapa pun" kecuali Super Admin dan Pemilik. Matriks tidak bisa dipakai memeriksa dua peran terbaru. | Marketing, Kepala Operasional | Dokumen menyesatkan | Tambah dua kolom lalu jalankan ulang skrip | Selesai (Des 2026) |
| 3 | Kepala Cabang dan Marketing tidak ada di daftar pencarian resi (`PERAN_CARI`), dan menu mereka tidak punya Cari. Kepala Cabang tidak bisa mencari resi bernomor tertentu di cabangnya. Marketing tidak bisa mencari resi pelanggannya selain dari daftar di beranda. | Kepala Cabang, Marketing | Kekurangan fitur, bukan kebocoran | Tambah Cari terbatas: hasilnya dipersempit oleh database ke cabang (Kepala Cabang) atau resi pelanggan sendiri (Marketing) | Belum |
| 4 | Dua hal berbeda sama-sama bernama "komisi": Finance punya "Komisi mitra" (ongkir dan komisi gerai mitra), sedangkan Marketing kini punya "Komisi saya" dan halaman "Aturan komisi marketing". | Finance, Pemilik, Marketing | Salah paham | Beri nama jelas: "Komisi mitra (gerai)" dan "Komisi marketing" | Selesai (Des 2026) |
| 5 | Halaman manifest (`/app/manifest/[id]`, `/baru`, `/jadwal`) dan halaman resi tidak memakai pagar `requireRole`; yang menjaga adalah pengalihan di dalam halaman dan database. Aman untuk data, tetapi peran yang tidak berkepentingan masih bisa membuka halamannya lewat alamat dan melihat kerangka kosong. `/app/manifest/baru` dan `/jadwal` mengalihkan non-Kasir, tetapi `/app/manifest/[id]` dan halaman resi hanya bergantung pada data yang dikembalikan database (belum diuji peran per peran). | Semua peran non-gudang | Kerangka halaman kosong atau pesan galat | Tambah `requireRole` di tiap halaman manifest sesuai peran manifest (Kasir, Kepala gudang, PIC, MV, Sopir kontainer, Pemilik, Super Admin) | Selesai (Des 2026) |
| 6 | Halaman `/app/gudang` dan `/app/timbang` kini boleh untuk Kepala gudang dan PIC (Admin depo). Sesuai arahan, yang menginput timbang adalah Kepala gudang. Apakah PIC juga perlu menimbang belum diputuskan pemilik. | PIC | Bisa jadi berlebih | Tanyakan ke pemilik. Jika tidak, hapus PIC dari halaman Timbang dan dari fungsi `measure_item` | Menunggu keputusan |
| 7 | Peran lama masih ada sebagai nilai di database: WAREHOUSE (Staf gudang), MITRA_POS (nama internal Kasir). Akun Staf gudang sudah dinonaktifkan, tetapi hak WAREHOUSE masih tertulis di banyak fungsi. | Staf gudang | Tidak berbahaya selama tidak ada akun aktif, tetapi membingungkan pengembang | Bersihkan bertahap setelah semua alur stabil | Ditunda |
| 8 | Tombol "Atur komisi marketing" di Laporan marketing tampil untuk semua Kepala Cabang. Untuk Makassar dan Surabaya, halaman komisi hanya menampilkan pesan galat dari database (tanpa formulir), jadi aman tetapi tombolnya tidak perlu tampil. | Kepala Cabang Makassar dan Surabaya | Tombol tampil lalu berujung pesan galat | Tampilkan tombol hanya untuk Pemilik, Super Admin, dan Kepala Cabang Jakarta | Selesai (Des 2026) |
| 9 | Beranda Kepala Cabang baru memuat angka kinerja cabang. Arahan pemilik menyebut juga ringkasan penjualan, tim, dan keuangan cabang. | Kepala Cabang | Kekurangan fitur | Tambah kartu penjualan cabang, jumlah tim dan kehadiran, ringkasan piutang cabang (hanya baca) | Belum |

## B. Batasan yang sudah benar (dari kode)

| Peran | Boleh | Tidak boleh dan memang tidak tampil |
|---|---|---|
| Kasir | Buat resi, harga manual, batalkan resi, cetak label, manifest cabang asal, tutup kas, serah, kendala dan COD (baca), hasil timbang (lihat) | Timbang (pagar halaman dan database), hapus permanen, buat invoice (Finance Pusat), akun, laporan jaringan |
| Kepala gudang | Timbang dan sortir, gudang, serah, arus, kendala | Buat resi, harga, keuangan, akun |
| Kepala Operasional | Serahkan manifest ke PIC dan lihat yang sudah diserahkan | Buat resi, timbang, keuangan, akun |
| PIC (Admin Depo) | Barang akan tiba (termasuk yang diserahkan Kepala Operasional), muat, langsung, gudang | Harga, invoice, akun; hanya manifest milik jalurnya |
| Driver (Kurir) | Tugas jemput dan antar, serah, COD | Harga, laporan, manifest, resi lain |
| Dispatcher | Armada dan penugasan jemput | Resi, keuangan |
| Marketing | Penjualan sendiri, prospek, penawaran, komisi sendiri | Kasir, keuangan, laporan semua marketing, atur komisi |
| Kepala Cabang | Lihat kinerja, arus, kendala, laporan marketing cabangnya (database `my_branch()`) | Mengubah apa pun, harga dan margin, akun, cabang lain |
| Finance Pusat | Invoice, tagihan, kas, laba rugi, komisi mitra, laporan marketing | Buat resi, timbang |
| Admin Keuangan Cabang | Bayar tujuan, kas, laporan marketing cabang | Invoice pusat |
| HRD | Rekrutmen, absensi, pegawai | Resi, keuangan |
| Konten | Konten situs, akun sendiri | Semua data operasional |
| MV, MV Master | Alokasi, vendor, pantau, SJ; MV Master baca saja | Kasir, keuangan umum |
| Sopir kontainer | Manifest muatan, serah, pindai | Harga, keuangan |
| Pemilik | Memantau semua, atur komisi, keputusan | Mengubah data operasional, akun (Super Admin) |
| Super Admin | Semua pengelolaan termasuk hapus permanen | n/a |

## C. Rencana perbaikan (urutan pengerjaan)

1. Sembunyikan tombol serah untuk Pemilik (temuan 1).
2. Tombol Atur komisi hanya untuk pimpinan (temuan 8).
3. Pagar `requireRole` di halaman manifest dan resi sesuai peran (temuan 5).
4. Perbarui skrip matriks dengan kolom Marketing dan Kepala Operasional, jalankan ulang (temuan 2).
5. Ganti nama dua "komisi" supaya tidak tertukar (temuan 4).
6. Tambah Cari terbatas untuk Kepala Cabang dan Marketing (temuan 3).
7. Lengkapi beranda Kepala Cabang (temuan 9).
8. Keputusan pemilik soal PIC menimbang (temuan 6).

Semuanya perlu e2e penuh sebelum produksi.

## D. Pertanyaan untuk pemilik

1. Apakah PIC (Admin Depo) ikut boleh menimbang, atau hanya Kepala gudang?
2. Apakah Kepala Cabang boleh mencari resi mana pun di cabangnya (asal atau tujuan) lewat nomor resi?
3. Komisi marketing: sudah cukup dari omzet, atau perlu dari laba (butuh HPP per resi)?
4. Kepala Cabang Jakarta: apakah juga memegang pengelolaan akun, atau tetap hanya komisi dan pantauan seperti Pemilik?
