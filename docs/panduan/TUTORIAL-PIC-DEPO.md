# Tutorial PIC Depo: Kapal Kontainer dan Kapal Curah

Contoh perjalanan: **Makassar → Jakarta**. Disusun dari kode aplikasi (21 Des 2026). Nomor adegan (A1, C4, F3, dst.) sama dengan `NARASI-PENGISI-SUARA.md`, jadi video dan tutorial tertulis bisa dicocokkan.

Peran di aplikasi: **PIC (Admin Depo)**. Penanda jenis ada di profil karyawan: `KONTAINER` atau `CURAH`. Menu bawah PIC: Beranda, Masuk, Pindai (tengah), Muat, Pusat. Halaman "Langsung" dibuka dari kartu di beranda.

## 1. Peta alur dari awal sampai akhir

| No | Siapa | Di mana | Hasil di sistem |
|---|---|---|---|
| 1 | Kasir Makassar | Buat resi, pilih **Jenis kapal** (kontainer atau curah) | Resi `CREATED` |
| 2 | Kepala Gudang Makassar | Pindai, timbang, ukur, QC, tempatkan | Resi `SORTED_INVOICED` (stok siap muat) |
| 3 | Kasir Makassar | Manifest → "Buat manifest dan masukkan semua", ikat jadwal kapal, segel | Manifest `SEALED`, resi `LOADED`. Kontainer: segel sementara `AUTO-…`. Curah: tanpa segel |
| 4 | Kepala Operasional Makassar | Tugas → Serahkan ke PIC; Tugaskan driver | PIC dan driver tercatat di manifest |
| 5 | Driver Makassar | Beranda → "Manifest ditugaskan kepada Anda"; membawa surat jalan QR ke depo | Belum ada langkah di sistem |
| 6 | **PIC asal** | Pindai QR → Terima → Sortir → (Kontainer: Kunci / Curah: tonase) → Berlayar | Manifest `IN_TRANSIT`, resi `IN_TRANSIT_SEA` |
| 7 | **PIC tujuan Jakarta** | Manifest → "Kapal sudah sandar di Jakarta" | Manifest `ARRIVED`, resi `ARRIVED_DEST_PORT` |
| 8 | **PIC tujuan Jakarta** | Bongkar dan cocokkan | Manifest `UNLOADED`, resi lengkap `AT_DEST_HUB`, resi kurang "Barang tertinggal" |
| 9 | Kepala Gudang Jakarta | Penempatan dan QC, bayar tujuan bila perlu, "Serahkan semua ke driver" | Resi diserahkan ke driver, driver menerima di Serah terima |
| 10 | Driver Jakarta | Antar, foto penerima, tanda tangan | Resi `DELIVERED` |

Kamu bertugas di nomor 6, 7, dan 8.

## 2. Sebelum mulai: yang harus siap

- Akun PIC aktif, jenis `KONTAINER` atau `CURAH` sudah diatur (Super Admin). PIC hanya mengerjakan manifest dengan jenis yang sama.
- HP dengan kamera dan sinyal. Pindai bongkar tersimpan di HP bila sinyal hilang.
- Absen QR cabang dan selfie sudah dilakukan hari itu.

## 3. Modul C: PIC Kontainer di cabang asal (Makassar)

### C1. Temukan manifest
- Beranda → kartu **Siap dikirim dari Kepala Operasional**, atau menu **Masuk** → bagian **Diserahkan Kepala Operasional**.
- Tombol besar di atas beranda: **Terima manifest KODE**.

### C2. Pindai surat jalan
1. Menu **Pindai** (tengah) atau tombol **Pindai surat jalan dari driver** di halaman Muat.
2. Arahkan kamera ke QR di HP driver. Halaman manifest terbuka dengan status dan jumlah barang tersortir.
3. Cocokkan kota tujuan, jumlah resi, jumlah barang, dan tulisan **Serahkan ke PIC Kontainer**.

### C3. Terima
- Ambil **foto muatan dari Driver**, atau tulis catatan (minimal 10 huruf, misalnya nama Driver dan kondisi segel). Salah satunya wajib.
- Tekan **Ya, manifest sudah saya terima** setelah segel dan jumlah diperiksa.
- Hasil: `pic_diterima_at` terisi. Tanggung jawab pindah ke kamu. Dicatat di riwayat.
- Syarat: manifest harus diserahkan kepadamu (oleh Kepala Operasional) dan berstatus `SEALED`.

### C4. Sortir
1. Kartu **Sortir sesuai surat jalan**: "Tersortir X dari Y barang".
2. Pindai barcode barang (atau kode resi untuk semua barang di resi itu), lalu **Catat**.
3. Barang tidak ada di manifest: ditolak dengan pesan merah, masuk daftar **Barang di luar manifest**, Kepala Operasional dan Pemilik diberi tahu. Barang tetap boleh diangkut.
4. Tidak bisa pindai satu-satu: **Tidak bisa dipindai satu per satu?** → isi alasan (minimal 10 huruf) → **Semua sesuai, sudah saya periksa** → konfirmasi. Alasan dan jumlah yang tidak dipindai masuk audit.

### C5. Muat ke kontainer
- Aplikasi mencatat isi manifest, bukan posisi di dalam kontainer. Total m³ dan kg ada di bagian atas halaman manifest.
- Kapasitas kontainer tidak dihitung aplikasi. PIC menilai sendiri kapan penuh.

### C6. Kontainer penuh
1. Buka **Kontainer penuh? Pindahkan resi ke kapal curah** (muncul bila manifest punya lebih dari satu resi).
2. Pilih resi, catatan boleh kosong, **Pindahkan ke kapal curah**, konfirmasi.
3. Hasil: resi keluar dari manifest, kembali ke stok siap muat Kasir dengan jenis kapal curah. Kasir memasukkannya ke manifest curah.
4. Batasan: satu resi utuh (tidak bisa sebagian koli); hanya sebelum kunci; manifest tidak boleh jadi kosong.

### C7. Kunci kontainer
1. Kartu **Kunci kontainer**.
2. **Nomor kontainer** 4 sampai 20 karakter (contoh MSKU1234567).
3. **Nomor segel** asli (3 sampai 40 karakter). Awalan `AUTO-` ditolak.
4. **Foto segel** boleh dilewati, disarankan difoto.
5. **Kunci kontainer**. Hasil: nomor kontainer dan segel manifest diganti dengan data asli, Kasir tidak bisa membuka segel di sistem.
6. Koreksi: **Isi kontainer perlu dikoreksi? Buka kunci** → alasan minimal 10 huruf → konfirmasi → koreksi → kunci ulang.

### C8. Berlayar
1. Kartu **Berlayar**.
2. Bila manifest terikat jadwal kapal: nama kapal, berangkat, dan perkiraan tiba otomatis. Bila tidak: isi nama kapal, berangkat, dan tiba.
3. Kotak merah **Periksa dulu sebelum berangkat** (resi belum lunas, belum ditagih, biaya manifest kosong): baca, lalu centang persetujuan bila boleh lanjut.
4. **Kapal sudah berangkat**. Hasil: manifest `IN_TRANSIT`, semua resi `IN_TRANSIT_SEA`. Bila tidak ada perkiraan tiba, sistem mengisi otomatis 5 sampai 10 hari.

**Penolakan yang mungkin muncul (pesan asli sistem):**

| Pesan | Artinya |
|---|---|
| Terima manifest dari Driver dulu (sortir sesuai surat jalan), baru tekan Berlayar. | Belum menekan terima |
| Sortir dulu semua barang sesuai surat jalan (pindai atau tekan Semua sesuai), baru Berlayar. | Masih ada barang belum disortir |
| Kunci kontainer dulu: isi nomor kontainer dan nomor segel asli… | Kontainer belum dikunci |
| Manifest masih menunggu konfirmasi terima dari … | Ada serah terima yang menggantung |
| PERINGATAN: ada resi yang belum lunas atau belum ditagih… | Centang persetujuan |

## 4. Modul D: PIC Curah di cabang asal (Makassar)

1. **Pindai** QR surat jalan, pastikan tertulis **Serahkan ke PIC Curah**.
2. **Terima** (sama dengan C3) dan **Sortir** (sama dengan C4).
3. Kartu **Tonase dan nama kapal**: isi **Nama kapal** (2 sampai 80 huruf) dan **Tonase (ton)** (lebih dari 0, boleh pakai koma). **Simpan tonase dan kapal**. Bisa diisi saat `SEALED` atau `IN_TRANSIT`.
4. **Berlayar** (sama dengan C8). Tidak ada nomor kontainer dan tidak ada segel.
5. Catatan: aplikasi belum memaksa tonase terisi sebelum Berlayar.

## 5. Modul E: Barang langsung dan masalah

### E1. Barang langsung ke depo (menu Langsung)
1. **Catat barang yang datang**.
2. Isi nama dan WhatsApp pengirim, nama dan WhatsApp penerima, kota tujuan, barang, jumlah koli, perkiraan berat.
3. **Gelombang**: kelompok koli berukuran sama (nama, koli, P, L, T). Aplikasi menghitung m³ dan berat volume.
4. **Nomor kontainer atau nama curah** (wajib), kode atau nama PT (wajib untuk PIC Kontainer), tanda barang berbahaya, **foto fisik barang** (wajib).
5. **Simpan dan teruskan ke Kasir**. Kasir membuat resi di halaman Dari depo. PIC tidak membuat resi dan tidak menentukan harga.

### E2. Barang di luar manifest
- Muncul otomatis saat sortir. Tidak perlu tindakan lain. Kepala Operasional menutup laporan dengan catatan tindak lanjut.

### E3. Kurang atau berlebih
- Halaman manifest → panel **Rekonsiliasi fisik** → pilih **Kurang** (catatan detail wajib) atau **Berlebih** → simpan. Kasir atau Kepala Gudang menutup kasusnya.

## 6. Modul F: PIC tujuan, bongkar di Jakarta

### F1. Lihat yang akan tiba
- Menu **Masuk** (judul halaman "Barang akan tiba"). Setiap baris: kode, status, asal → tujuan, moda, resi, koli, Kontainer, Segel, Voyage, perkiraan tiba.

### F2. Tandai tiba
1. Cek fisik: nomor kontainer dan segel sama dengan layar, segel utuh.
2. Buka manifest → **Sudah tiba?** → **Kapal sudah sandar di Jakarta**.
3. Hasil: manifest `ARRIVED`, resi `ARRIVED_DEST_PORT`.
4. Syarat sistem: PIC tujuan di cabang tujuan, dan jenis PIC sama dengan jenis manifest.

### F3. Bongkar, semua lengkap
- Kartu **Bongkar dan cocokkan** → tombol hijau **Semua N barang lengkap dan baik**.
- Hasil: semua barang ditandai diterima, manifest `UNLOADED`, resi `AT_DEST_HUB`, tanggung jawab ke Kepala Gudang tujuan. Atas nama PIC, lengkap dengan waktu.

### F4. Bongkar, ada yang kurang atau rusak
1. Buka **Ada yang kurang atau rusak? Cocokkan satu per satu**.
2. Pindai label tiap barang yang turun. Bar progres bertambah. Antrean tersimpan di HP bila sinyal hilang.
3. Isi **Catatan selisih** (wajib bila jumlah kurang), lalu **Selesaikan dengan selisih (N barang kurang)**.
4. Hasil: resi lengkap `AT_DEST_HUB`. Resi kurang diberi tanda **Barang tertinggal**, peringatan prioritas dikirim ke cabang asal untuk dijadwalkan ulang tanpa resi baru. Kasus selisih terbuka untuk Kepala Gudang.

### F5. Barang rusak
- Foto kerusakan, lalu catat di resi sebagai kendala (panel Kendala di halaman resi).

## 7. Modul G: setelah dibongkar

- **Kepala Gudang Jakarta**: Penempatan dan QC (satu gudang aktif: otomatis; dua gudang: dipilih Kepala Gudang). Barang untuk kota lain ditandai transit (tunggu distribusi, atau Terusan via armada sendiri atau mitra ekspedisi).
- **Admin Keuangan Cabang**: resi bayar tujuan terkunci sampai pembayaran divalidasi.
- **Kepala Gudang**: halaman manifest → **Serahkan semua ke driver** (satu driver per manifest). Driver menerima di **Serah terima**.
- **Driver Jakarta**: antar, foto penerima, tanda tangan penerima wajib.

## 8. Tabel hak akses ringkas PIC

| Boleh | Tidak boleh |
|---|---|
| Terima manifest yang diserahkan kepadanya | Membuat atau mengubah resi dan harga |
| Sortir, kunci, buka kunci kontainer (dengan alasan) | Membuat manifest atau menyegelnya (tugas Kasir) |
| Pindah resi ke kapal curah sebelum kunci | Memecah satu resi ke dua manifest |
| Isi tonase dan nama kapal (curah) | Menyerahkan manifest ke PIC lain (tugas Kepala Operasional) |
| Tandai tiba dan bongkar di cabang tujuan | Mengubah tagihan atau invoice |
| Catat barang langsung | Melihat nomor HP dan alamat jalan lengkap (disamarkan) |

## 9. Masalah umum

| Gejala | Penyebab | Solusi |
|---|---|---|
| Manifest tidak muncul di beranda | Belum diserahkan Kepala Operasional, atau jenis PIC tidak cocok (Kontainer vs Curah) | Minta Kepala Operasional menyerahkan; cek jenis akun |
| "Manifest ini tidak diserahkan kepada Anda." | Manifest milik PIC lain | Hubungi Kepala Operasional |
| Tombol Berlayar ditolak | Salah satu syarat C8 belum | Baca pesan merah |
| "Isi nomor segel asli kontainer (bukan nomor otomatis)." | Memakai nomor `AUTO-…` | Isi nomor dari segel fisik |
| Barang di luar manifest | Barang masuk ke muatan yang salah | Biarkan tercatat; Kepala Operasional menindaklanjuti |
| "Manifest ini untuk PIC …" saat tandai tiba | Jenis PIC berbeda dari jenis manifest | Serahkan ke PIC jenis yang benar |
| Kamera tidak tersedia | Izin kamera ditolak di peramban | Izinkan kamera, atau ketik kode manual |


## Tambahan (migrasi 195)
- **Kapasitas kontainer:** di halaman manifest PIC Kontainer melihat kartu Muatan kontainer (kg dan m³ dibanding kapasitas). Pilih ukuran 20, 40, atau 40HC. Bila melebihi, pindahkan resi utuh ke kapal curah. Satu resi belum bisa dipecah per koli.
- **Setelah bongkar di pelabuhan tujuan:** PIC selesai tugasnya, tetapi barang baru dianggap sampai setelah Kepala Gudang tujuan menekan *Barang sudah diterima gudang*. Sampai itu, tanggung jawab barang masih di PIC.
