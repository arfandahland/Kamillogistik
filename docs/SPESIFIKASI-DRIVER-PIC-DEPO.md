# Spesifikasi Driver dan PIC Depo (rancangan, menunggu persetujuan)

Keterangan status: **Ada** = sudah berjalan di aplikasi. **Ubah** = ada, perlu disesuaikan. **Baru** = belum ada.
Belum ada satu pun isi dokumen ini yang dikerjakan. Status diambil dari pembacaan kode, bukan uji lapangan.

## 0. Temuan yang perlu diketahui lebih dulu

| No | Temuan | Dampak |
|---|---|---|
| 1 | Pindai **Resi Induk** di Depo (sortir) menandai **semua koli** sekaligus. Di gudang tujuan, pindai tanpa sinyal juga menandai semua koli. | **Sudah diperbaiki** (migrasi 227): koli dihitung per tumpukan. |
| 2 | Antrean offline **membuang** data yang ditolak server setelah 5 kali coba, tanpa memberi tahu. | **Sudah diperbaiki**: data ditolak tetap tersimpan beserta alasannya. |
| 3 | Halaman petugas tidak disimpan di HP. Offline hanya berlaku untuk halaman yang sudah terbuka. | Driver tanpa sinyal tidak bisa membuka daftar tugas. |
| 4 | Driver bisa **mengambil sendiri** tugas jemput. | Bertentangan dengan aturan penugasan oleh Manajer Operasional. **Selesai (migrasi 229).** |
| 5 | Aplikasi masih **punya COD** (pilihan bayar di resi, halaman Setoran COD, gerbang bayar juga mati sejak migrasi 135). | Bertentangan dengan "tidak pernah ada COD". **Selesai (migrasi 228): COD ditutup dan barang belum lunas terkunci.** |
| 6 | Lokasi hanya terkirim bila Driver menekan tombol dan halaman tetap terbuka. | Belum otomatis. |

## 1. Driver

### 1.1 Alur

1. **Tugas dibuat** dari resi (jemput) atau manifest (antar). Status: menunggu penugasan.
2. **Manajer Operasional menugaskan** ke Driver, dengan melihat beban tiap Driver. (Ada untuk manifest; **Ubah** untuk jemput: hapus ambil sendiri.) **Jemput selesai (migrasi 229).**
3. **Cek lunas** saat menugaskan antar. Resi belum lunas tampil merah "BELUM LUNAS" dan tidak bisa ditugaskan. (Keduanya **Baru**: gerbang bayar saat ini **mati** sejak migrasi 135 atas keputusan pemilik, barang belum lunas hanya diberi tanda.) **Kunci belum lunas sudah berlaku (migrasi 228); penugasan oleh Manajer Operasional belum.**
4. Driver **menerima tugas**, atau menolak dengan alasan.
5. **Muat**: pindai Surat Jalan atau barang. Jumlah koli dihitung (bagian 3.3).
6. **Jemput**: isi Catat (barang, koli, foto). Kasir membuat resi dari catatan itu. **Antar**: status Dalam pengantaran.
7. **Serah**: foto, nama penerima, tanda tangan, kondisi. Bila gagal: alasan, foto, barang kembali ke gudang (**Baru** bila belum ada tombolnya).
8. **Selesai**: masuk Riwayat.

Barang rusak saat jemput atau serah: foto wajib, sama seperti di gudang (**Baru**, perlu persetujuan).

### 1.2 Pembayaran

- Barang hanya boleh dilepas bila lunas, atau pelanggan tempo (PKS) yang ditagih Finance.
- Penghapusan COD menyentuh resi lama. Resi COD yang masih berjalan harus diselesaikan dulu; baru pilihan COD ditutup untuk resi baru. Riwayatnya tetap disimpan. **Selesai (migrasi 228).**

### 1.3 Offline tanpa tabrakan data

Prinsip: HP mengirim **kejadian** ("saya serahkan resi X"), bukan menimpa data. Server yang memutuskan.

| Aturan | Cara kerja |
|---|---|
| Nomor unik per kejadian | Dibuat di HP. Dikirim dua kali tetap tercatat sekali. (**Ada** untuk bukti terima.) |
| Syarat keadaan | Kejadian membawa "status yang saya lihat". Bila status di server sudah beda, jadi **Konflik**. |
| Konflik tidak dibuang | Masuk daftar "Perlu ditinjau" Manajer Operasional beserta fotonya. (**Baru**) |
| Urutan | Kejadian satu resi dikirim berurutan. Bila yang pertama gagal, berikutnya menunggu. |
| Waktu | Simpan jam kejadian di HP dan jam diterima server. |
| Tidak hilang diam-diam | Data dihapus dari HP hanya setelah server menerima atau mencatatnya sebagai konflik. |
| Terlihat | Label di atas layar: "3 data belum terkirim". Keluar akun diberi peringatan bila masih ada. |

Contoh: Manajer Operasional memindahkan tugas ke Driver B saat Driver A tanpa sinyal, padahal A sudah menyerahkan barang. Bukti dari A tetap disimpan, tugas B ditahan, Manajer Operasional memutuskan.

Saat masih online, HP mengunduh daftar tugas hari itu (alamat, penerima, koli, status lunas) supaya bisa dibuka tanpa sinyal. Data dihapus saat keluar akun.

### 1.4 GPS otomatis

Aplikasi web **tidak bisa** mengirim lokasi saat layar mati atau aplikasi ditutup. Untuk permintaan "100% di latar belakang" perlu **aplikasi Android** (pembungkus aplikasi yang sekarang, dengan layanan lokasi).

- Driver memberi izin "Izinkan sepanjang waktu" **sekali** saat pemasangan. Setelah itu tanpa tombol.
- Android mewajibkan notifikasi tetap "Lokasi sedang dibagikan".
- Aktif hanya selama ada tugas atau jam dinas; berhenti sendiri setelahnya. Driver diberi tahu soal ini.
- Kirim tiap 60 detik; bila diam, cukup tiap 5 menit. Tanpa sinyal, titik disimpan lalu dikirim bersamaan.
- Perkiraan kuota di bawah 1 MB per hari. Baterai harus diukur di HP asli.
- iPhone butuh aplikasi iOS tersendiri.

### 1.5 Menu Driver

`Tugas` · `Serah` · **`Pindai`** (tengah) · `Catat` · `Riwayat`, dan `Akun` di pojok atas.

`Catat` belum ada di daftar Bapak tetapi perlu dipertahankan: dipakai saat menjemput barang, dan Kasir membuat resi darinya. Halaman Setoran COD ditutup bersama COD.

## 2. PIC Depo

Kontainer dan Curah memakai akun jenis berbeda (**Ada**). Daftar, menu, dan tombolnya dipisah penuh (**Ubah**).

### 2.1 PIC Depo Kontainer

1. **Akan tiba**: daftar Surat Jalan menuju depo (**Ada**).
2. **Terima**: pindai QR Surat Jalan dari Driver (**Ada**). Status pelacakan "Diterima PIC Depo Kontainer" (**Ubah**).
3. **Turunkan dan hitung**: pindai label koli, atau Resi Induk lalu hitung (bagian 3.3) (**Ubah**).
4. **Ukur dan timbang** barang umum (**Baru**: sekarang hanya gudang dan Kasir yang bisa).
5. **Masukkan ke kontainer**: pilih dari daftar kontainer tersedia (**Baru**; sekarang nomor diketik saat mengunci).
6. **Kunci**: nomor kontainer, segel, foto (**Ada**).
7. **Cetak** Resi Induk dan Lembar Verifikasi Muatan: nomor kontainer, segel, daftar resi, koli seharusnya dan diterima, selisih, tanda tangan (**Ubah/Baru**).

**Masuk langsung** (**Ada** sebagian): barang umum diukur; kendaraan dan alat berat tanpa ukur.

### 2.2 PIC Depo Kapal Curah

1. **Akan tiba** dan **Dialihkan dari kontainer** (**Baru** untuk daftar alihan).
2. **Terima**: pindai Surat Jalan. Status "Masuk di PIC Depo Kapal Curah" (**Ubah**).
3. **Data unit**: jenis, merek, nomor polisi atau rangka, kondisi.
4. **Foto wajib** (depan, belakang, samping, cacat). Foto yang boleh dilihat pelanggan di lacak resi (**Baru**). Nomor rangka, plat, dan wajah orang jangan tampil ke publik.
5. **Kapal dan tanggal muat** (**Ubah**: perlu dibuka untuk PIC Curah).
6. **Muat** dan cetak Lembar Verifikasi.

### 2.3 Tarif kendaraan (**Baru**)

Tabel tipe kendaraan dan harga per rute, dengan tanggal mulai berlaku. Diubah oleh Finance atau Super Admin. Harga **dikunci** pada resi saat dibuat, jadi perubahan daftar harga tidak mengubah resi lama. Aturan "Kasir menentukan harga sendiri" tetap: daftar ini menjadi harga awal yang boleh diubah, kecuali Bapak ingin dikunci.

### 2.4 Menu

| PIC Depo Kontainer | PIC Depo Kapal Curah |
|---|---|
| Akan tiba | Akan tiba |
| Kontainer (isi, kunci, cetak) | Muatan kapal (unit, foto, muat, cetak) |
| **Pindai** (tengah) | **Pindai** (tengah) |
| Masuk langsung | Masuk langsung |
| Kapal | Kapal |

## 3. Solusi tiga tantangan

### 3.1 Tabrakan data offline
Lihat 1.3.

### 3.2 Pindah dari Kontainer ke Kapal Curah

Dasarnya sudah **Ada**: PIC Kontainer bisa memindahkan **satu resi utuh** sebelum kontainer dikunci. Penyempurnaan:

| Keadaan | Aturan |
|---|---|
| Belum dikunci | Pilih resi, **Alihkan ke Curah**, alasan wajib, foto bila karena kondisi. |
| Sudah dikunci, belum berlayar | Buka kunci (alasan wajib, **Ada**), alihkan, kunci ulang. |
| Sudah berlayar | Tidak bisa. Dicatat sebagai kendala. |

Sesudah dialihkan (**Baru**): muncul di daftar PIC Curah; PIC Curah **wajib memindai** saat fisik diterima (sebelum itu berstatus "dalam pemindahan", tanggung jawab masih PIC Kontainer); Manajer Operasional diberi tahu; tagihan ditandai "cek tarif" tanpa diubah otomatis; riwayat tampil di pelacakan.

Memindah **sebagian koli** tidak disarankan (satu resi jadi di dua kapal). Bila memang sering terjadi, resi dipecah jadi dua anak resi dengan induk yang sama.

### 3.3 500 koli tanpa barcode satuan

Saat Resi Induk dipindai, layar menampilkan pengirim, penerima, isi, dan total 500 koli. Lalu:

1. **Hitung per tumpukan.** Ketik jumlah tiap palet (mis. 50) lalu Tambah. Layar menampilkan "350 dari 500, kurang 150".
2. **Kolom mulai dari kosong**, bukan terisi 500, supaya tidak asal tekan setuju.
3. **Selesai** hanya bila jumlahnya pas, atau dengan "Ada selisih": jumlah kurang atau lebih, alasan, foto wajib.
4. Riwayat tiap tambahan disimpan (siapa, kapan, berapa). Bisa dibatalkan sebelum selesai.
5. Foto tumpukan minimal satu untuk resi besar.
6. Jalan di HP tanpa sinyal, dan yang dikirim adalah **angkanya**.

Pindai Resi Induk tidak lagi otomatis menandai semua koli di Depo, gudang tujuan, maupun antrean offline.

## 4. Urutan pengerjaan yang disarankan

1. Temuan 1 dan 2 (hitungan koli dan data offline yang terbuang).
2. Penugasan hanya oleh Manajer Operasional, peringatan belum lunas, penutupan COD.
3. PIC Depo: hitung per tumpukan, ukur di depo, pemisahan menu, alihan ke curah, cetakan. **Selesai (migrasi 227 dan 230), kecuali pilih kontainer dari daftar.**
4. Tarif kendaraan dan foto untuk pelanggan. **Selesai (migrasi 231 dan 232).** Foto wajib untuk unit kendaraan belum dipaksakan.
5. Offline penuh, lalu aplikasi Android untuk GPS.

## 5. Keputusan yang dibutuhkan

1. **COD ditutup?** Sebelumnya (22 Des) COD diperluas ke semua tujuan armada Kamil; catatan baru menyebut tidak pernah ada COD. **Diputuskan: ditutup (migrasi 228).**
2. **Android**: **Diputuskan: semua Driver memakai Android (folder `android/`, migrasi 233).**
3. **Jemput**: benar tidak boleh lagi diambil sendiri oleh Driver?
4. **Tarif kendaraan**: **Diputuskan: harga awal, boleh diubah Kasir (migrasi 231).**
5. **Sebagian koli** pernah perlu dipindah ke curah?
