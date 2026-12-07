# Audit tugas dan fitur per akun (usulan, 7 Des 2026)

> **Status 7 Des 2026:** temuan utama sudah dikerjakan (menu Finance 5 pilar, Cari untuk MV, Kendala untuk Depo/Kurir/Sopir, Hitung ongkir untuk CS, Rekrutmen digabung, halaman Keputusan, tugas jemput Kurir). Peran Dispatcher, perombakan Admin Depo, dan klaim penuh Finance ada di migrasi 100 sampai 102. Isi di bawah adalah catatan audit awal dan sebagian sudah usang; rujukan terkini: `MATRIKS-PERAN.md`.

Dibuat dari kode: menu bawah (`StaffShell.tsx`), kelompok menu Pusat (`lib/pusat.ts`), pagar halaman (`MATRIKS-PERAN.md`), dan beranda tiap peran (`PeranDashboard.tsx`). Ini **usulan untuk diputuskan pemilik**, bukan perubahan yang sudah dibuat. Tanda: **[CELAH]** fitur yang tampaknya perlu ada tetapi belum ada, **[LEBIH]** fitur yang tampak berlebih atau menumpuk, **[TANYA]** butuh keputusan bisnis.

Belum ada data pemakaian halaman, jadi penilaian "berlebih" memakai logika tugas, bukan angka. Lihat usulan penghitung pemakaian di bagian akhir.

## Ringkasan

| Peran | Menu sekarang | Penilaian singkat |
|---|---|---|
| Kasir (MITRA_POS) | Beranda, Resi baru, Arus, Manifest, Pindai, Tagihan + Pusat | Lengkap. Tagihan di menu utama tumpang tindih dengan Finance. |
| Admin Depo (DEPO) | Beranda, Resi baru, Timbang, Arus, Manifest, Pindai | Cukup. Tidak bisa melapor Kendala dan melihat Terlambat. |
| Kepala gudang (HUB_MANAGER) | Beranda, Arus, Manifest, Pindai, Serah + Pusat | Lengkap. |
| Staf gudang (WAREHOUSE) | Beranda, Timbang, Arus, Manifest, Pindai, Serah | Cukup. |
| Kurir (DRIVER) | Beranda, Arus, Pindai, Serah + Pusat | **[CELAH]** daftar tugas jemput. |
| Sopir kontainer | Beranda, Manifest, Pindai, Serah | Cukup, sengaja sederhana. |
| Finance | 8 tombol datar + Pusat | **[LEBIH]** terlalu banyak tombol, bercampur urusan HRD. |
| HRD | Dashboard, Lamaran, Absensi, Pegawai | Cukup. Dashboard terpisah dari Lamaran. |
| CS/Sales | Beranda, Jemput, Klaim + Pusat | **[CELAH]** tanpa alat hitung ongkir dan tanpa pemantauan janji. |
| MV dan MV Master | Beranda, Alokasi, Kiriman, SJ + Pusat | Cukup. Master hanya memantau. |
| Konten | Konten, Akun | Cukup. |
| Pemilik (OWNER) | Pantauan + 6 topik | Memantau saja, sesuai keputusan. Kandidat dirampingkan. |
| Super Admin | Sama dengan Pemilik + pengelolaan | Sesuai keputusan. |

## Per peran

### Kasir
- **Tugas inti:** terima barang dari pelanggan, buat resi dan tentukan harga, cetak label, susun manifest, tagih (COD atau transfer).
- **Sudah ada:** Resi baru, Pindai, Manifest (hanya Kasir yang boleh membuat), Arus, Tagihan, Jemput, Dihubungi, Cari, Resi terlambat.
- **[LEBIH]** Tagihan di menu bawah: invoice diterbitkan Finance, jadi Kasir lebih sering butuh *status bayar* resinya, bukan daftar invoice penuh. Usul: pindahkan ke Pusat dan beri lencana "belum lunas" di beranda.
- **[CELAH]** Ringkasan kas harian (setoran COD hari ini vs. yang sudah diserahkan ke Finance).

### Admin Depo
- **Tugas inti:** terima barang, timbang, buat resi cepat, susun manifest.
- **[CELAH]** Tidak bisa membuka Kendala atau Resi terlambat. Barang rusak atau salah sortir sering ketahuan pertama kali di depo. Usul: beri akses lapor Kendala.
- **[TANYA]** Depo membuat resi sama seperti Kasir, padahal keputusan menyatakan pembuatan resi hanya Kasir. Pastikan ini disengaja (depo dianggap gerai).

### Kepala gudang dan Staf gudang
- **Tugas inti:** terima, timbang, sortir, muat, bongkar, serah terima; Kepala gudang juga menangani Kendala dan keterlambatan.
- **Sudah ada:** Timbang, Sortir, Serah, Manifest, Kendala, Terlambat, COD, Jemput (Kepala).
- **[LEBIH]** Staf gudang dan Kepala gudang punya beranda yang hampir sama (`GudangDash`). Pisahkan: Staf = antrean kerja; Kepala = antrean + angka cabang.
- **[CELAH]** Daftar "barang menumpuk di gudang > N hari" (barang tak bergerak).

### Kurir
- **Tugas inti:** jemput dan antar, ambil COD, foto bukti.
- **[CELAH]** Beranda menampilkan "Dijemput hari ini" tetapi halaman Jemput tertutup untuk Kurir. **[TANYA]** Siapa yang menugaskan jemput ke kurir? Bila Kasir atau CS, perlu kolom "ditugaskan ke" lalu Kurir melihat daftar tugasnya sendiri berurutan dengan tombol peta (sudah ada di gagasan yang disetujui).
- **[CELAH]** Lapor gagal kirim langsung dari kartu barang (alasan + foto).

### Sopir kontainer
- **Tugas inti:** muatan yang dibawa dan serah terima. Sengaja minimal. Tidak ada celah besar.

### Finance
- **Tugas inti:** invoice, tagihan, piutang, biaya manifest dan margin, komisi mitra, surat jalan balik, dan (keputusan T5) input absensi.
- **[LEBIH]** 8 tombol datar di menu bawah (Keuangan, Invoice, Tagihan, Laporan, Margin, Laba rugi, Kehadiran, Input absen) sehingga bar harus digeser. Usul: 5 tombol: Keuangan, Invoice, Tagihan, Laporan (Margin dan Laba rugi jadi tab di dalam Laporan), Absensi (Kehadiran dan Input absen jadi tab).
- **[CELAH]** Piutang lewat tempo dalam satu tempat (sudah disetujui, belum dibuat). Unggah bukti bayar pelanggan (disetujui, belum dibuat).
- **[TANYA]** Karyawan dan Kehadiran bisa dibuka Finance dan HRD. Pastikan batas tugas: HRD mengelola data, Finance hanya menginput dan menghitung.

### HRD
- **Tugas inti:** rekrutmen (lamaran), data pegawai, absensi, cuti, shift.
- **[LEBIH]** Dashboard Rekrutmen terpisah dari Lamaran (sudah tercatat sebagai kandidat dibuang di utang teknis). Usul: gabung menjadi satu halaman Rekrutmen dengan kartu angka di atas daftar lamaran.

### CS/Sales
- **Tugas inti:** jawab pelanggan, catat jemput online, tangani klaim dan keluhan, dan menawarkan layanan.
- **[CELAH]** Tidak ada alat hitung ongkir di aplikasi (halaman harga publik hanya untuk Pemilik dan Super Admin). Usul: beri CS akses baca ke kalkulator ongkir yang sama dengan situs publik.
- **[CELAH]** Tidak ada pemantauan lead: calon mitra (`/app/calon-mitra`) hanya Super Admin padahal ini kerja Sales.
- **[TANYA]** Persetujuan klaim: halaman Klaim hanya dibuka Super Admin dan CS. Bila Finance harus menyetujui pembayaran ganti rugi, ia perlu akses baca.

### MV dan MV Master
- **Tugas inti:** alokasi kiriman ke vendor, HPP, tracking per wilayah, SJ balik, tanda terima, penjualan per cabang.
- **Catatan:** MV Master sudah dibatasi hanya memantau (Kiriman vendor ditutup).
- **[CELAH]** Keduanya tidak bisa Cari resi (tidak ada di matriks) dan tidak melihat Kendala terkait vendor.

### Konten
- Cukup. Satu tugas: kelola konten situs.

### Pemilik dan Super Admin
- **Pemilik memantau, Super Admin mengelola** (keputusan berlaku).
- **[LEBIH]** Kandidat dirampingkan (butuh data pemakaian): Peta pantauan, Skor mitra, Dashboard Rekrutmen terpisah.
- **[CELAH]** Satu layar "perlu keputusan Anda hari ini" yang menggabungkan: piutang lewat tempo, kendala lebih dari 24 jam, klaim menunggu, resi terlambat. Pusat peringatan sudah ada sebagian; lengkapi dengan dua yang belum.

## Hal lintas peran
1. **Istilah menu:** "Arus", "Serah", "Pusat" tidak langsung jelas bagi orang baru. Pertimbangkan label "Barang masuk dan keluar", "Serah terima", "Lainnya".
2. **Lapor Kendala** sebaiknya bisa dari kartu resi oleh semua peran lapangan (Depo, Kurir, Sopir), bukan hanya gudang.
3. **Peran Dispatcher** disebut di riwayat pekerjaan, tetapi tidak ada peran dengan nama itu. **[TANYA]** Apakah dibutuhkan (penugasan jemput ke kurir), atau tugasnya dipegang CS/Kepala gudang?

## Usulan urutan pengerjaan
1. Menu Finance 8 menjadi 5 (murah, tanpa migrasi).
2. Akses lapor Kendala untuk Depo, Kurir, Sopir; kalkulator ongkir untuk CS; Cari untuk MV (perlu migrasi bila izin dijaga database).
3. Penugasan jemput ke kurir + daftar tugas kurir (perlu migrasi dan keputusan Dispatcher).
4. Gabung Dashboard Rekrutmen dengan Lamaran.
5. Layar "perlu keputusan hari ini" untuk Pemilik.
6. Pasang penghitung pemakaian halaman 2 sampai 4 minggu, lalu buang fitur berdasarkan angka.
