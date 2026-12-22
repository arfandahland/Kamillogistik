# Temuan: aturan dan fungsi yang tidak sinkron (alur depo, 21 Des 2026)

Hasil menelusuri alur PIC Depo dari kode dan fungsi database terbaru (bukan dari dokumen). Pembaruan 21 Des 2026: temuan 1, 2, 3, 4, 6, 7, 8, 9, 10 dan 13 sudah diperbaiki (migrasi 194 dan perubahan layar); temuan 5, 11 dan 12 dibangun di migrasi 195 (12 sebagian: kapasitas dihitung, pecah per koli belum). Tiap temuan punya usulan dan siapa yang memutuskan.

Tingkat: **Tinggi** = bisa merusak kontrol atau data nyata; **Sedang** = membingungkan atau bisa menimbulkan selisih; **Rendah** = istilah atau tampilan.

## Ringkasan

| No | Temuan | Tingkat | Keputusan |
|---|---|---|---|
| 1 | Kepala Operasional dan MV bisa memberangkatkan tanpa sortir dan kunci PIC | Tinggi | Pemilik |
| 2 | Tonase dan nama kapal curah tidak wajib sebelum Berlayar | Sedang | Pemilik |
| 3 | Di tujuan, "Semua lengkap" tanpa alasan; di asal, "Semua sesuai" wajib alasan | Tinggi | Pemilik |
| 4 | Kasir masih bisa menimpa nomor kontainer setelah PIC mengunci | Tinggi | Teknis |
| 5 | Perjalanan pelabuhan tujuan ke gudang tujuan tidak tercatat | Tinggi | Pemilik |
| 6 | Jenis PIC (Kontainer/Curah) hanya dicek saat "tiba", tidak saat bongkar | Sedang | Teknis |
| 7 | Surat jalan yang dicetak sebelum kunci memuat segel `AUTO-…` | Sedang | Teknis |
| 8 | Panduan awal PIC usang dan istilah "kurir" tersisa | Rendah | Teknis |
| 9 | Menu dan teks "Muat" dan "Barang akan tiba" tidak sesuai alur sekarang | Sedang | Teknis |
| 10 | Pemilihan PIC otomatis selalu orang pertama menurut abjad | Rendah | Pemilik |
| 11 | Bukti serah terima Driver ke PIC hanya "PIC menekan terima" | Rendah | Pemilik (sudah di catatan utang) |
| 13 | Kartu manifest masih bertuliskan "Menunggu gudang asal menyerahkan ke sopir" setelah PIC menerima | Rendah | Teknis |
| 12 | Kapasitas kontainer tidak dihitung, resi tidak bisa dipecah per koli | Sedang | Pemilik (sudah di catatan utang) |

---

## 1. Berangkat tanpa sortir dan kunci (Tinggi)

> **Status: SUDAH DIPERBAIKI (194): setelah manifest diserahkan ke PIC, hanya PIC yang menekan Berlayar; tombol Berangkat disembunyikan bagi Ops/MV.**

**Aturan yang tertulis:** sebelum Berlayar, PIC wajib menerima, mensortir semua barang, dan (kontainer) mengunci kontainer dengan nomor kontainer dan segel asli.

**Yang terjadi di kode:** `manifest_depart` menerima peran `KEPALA_OPS`, `MV`, dan `DEPO`. Pemeriksaan "sudah diterima PIC" dan "semua tersortir" hanya berlaku bila yang menekan adalah `DEPO`. Pemeriksaan kunci kontainer hanya berlaku bila PIC sudah menekan terima. Tombol berangkat juga tampil untuk Kepala Operasional di cabang asal dan untuk MV.

**Akibatnya:** manifest bisa berangkat dengan segel sementara `AUTO-…`, tanpa sortir, tanpa nomor kontainer asli.

**Sudah dibuktikan** di database uji (21 Des): Kepala Operasional Makassar memberangkatkan manifest curah yang belum diterima PIC, tanpa sortir dan tanpa tonase; hasilnya berhasil (`IN_TRANSIT`). Bila PIC sudah menekan terima, kunci kontainer ikut diperiksa untuk semua peran, tetapi sortir tetap hanya diperiksa untuk PIC.

**Usulan:** bila manifest sudah diserahkan ke PIC, hanya PIC yang boleh menekan Berlayar; Kepala Operasional dan MV hanya boleh bila belum ada PIC. Atau izinkan dengan alasan tertulis yang tercatat.

## 2. Tonase curah tidak wajib (Sedang)

> **Status: SUDAH DIPERBAIKI (194): Berlayar curah ditolak sebelum nama kapal dan tonase diisi.**

**Aturan:** keputusan 18 Des: PIC Curah menandai muatan dan jadwal; tugas di layar berbunyi "Isi tonase dan nama kapal, lalu sortir dan berangkatkan".

**Kode:** `manifest_depart` tidak memeriksa `tonase` maupun `kapalCurah`. Tombol Berlayar tetap jalan.

**Usulan:** wajibkan tonase dan nama kapal untuk `sj_tujuan = 'CURAH'` sebelum Berlayar (satu baris pemeriksaan, sama pola dengan kunci kontainer).

## 3. "Semua lengkap" di tujuan tanpa alasan (Tinggi)

> **Status: SUDAH DIPERBAIKI (194): Semua lengkap di tujuan wajib alasan 10 huruf bila ada barang belum dipindai.**

**Di asal:** "Semua sesuai" wajib alasan minimal 10 huruf, konfirmasi, dan masuk audit (migrasi 173).

**Di tujuan:** tombol hijau "Semua N barang lengkap dan baik" memanggil `manifest_accept_all` lalu `manifest_finish_unload` tanpa alasan dan tanpa memindai satu pun barang. Satu ketukan menandai semua diterima, termasuk barang yang sebenarnya tidak ada.

**Akibatnya:** selisih yang seharusnya terdeteksi di pelabuhan tujuan bisa lolos, dan barang tertinggal tidak pernah ditandai.

**Usulan:** samakan dengan di asal: alasan wajib bila tidak ada barang yang dipindai, atau syaratkan minimal sebagian dipindai (misalnya 10 persen atau satu per resi) sebelum tombol hijau aktif.

## 4. Kasir bisa menimpa nomor kontainer setelah dikunci (Tinggi)

> **Status: SUDAH DIPERBAIKI (194): nomor kontainer tidak bisa diubah setelah dikunci PIC.**

**Aturan:** setelah dikunci PIC, isi kontainer tidak bisa diubah; hanya PIC yang bisa membuka (alasan tertulis).

**Kode:** `manifest_unseal` memeriksa `kunciAt` (benar). Tetapi `manifest_update` (form "Data pengangkutan" Kasir) hanya memeriksa status `OPEN` atau `SEALED`, tidak memeriksa `kunciAt`. Kolom `container_no` bisa diganti Kasir setelah PIC mengunci, tanpa jejak alasan.

**Sudah dibuktikan** di database uji: setelah kunci, Kasir Makassar mengubah nomor kontainer dari `MSKU1234567` menjadi `XXXX9999999` dan berhasil.

**Usulan:** `manifest_update` menolak ubah nomor kontainer bila `kunciAt` terisi.

## 5. Pelabuhan tujuan ke gudang tujuan tidak tercatat (Tinggi)

> **Status: SUDAH DIBANGUN (195): setelah PIC selesai membongkar, Kepala Gudang tujuan menekan Barang sudah diterima gudang; tercatat nama dan waktu. Status resi tidak berubah (tetap di gudang tujuan), yang dicatat adalah penerimaan fisik.**

**Kondisi di Makassar (asal):** ada penugasan Driver dari gudang ke depo, surat jalan QR, dan PIC menerima.

**Kondisi di Jakarta (tujuan):** setelah PIC menyelesaikan bongkar, `manifest_finish_unload` langsung mengubah resi menjadi `AT_DEST_HUB` (di gudang tujuan) dan memberi tanggung jawab ke Kepala Gudang. Secara fisik barang masih di pelabuhan. Tidak ada driver, truk, foto, atau penerimaan Kepala Gudang untuk perjalanan pelabuhan ke gudang.

**Akibatnya:** bila barang hilang atau rusak di jalan itu, tidak ada pihak yang tercatat bertanggung jawab. Pelanggan melihat "di gudang" padahal belum.

**Usulan (pilih satu):**
- A. Tambah status "Diantar ke gudang" dengan driver ditugaskan dan Kepala Gudang menekan terima saat tiba (mirip alur asal).
- B. Biarkan seperti sekarang dan tulis tegas sebagai aturan: PIC tujuan bertanggung jawab sampai barang diterima fisik di gudang.

## 6. Jenis PIC hanya dicek saat tiba (Sedang)

> **Status: SUDAH DIPERBAIKI (194): jenis PIC dicek juga saat bongkar dan terima semua; daftar masuk disaring menurut jenis.**

`manifest_arrive` menolak PIC dengan jenis berbeda. `manifest_accept_all` dan `manifest_finish_unload` tidak memeriksa jenis, hanya cabang. Daftar Masuk (`depo_inbound`) menampilkan semua manifest menuju cabang tanpa menyaring jenis, jadi PIC Curah melihat manifest kontainer dan sebaliknya.

**Usulan:** saring daftar menurut jenis, dan pasang pemeriksaan jenis yang sama di bongkar.

## 7. Surat jalan membawa segel sementara (Sedang)

> **Status: SUDAH DIPERBAIKI: surat jalan menampilkan Menyusul (dikunci PIC) selama segel masih otomatis.**

`manifest_seal` mengisi segel `AUTO-<kode>` untuk kontainer. Setelah PIC mengunci, segel diganti nomor asli. Surat jalan yang sudah dicetak atau dikirim WA sebelum kunci tetap memuat `AUTO-…`, sehingga berbeda dengan fisik di tujuan.

**Usulan:** surat jalan menampilkan "Segel menyusul (dikunci PIC)" selama belum dikunci, dan cetak ulang otomatis setelah dikunci.

## 8. Panduan awal PIC dan istilah (Rendah)

> **Status: SUDAH DIPERBAIKI: panduan awal PIC ditulis ulang, istilah kurir diganti driver di teks tampilan, panduan sopir kontainer yang mati dihapus.**

- Panduan awal PIC (`lib/panduanAwal.ts`) masih menyebut tugas "memvalidasi fisik" dan tidak menyebut terima manifest, sortir, kunci kontainer, Berlayar, tiba, bongkar.
- Panduan awal Kepala Operasional menyebut "lihat kurir" di Armada. Panduan lama Sopir Kontainer (peran sudah digabung ke Driver, migrasi 133) masih ada.
- Label "Dijemput kurir" di form resi (`CaraMasukField`). Istilah resmi sudah "Driver".
- Website publik "Kurir kami" tidak diubah (sudah diberitahukan).

## 9. Menu "Muat" dan "Barang akan tiba" (Sedang)

> **Status: SUDAH DIPERBAIKI sebagian: keterangan halaman Barang akan tiba dijelaskan; judul tetap agar menu dan uji tidak berubah.**

- Halaman **Muat** ("Barang siap muat") masih menjelaskan "Cocokkan fisiknya saat dimuat ke kontainer", padahal muatan dibentuk Kasir dalam manifest dan PIC bekerja dari manifest. Kartu beranda "Lanjut muat… barang siap dimuat ke kontainer" mengarahkan ke konsep lama.
- Halaman **Barang akan tiba** juga memuat manifest yang akan DIBERANGKATKAN dari cabang asal (bagian "Diserahkan Kepala Operasional"), jadi namanya membingungkan PIC asal.

**Usulan:** ganti nama menjadi "Tugas manifest" (asal: terima dan sortir, tujuan: tiba dan bongkar), dan jadikan Muat hanya daftar informasi atau hapus.

## 10. PIC otomatis selalu yang pertama (Rendah)

> **Status: SUDAH DIPERBAIKI (194): PIC dengan manifest aktif paling sedikit dipilih lebih dulu.**

`ops_serah_manifest` dan `ops_tugaskan_driver` memilih PIC `ORDER BY full_name LIMIT 1` di cabang dan jenis yang cocok. Bila satu depo punya beberapa PIC, yang kebagian selalu orang yang sama. Fungsi sudah menerima parameter PIC tertentu, tetapi layar Kepala Operasional belum menyediakan pilihan.

**Usulan:** pilihan PIC di layar Kepala Operasional, atau pembagian bergilir.

## 11. Bukti serah terima Driver ke PIC (Rendah)

> **Status: SUDAH DIBANGUN (195): PIC wajib foto muatan atau catatan minimal 10 huruf saat menerima manifest dari Driver.**

Rencana 18 Des menyebut bukti serah terima dengan foto dan tanda tangan driver dan PIC (opsional). Yang ada: PIC menekan terima, tercatat waktu dan nama; driver yang ditugaskan tercatat di manifest tetapi tidak menekan apa pun. Tombol "Pindai manifest" di beranda Driver membuka pemindai umum tanpa fungsi serah terima.

## 12. Kapasitas kontainer dan pemecahan resi (Sedang)

> **Status: SEBAGIAN (195): ukuran kontainer (20, 40, 40HC) dipilih, muatan kg dan m3 dihitung dan diperingatkan bila melebihi. Per koli saat tiba sudah (199). BELUM: memecah satu resi per koli ke beberapa kontainer sebelum berlayar.**

Sudah dicatat sebagai utang disengaja: kapasitas kontainer (20 ft, 40 ft, 40 HC) tidak dihitung; pemindahan ke curah hanya per resi utuh. Untuk kiriman besar satu resi bisa lebih besar dari sisa kontainer, dan PIC tidak punya jalan lain selain memindahkan seluruh resi.

---

## 13. Teks "Dipegang" usang (Rendah)

> **Status: SUDAH DIPERBAIKI: kartu menampilkan nama PIC pemegang manifest.**

Di halaman manifest yang sudah diterima PIC, baris **Dipegang** masih berbunyi "Menunggu gudang asal menyerahkan ke sopir", karena `holder_user_id` kosong pada jalur PIC (terlihat di tangkapan layar uji). Usulan: tampilkan nama PIC dan driver yang ditugaskan.

---

## Urutan perbaikan yang disarankan

1. **Segera, tanpa mengubah alur bisnis:** nomor 4 (kunci kontainer vs Kasir), 6 (jenis PIC), 2 (tonase wajib), 8 dan 13 (teks). Semuanya kecil dan aman.
2. **Perlu keputusan Pemilik:** nomor 1, 3, 5.
3. **Nanti:** nomor 7, 9, 10, 11, 12.
