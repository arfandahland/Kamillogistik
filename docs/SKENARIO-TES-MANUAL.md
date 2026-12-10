# Skenario tes manual per peran (Des 2026)

Tujuan: memastikan alur tiap peran sudah sesuai arahan pemilik. Tes di aplikasi produksi dengan akun asli, memakai data uji (beri nama pengirim berawalan "UJI" supaya mudah dibersihkan). Cabang uji disarankan Jakarta (asal) dan Makassar (tujuan).

Cara memakai: kerjakan urut dari bagian 0, lalu tiap peran. Tiap langkah punya **Yang diharapkan**. Kalau hasilnya beda, catat nomor skenario (mis. K3), peran, halaman, dan tangkapan layar.

Aturan umum yang selalu berlaku:
- Pemilik hanya memantau. Pengelolaan akun ada di Super Admin.
- Kepala Cabang Jakarta setara pimpinan; Kepala Cabang Makassar dan Surabaya hanya melihat cabangnya sendiri dan tidak bisa mengubah apa pun.
- Staf gudang tidak punya akun. Yang menimbang adalah Kepala gudang.
- Admin Depo = PIC (jalur Kontainer atau Curah). Kurir = Driver.

## 0. Persiapan (Super Admin)

| No | Langkah | Yang diharapkan |
|---|---|---|
| P1 | Masuk sebagai Super Admin, buka Pengelolaan akun, buat akun: Kasir Jakarta, Kepala gudang Jakarta, Kepala Operasional Jakarta, PIC Kontainer Jakarta, PIC Curah Jakarta, Marketing, Kepala Cabang Makassar, Kepala Cabang Surabaya | Peran Kepala Operasional, PIC (Kontainer/Curah), dan Marketing ada di pilihan peran. Tidak ada peran "Staf gudang" aktif. |
| P2 | Pastikan tiap akun diberi cabang yang benar | Cabang tersimpan di profil |
| P3 | Semua orang ganti sandi pada login pertama | Sandi baru berlaku |

## 1. Kasir (Jakarta)

| No | Langkah | Yang diharapkan |
|---|---|---|
| K1 | Masuk, lihat menu bawah | Ada Beranda, Resi baru, Arus, Manifest, Pindai, Serah, dan Pusat. Tidak ada tombol Timbang. |
| K2 | Buka Resi baru. Ketik 2 huruf nama pengirim yang sudah pernah kirim lewat marketing tertentu, pilih dari daftar | Data pengirim terisi, dan pilihan Marketing ikut terpilih otomatis sesuai pelanggan itu. |
| K3 | Buat resi baru dengan pelanggan baru, pilih tujuan Makassar, isi barang, harga manual, simpan | Resi terbit dengan kode KML. Harga yang diketik Kasir dipakai. |
| K4 | Buka alamat /app/timbang langsung | Dialihkan kembali ke beranda (Kasir tidak boleh menimbang). |
| K5 | Buka kartu resi yang belum ditimbang | Tertulis bahwa penimbangan dilakukan Kepala gudang. Tidak ada tombol "Mulai menimbang". |
| K6 | Setelah Kepala gudang menimbang (skenario G2), buka kartu resi yang sama | Berat dan ukuran tampil, hanya untuk dilihat. |
| K7 | Coba batalkan resi uji | Resi berstatus dibatalkan. Tidak ada tombol hapus permanen. |
| K8 | Buka Pusat | Ada Tutup kas, Kendala, COD (hanya baca). Tidak ada Timbang. |

## 2. Kepala gudang (Jakarta)

| No | Langkah | Yang diharapkan |
|---|---|---|
| G1 | Masuk, lihat beranda | Daftar "Menunggu timbang" memuat resi K3. |
| G2 | Buka Timbang atau pindai barcode barang, isi berat dan ukuran dari catatan manual staf, simpan | Barang tercatat. Setelah semua barang ditimbang, resi menjadi "Sudah ditimbang". |
| G3 | Timbang satu resi di bawah berat minimal tagih | Berat tagih mengikuti aturan minimal. |
| G4 | Kembali ke akun Kasir, buka resi itu | Lihat K6. |
| G5 | Buka Pusat, cek menu | Tidak ada fitur keuangan atau pengelolaan akun. |

## 3. Kepala Operasional (Jakarta)

| No | Langkah | Yang diharapkan |
|---|---|---|
| O1 | Masuk | Langsung masuk halaman Tugas operasional. Menu hanya Tugas dan Akun. |
| O2 | Siapkan satu manifest berstatus disegel dengan tujuan surat jalan Kontainer, dan satu dengan Curah (dibuat Kasir) | Keduanya muncul di "Menunggu diserahkan". |
| O3 | Lihat kartu manifest Kontainer | Tertulis PIC yang cocok (PIC Kontainer Jakarta), terpilih otomatis. Tombol "Serahkan ke <nama PIC>". |
| O4 | Tekan tombol serah | Manifest pindah ke "Sudah diserahkan". Tidak diminta memilih PIC manual. |
| O5 | Ulangi untuk manifest Curah | PIC yang terpilih adalah PIC Curah, bukan PIC Kontainer. |
| O6 | Hapus akun PIC Curah (nonaktifkan), lalu coba serahkan manifest Curah baru | Muncul pesan jelas: belum ada PIC yang cocok, minta Super Admin menambah akun. Aktifkan kembali setelah tes. |
| O7 | Buka /app/baru dan /app/timbang | Dialihkan. Kepala Operasional tidak membuat resi atau menimbang. |

## 4. PIC / Admin Depo (Kontainer dan Curah)

| No | Langkah | Yang diharapkan |
|---|---|---|
| D1 | Masuk sebagai PIC Kontainer, buka Akan tiba | Ada bagian "Diserahkan Kepala Operasional" berisi manifest O4. |
| D2 | Masuk sebagai PIC Curah | Hanya melihat manifest Curah (O5), bukan manifest Kontainer. |
| D3 | Lakukan alur muat dan serah seperti biasa pada manifest itu | Status manifest berjalan normal. |
| D4 | Di kota tujuan (Makassar), masuk sebagai PIC Makassar | Alurnya sama: menerima, membongkar, dan menyerahkan. |

## 5. Driver (Kurir)

| No | Langkah | Yang diharapkan |
|---|---|---|
| R1 | Masuk, lihat menu | Label peran tertulis Driver. Menu Tugas dan Serah. |
| R2 | Setelah resi terbit (K3) dengan jemput, cek Tugas | Tugas jemput muncul otomatis. |
| R3 | Selesaikan tugas jemput dan serah | Status resi bergerak, tanpa langkah tambahan. |

## 6. Marketing

| No | Langkah | Yang diharapkan |
|---|---|---|
| M1 | Masuk, lihat menu | Penjualan, Prospek, Penawaran, Akun. |
| M2 | Buka Penjualan | Omzet, target, resi hari ini, daftar resi yang ditangani, kartu Peringkat bulan ini, dan kartu Komisi saya bulan ini. |
| M3 | Buka Prospek, tambah prospek "UJI Toko A" dengan nomor WhatsApp, simpan | Prospek tampil di daftar. Bagian "Prospek aktif" bertambah. |
| M4 | Ubah status jadi "Penawaran terkirim" dan isi tanggal hubungi lagi kemarin | Tertulis perlu ditindaklanjuti (terlambat). |
| M5 | Buka Penawaran, isi nomor 0812..., kota tujuan, perkiraan ongkos | Tombol "Kirim penawaran lewat WhatsApp" aktif, membuka WhatsApp dengan pesan siap kirim, nomor diawali 62. |
| M6 | Buka kalkulator ongkir dari halaman Penawaran | Terbuka di tab baru. Harga hanya estimasi. |
| M7 | Jika ada pelanggan dengan invoice belum lunas | Muncul "Tagihan pelanggan saya" dengan jumlah resi dan total per pelanggan. |
| M8 | Coba buka halaman Kasir (/app/baru) dan Aturan komisi (/app/marketing/komisi) | Dialihkan. Marketing tidak bisa membuat resi atau mengatur komisi. |
| M9 | Komisi saya (setelah komisi aktif, lihat bagian 9) | Menampilkan persen dan nilai komisi dari omzet bulan ini. Jika belum diatur: "belum diatur oleh pimpinan". |

## 7. Kepala Cabang

| No | Langkah | Yang diharapkan |
|---|---|---|
| C1 | Masuk sebagai Kepala Cabang Makassar | Menu: Beranda, Arus, Kendala, Marketing. Tidak ada Buat resi, Keuangan penuh, atau pengelolaan akun. |
| C2 | Lihat beranda | Angka hanya untuk Makassar (resi asal atau tujuan Makassar). Tidak ada data cabang lain. |
| C3 | Buka daftar resi dari beranda lalu kartu resi dari Jakarta ke Surabaya yang tidak melibatkan Makassar | Tidak terlihat. |
| C4 | Buka Kendala | Hanya kendala terbuka milik Makassar. Tidak ada tombol ubah status. |
| C5 | Buka Marketing, laporan | Terbuka. Tombol "Atur komisi marketing" ada tetapi saat dibuka dan disimpan, sistem menolak dengan pesan tidak berhak (khusus Jakarta). |
| C6 | Ulangi C1 sampai C4 untuk Kepala Cabang Surabaya | Hanya data Surabaya. |
| C7 | Masuk sebagai Kepala Cabang Jakarta | Dapat mengatur komisi marketing (lihat bagian 9). Tampilan berbeda dari Pemilik: tidak ada pantauan seluruh jaringan dan keputusan Pemilik. |

## 8. Pemilik, Super Admin, Finance

| No | Peran | Langkah | Yang diharapkan |
|---|---|---|---|
| W1 | Pemilik | Buka beranda | Pantauan seluruh jaringan. Tidak ada tombol ubah akun atau hapus resi. |
| W2 | Pemilik | Buka Aturan komisi marketing | Dapat mengatur persen komisi. |
| W3 | Super Admin | Hapus permanen satu resi uji | Hanya Super Admin yang punya aksi ini; riwayat audit tercatat. |
| W4 | Finance Pusat | Buka invoice resi K3 | Invoice terbit dan dikelola di Finance Pusat, bukan Kasir. |
| W5 | Finance Pusat | Cek Marketing laporan | Omzet per marketing sama dengan jumlah invoice resi mereka. |

## 9. Komisi marketing (setelah dideploy)

| No | Langkah | Yang diharapkan |
|---|---|---|
| X1 | Pemilik atau Kepala Cabang Jakarta: buka Marketing, laporan, tombol Atur komisi marketing | Daftar semua marketing aktif, kolom persen. |
| X2 | Isi 2,5 untuk satu marketing, simpan | Pesan "Komisi tersimpan". |
| X3 | Isi 150 | Ditolak: persen harus 0 sampai 100. |
| X4 | Masuk sebagai marketing tadi | Kartu Komisi saya bulan ini menampilkan 2,5% dari omzet bulan ini. Hitung manual: omzet × 2,5% harus sama. |
| X5 | Masuk sebagai Kepala Cabang Makassar atau Surabaya, buka halaman komisi dan coba simpan | Ditolak dengan pesan tidak berhak. |
| X6 | Marketing lain (persen belum diatur) | Tertulis belum diatur. |

## 10. Alur uji lintas peran (satu resi dari awal sampai akhir)

1. Marketing menambah prospek, mengirim penawaran WhatsApp. (M3, M5)
2. Kasir membuat resi untuk pelanggan itu; marketing terisi otomatis. (K2, K3)
3. Driver mengerjakan tugas jemput. (R2, R3)
4. Kepala gudang menimbang. (G2)
5. Kasir melihat hasil timbang dan menyegel manifest. (K6)
6. Kepala Operasional menyerahkan manifest ke PIC yang cocok. (O3, O4)
7. PIC memuat dan mengirim; di tujuan PIC Makassar menerima dan membongkar. (D3, D4)
8. Kepala Cabang Makassar melihat resi masuk di cabangnya. (C2)
9. Finance menagih invoice, resi lunas. (W4)
10. Marketing melihat omzet, peringkat, dan komisi bertambah. (M2, X4)

Hasil yang diharapkan: tidak ada langkah yang meminta pilihan manual yang seharusnya otomatis (PIC, marketing, tugas jemput, berat tagih).

## 11. Catatan hasil tes

| No skenario | Lulus / gagal | Catatan dan tangkapan layar |
|---|---|---|
| | | |
