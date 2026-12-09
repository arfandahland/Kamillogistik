# Prompt Google Stitch: perbaikan tampilan Kamil Logistik Express

Salin semua teks di bawah garis ini ke Stitch. Bila Stitch membatasi panjang, kirim per bagian (A = umum, B = halaman publik, C = halaman petugas per peran, D = halaman khusus tautan) dan mulai tiap bagian dengan bagian A.

---

## A. KONTEKS, GAYA, DAN ATURAN UMUM

Rancang ulang tampilan (UI/UX) seluruh aplikasi **Kamil Logistik Express**, perusahaan ekspedisi barang antarpulau Indonesia (darat + laut: kapal curah dan kapal kargo kontainer). Bahasa antarmuka: **Bahasa Indonesia**. Hasilkan SEMUA layar di bawah, dalam dua ukuran: **HP 390 px** (utama; petugas memakai HP di lapangan) dan **komputer 1440 px**. Jangan mengubah fitur, isi, atau nama menu; yang diperbaiki adalah tata letak, hierarki visual, kerapian, dan keterbacaan.

### A1. Isi aplikasi
Aplikasi punya tiga bagian:
1. **Website publik** (calon pelanggan): beranda, layanan, cek ongkir, lacak resi, jemput barang, klaim, mitra, karir, panduan, kontak.
2. **Aplikasi petugas `/app`** (login, 18 peran): kasir membuat resi, gudang menimbang dan menyortir, depo memuat kapal, kurir mengantar, finance menagih, kepala cabang dan pemilik memantau, marketing melihat penjualan.
3. **Halaman bertautan khusus** tanpa login biasa: portal pelanggan korporat, halaman vendor, invoice, absen QR.

### A2. Tema (WAJIB, jangan menambah warna di luar daftar ini)
**Tema Malam Kamil** untuk aplikasi petugas: gelap bergradien teal dari warna logo, kartu kaca (glassmorphism halus), menu bawah melayang.
- Latar: gradien `#0d5246` ke `#062c26` (lebih terang dan segar), dasar `#031a16`/`#0a3a32`.
- Kartu kaca: `#0b2b25` semi transparan + sorot putih 4–8%, garis tipis `rgba(190,245,232,.14)`, sudut 16–22 px, bayangan lembut.
- Teks: utama `#eafaf6`, redup `#9bc4bb`.
- Warna utama (aksi): **aqua/teal** `#36d1b0`, tombol utama gradien `#34e0ba` ke `#1aa88c` dengan cahaya lembut.
- Peringatan saja: **oranye** `#f28c28` (terang `#ffbf5e`); kuning `#ffd23f`.
- Status semantik (selalu dipakai konsisten, dengan titik kecil di depan label "pill"):
  - Selesai/lunas = **zamrud** (hijau)
  - Dalam perjalanan = **cyan**
  - Tiba/menunggu = **kuning**
  - Tertahan/belum lunas/bahaya = **mawar** (merah muda tua)
- Website publik memakai mode terang segar: latar `#f2f9f7`, kartu putih, teks `#0c2924`, teal `#1d8a76`/`#0b4d42`, tombol ajakan (CTA) oranye `#f28c28`. Tetap hanya warna dari daftar.
- Font: sans-serif modern (mis. Inter/Plus Jakarta Sans). **Semua angka penting (nomor resi, kg, rupiah, tanggal) memakai font monospace tabular** agar rata dan mudah dibandingkan.
- Ikon garis tipis seragam (gaya outline); satu ide per bagian; tepi kiri dan kanan konten sejajar; kolom seimbang.

### A3. Komponen standar (pakai ulang di semua layar)
- **Header petugas**: logo kecil kiri, judul halaman, ikon pencarian (hanya muncul untuk peran yang boleh mencari), ikon akun/lonceng.
- **Menu bawah melayang** (HP): maksimal 7 tombol, **satu fungsi per tombol**, ikon + label pendek, tombol tengah **Pindai** (kamera/QR) lebih besar dan menonjol (aqua, bercahaya). Menu bawah berubah menurut peran (lihat bagian C). Bila tombol lebih dari 7, sisanya masuk tombol **Pusat** (lembar menu penuh, dikelompokkan, dengan kotak cari).
- **Komputer**: menu bawah berubah menjadi bilah samping kiri (ikon + label), konten maksimal 1200 px di tengah.
- **Kartu angka (StatRow)**: baris 2–4 kartu kecil, tiap kartu = label kecil, angka besar monospace, selisih/keterangan kecil. Statistik tampil sebagai kartu atau grafik (bukan dropdown).
- **Daftar standar** (dipakai hampir semua halaman daftar): kotak cari, chip filter status, rentang tanggal, daftar (tabel di komputer, **kartu bertumpuk di HP** dengan label di tiap baris), paginasi "Sebelumnya / Halaman 2 dari 9 / Berikutnya", keadaan kosong yang ramah (ikon + satu kalimat + tombol).
- **Kartu "Perlu ditindak"**: satu baris peringatan di beranda (oranye) berisi tautan ke kendala/kiriman yang menunggu.
- **Pill status** (titik + teks), **bilah kemajuan** (progress bar teal), **tombol**: utama (aqua), sekunder (garis), bahaya (mawar), peringatan (oranye). Area sentuh minimal 44 px.
- **Form**: label di atas kolom, satu kolom di HP, dua kolom di komputer, pengelompokan dengan judul bagian, tombol aksi tetap di bawah (sticky) di HP, pesan galat jelas di bawah kolom.
- **Modal/lembar bawah** (bottom sheet) untuk konfirmasi dan pilihan, bukan halaman baru.
- **Pilihan penerima (serah)**: tombol satu ketukan "Serahkan barang ke {Nama} ({Peran})"; pilihan lain disembunyikan di bagian lipat "Pilih orang lain". Hindari dropdown panjang; pakai pencarian atau tombol.
- Aksesibilitas: kontras AA, fokus terlihat, teks minimal 14 px (angka 16 px), tidak mengandalkan warna saja (pill selalu punya teks).

### A4. Prinsip
Sederhana dan cepat: petugas lapangan, satu tangan, cahaya terik. Kurangi dropdown dan langkah; tindakan utama satu ketukan. Jangan membuat kartu yang saling mengulang informasi. Halaman terlalu padat dipecah dengan tab atau bagian lipat.

---

## B. WEBSITE PUBLIK (mode terang, bernuansa teal + oranye CTA)

Header: logo, menu (Layanan, Cek Ongkir, Lacak, Jadwal, Mitra, Panduan, Kontak), tombol "Masuk Petugas" kecil, tombol CTA "Jemput Barang". HP: menu hamburger + bilah CTA tetap di bawah. Footer: kolom Layanan, Perusahaan, Bantuan, kontak, tautan hukum, hak cipta.

1. **Beranda `/`**: hero dengan judul layanan, kotak lacak resi besar (input nomor resi + tombol), kalkulator ongkir mini (asal, tujuan, berat), 3 angka kepercayaan, bagian layanan (kartu: kapal curah, kontainer, darat, jemput), cara kerja 4 langkah, jaringan kota (peta sederhana), testimoni, FAQ, ajakan akhir.
2. **Layanan `/layanan`** (daftar kartu) dan **detail `/layanan/[slug]`**: gambaran, keunggulan, cara pesan, estimasi waktu, tombol CTA, FAQ.
3. **Cek ongkir `/ongkir`**: form asal/tujuan/berat/jenis, hasil estimasi dalam kartu besar (rupiah monospace), catatan bahwa harga hanya estimasi, tombol "Pesan jemput".
4. **Alat berat volumetrik `/alat/berat-volumetrik`**: input panjang/lebar/tinggi, hasil berat volume vs berat nyata.
5. **Lacak `/lacak`** dan **hasil `/lacak/[resi]`**: kotak resi; hasil berupa ringkasan (asal→tujuan, status pill) + **linimasa vertikal** tahap kiriman (diterima, di gudang, dimuat, di laut, tiba, diantar) dengan tanggal dan lokasi; keadaan "resi tidak ditemukan".
6. **Jemput `/jemput`**: form permintaan jemput (nama, telepon, alamat, jenis barang, perkiraan berat, foto opsional) + konfirmasi sukses.
7. **Jadwal `/jadwal`**: tabel/kartu jadwal keberangkatan kapal per rute dengan filter kota.
8. **Ekspedisi `/ekspedisi`**: daftar kota/rute dan armada yang dilayani.
9. **Klaim `/klaim`**: form klaim kerusakan/kehilangan (nomor resi, kronologi, unggah foto) + langkah proses.
10. **Mitra `/mitra`**: ajakan jadi mitra/agen, syarat, form pendaftaran calon mitra.
11. **Karir `/karir`**: daftar lowongan (kartu) + form lamaran.
12. **Panduan `/panduan`** (kumpulan artikel, kartu + cari) dan **artikel `/panduan/[slug]`** (tipografi baca nyaman, daftar isi).
13. **Tentang `/tentang`**, **Kontak `/kontak`** (form + peta + jam kerja), **Peta situs `/peta-situs`**, **Syarat `/syarat`**, **Kebijakan privasi `/kebijakan-privasi`**, halaman konten dinamis **`/[slug]`**.
14. **Testimoni `/testimoni`**: form ulasan dan daftar ulasan.
15. **Offline `/offline`** dan **404/galat**: ilustrasi sederhana, tombol kembali.

---

## C. APLIKASI PETUGAS `/app` (Tema Malam Kamil)

### C0. Halaman bersama semua peran
1. **Masuk `/masuk`**: kartu kaca di tengah, logo, kolom email/ID + sandi, tombol aqua, tautan lupa sandi, pesan galat.
2. **Beranda `/app`**: sapaan + nama + label peran, kartu **Perlu ditindak** (satu baris), kartu angka khas peran, pintasan 4–6 aksi besar, daftar aktivitas terbaru. Isi beranda berbeda per peran (lihat tiap peran).
3. **Pindai `/app/pindai`**: tampilan kamera penuh dengan bingkai pemindai QR/barcode, tombol senter, input manual nomor resi, hasil langsung membuka resi.
4. **Cari `/app/cari`**: satu kolom cari besar, hasil dikelompokkan (resi, pelanggan, manifest).
5. **Detail resi `/app/resi/[id]`**: kepala (nomor resi monospace, pill status, asal→tujuan), kartu pengirim/penerima, rincian barang (jumlah, berat, ukuran), harga & pembayaran, **linimasa tahap**, **pemegang saat ini**, tombol aksi menurut peran (tombol serah satu ketukan, timbang, bayar, batalkan), bagian lipat riwayat. Halaman anak: **cetak label `/cetak`** (label thermal, QR besar) dan **bukti terima (POD) `/pod`** (foto, tanda tangan, waktu).
6. **Pusat `/app/pusat`**: lembar menu penuh peran, dikelompokkan dengan judul bagian, kotak cari menu, kartu menu berikon.
7. **Akun `/app/akun`**: profil, ganti sandi (`/app/sandi`), keluar; **Kelola `/app/kelola`**: kumpulan pengaturan per peran.
8. **Absen QR `/app/absen/qr`** dan **tinjau absen `/app/absen/tinjau`** (HRD/Finance/Pemilik): QR besar untuk dicetak per cabang; daftar absen yang perlu ditinjau dengan foto dan lokasi.
9. **Daftar semua resi `/app/semua`** (Pemilik/Super Admin): Daftar standar dengan filter status.
10. **Manifest `/app/manifest`** (daftar + filter tanggal + paginasi), **buat `/manifest/baru`**, **jadwal `/manifest/jadwal`**, **detail `/manifest/[id]`** (daftar resi dalam manifest, serah-terima), **cetak `/cetak`**, **surat jalan `/surat-jalan`**, **berita acara `/berita-acara`**.
11. **Kendala `/app/kendala`**, **Terlambat `/app/terlambat`**, **Tindak lanjut `/app/tindak-lanjut`**: Daftar standar berisi kartu masalah (pill tertahan, lama tertunda, tombol tindakan).
12. **Arus `/app/arus`**: grafik arus barang (bar/garis) per tahap dan cabang + tabel.
13. **Armada `/app/armada`**: kartu kendaraan/kapal dengan status.

### C1. Kasir (MITRA_POS)
Menu bawah: Beranda, Resi, **Pindai (tengah)**, Kas, Pusat.
- **Buat resi `/app/baru`**: formulir bertahap dalam satu layar bergulir: pengirim, penerima, barang (tambah banyak baris), layanan, **harga yang ditentukan kasir sendiri**, pembayaran, **pilihan Marketing/Sales** (daftar nama marketing, boleh kosong), tombol Simpan sticky. Setelah simpan: layar sukses dengan nomor resi, tombol cetak label.
- **Kas `/app/kas`**: ringkasan kas hari ini (kartu angka), daftar setoran/penerimaan. **COD `/app/cod`**, **Bayar di tujuan `/app/bayar-tujuan`**: Daftar standar dengan tombol "Terima bayar".
- **Dari depo `/app/dari-depo`**: barang dari depo menunggu dibuatkan resi. **Jemput `/app/jemput`**: permintaan jemput (kartu, tombol tugaskan). **Serah `/app/serah`**: serah-terima barang.
- Kasir hanya membatalkan resi (tidak menghapus).

### C2. Kepala gudang (HUB_MANAGER) dan Staf gudang (WAREHOUSE)
Menu bawah: Beranda, Timbang, **Pindai**, Sortir, Pusat.
- **Timbang `/app/timbang`**: daftar barang belum ditimbang; satu barang dibuka dengan input berat dan ukuran (p×l×t). **Kotak centang besar**: "Ya, semua N barang yang belum ditimbang sama dengan ini" untuk memakai ukuran yang sama sekaligus; bila berbeda, isi per barang. Tampilkan bilah kemajuan "ditimbang X dari Y".
- **Sortir `/app/sortir`**: kelompokkan barang per tujuan/kapal, tombol massal, hitung total.
- **Rute hub `/app/rute-hub`** (pantau), **Pindai**, **Serah**, **Kendala**.
- Beranda Kepala gudang: kartu angka (masuk hari ini, menunggu timbang, menunggu muat), Perlu ditindak gabungan kendala + barang dari depo.

### C3. Admin Depo, dua jenis: **Depo kapal curah** dan **Depo kapal kargo kontainer**
Label peran memuat jenis depo di kurung. Menu bawah: Beranda, Masuk, **Pindai**, Muat, Pusat.
- **Masuk `/app/depo/masuk`**: terima barang ke depo (daftar menunggu + tombol terima).
- **Muat `/app/depo/muat`**: pilih kapal/kontainer, tambah resi lewat pindai, hitung muatan (kg/volume) dengan bilah kapasitas.
- **Langsung `/app/depo/langsung`**: barang langsung dari pelanggan tanpa kasir.
- Tampilkan lencana jenis depo (Curah / Kontainer) di header dan beranda; bedakan ikon.

### C4. Kurir (DRIVER)
Menu bawah: Beranda, **Tugas**, **Pindai**, COD, Akun.
- **Tugas `/app/tugas`**: kartu tugas hari ini berurutan (alamat, penerima, telepon dengan tombol telepon/WA/peta, barang, COD). Tombol besar "Mulai antar", "Selesai (foto + tanda tangan)". Mode terang/kontras tinggi untuk di luar ruangan.
- COD, Serah, POD.

### C5. Kontainer driver (CONTAINER_DRIVER)
Tampilan mirip Kurir, fokus pada muat/angkut kontainer: kartu tugas angkut, nomor kontainer monospace, tombol status.

### C6. Finance Pusat (FINANCE) dan Admin Keuangan Cabang (FINANCE_CABANG)
Menu bawah Finance: Beranda, Tagihan, Keuangan, Laporan, Pusat (+ Marketing untuk Finance Cabang).
- **Keuangan `/app/keuangan`**: kartu angka (piutang, kas, belum ditagih), grafik, tautan: **Belum ditagih** (`/belum-ditagih`), **SJ** (`/sj`), **Komisi** (`/komisi`), **Kehadiran** (`/kehadiran` dan `/kehadiran/[id]`), **Input absen** (`/input-absen`).
- **Tagihan `/app/tagihan`** (Daftar dengan pill lunas/belum) dan **detail `/app/tagihan/[id]`** (rincian, riwayat bayar, tombol kirim invoice/catat bayar).
- **Margin `/app/margin`** dan **`/margin/[id]`**, **Laba rugi `/app/laba-rugi`**, **Laporan `/app/laporan`**: grafik batang/garis, tabel ringkas, filter periode.
- **Klaim `/app/klaim`**, **Bayar tujuan**, **Kas**, **Karyawan `/app/karyawan`** (+ `/cabang`).
- Admin Keuangan Cabang: hanya data cabangnya; melihat **laporan marketing** per resi (siapa marketing yang menangani resi mana).

### C7. Kepala Cabang (KEPALA_CABANG, lihat saja)
Menu bawah: Beranda, Arus, Kendala, Marketing, Pusat. Hanya melihat, tanpa tombol ubah. Kartu angka cabang, grafik arus, daftar kendala, laporan marketing cabang.

### C8. CS/Sales (CS_SALES) dan Dispatcher
- CS/Sales: Beranda, Cari, Jemput, Klaim, Terlambat, Pusat. Fokus bantu pelanggan: cari resi, tindak lanjut, catatan.
- Dispatcher: Beranda, Armada, Jemput, Tugas, Pusat. Penugasan kurir/armada (kartu tarik-atau-pilih).

### C9. HRD
Menu: Beranda, Pegawai (`/app/pegawai`), Rekrutmen (`/app/rekrutmen`), Lamaran (`/app/lamaran`), Absen (QR/tinjau/kehadiran), Pusat. Daftar pegawai dengan kartu profil, papan lamaran (kolom status), kalender kehadiran.

### C10. Konten (KONTEN)
Menu: Beranda, Konten (`/app/konten`), Akun. Editor artikel/halaman publik: daftar draf + editor sederhana + pratinjau + tombol terbit.

### C11. Marketing (MARKETING, baru)
Menu bawah: **Penjualan**, Akun.
- **Penjualan `/app/marketing`**: kartu angka (jumlah resi, omzet, lunas, capaian target %), **bilah kemajuan target**, pelanggan teratas, Daftar resi yang ia tangani, filter periode. Super Admin mengisi target lewat form kecil.
- **Laporan `/app/marketing/laporan`** (Finance, Pemilik, Kepala Cabang, Super Admin): form rentang tanggal, total, **Daftar marketing** dengan omzet, jumlah resi, % target, urut tertinggi; grafik batang.

### C12. MV dan MV Master (kiriman vendor/udara)
Menu bawah MV: Beranda, **Pantau**, Kiriman, **Pindai**, Pusat.
- **MV `/app/mv`** beranda: 3 kartu kiriman (darat, laut, udara), lencana "belum dibaca".
- **Kiriman `/mv/kiriman`** (MV tulis; MV Master hanya lihat), **Alokasi `/mv/alokasi`**, **Penjualan `/mv/penjualan`**, **SJ `/mv/sj`**, **Tanda terima `/mv/tanda-terima/[id]`**, **Tracking `/mv/tracking`**, **Udara `/mv/udara`**, **Foto vendor `/mv/vendor`** (galeri foto kiriman dari vendor).

### C13. Pemilik (OWNER, hanya memantau) dan Super Admin
Menu bawah Pemilik: Beranda, **Pantauan**, **Keputusan**, Keuangan, Pusat. Super Admin: Beranda, Pantauan, Kelola, Keuangan, Pusat.
- **Ringkasan `/app/ringkasan`**: dasbor eksekutif: kartu angka (omzet, resi, lunas, tertunda), grafik tren, peta cabang, peringatan.
- **Peta `/app/peta`**: peta Indonesia dengan titik cabang/kapal, penanda status.
- **Keputusan `/app/keputusan`**: kartu permintaan persetujuan (setuju/tolak) berurut prioritas.
- **Catatan `/app/catatan`**: catatan pemilik; **Harga publik `/app/harga-publik`** (estimasi di kalkulator saja); **Tarif `/app/tarif`** (+ `/riwayat`); **Rute hub**.
- Hanya Super Admin: **Petugas `/app/petugas`** (daftar akun + tambah petugas; pilihan peran termasuk Depo curah/kontainer dan Marketing), **Pengaturan `/app/pengaturan`**, **Mitra `/app/mitra`**, **Calon mitra `/app/calon-mitra`**, **Korporat `/app/korporat`** dan **`/korporat/[id]`** (pelanggan korporat, tautan portal), **Koreksi `/app/koreksi`**, **Hapus resi `/app/hapus-resi`** (hapus permanen, dengan peringatan merah), **Lamaran**, **Rekrutmen**.

---

## D. HALAMAN KHUSUS TAUTAN (tanpa menu petugas)

1. **Portal pelanggan `/portal/[token]`**: halaman ringkas mode terang: nama perusahaan, daftar resi aktif dengan pill, tagihan, tombol unduh invoice, lacak.
2. **Invoice `/invoice/[token]`**: tampilan faktur bersih (cetak A4): kop perusahaan, nomor, tabel barang, total (monospace), status bayar, QR bayar.
3. **Vendor `/vendor/[token]`**: halaman unggah foto/kiriman untuk vendor: kartu kiriman, tombol kamera besar, konfirmasi.
4. **Absen `/absen/[token]`** dan **`/absen/lapangan`**: layar HP penuh: tombol besar "Absen Masuk/Pulang", status lokasi, ambil foto, hasil sukses/gagal.
5. **Testimoni `/testimoni`** (lihat B14), **Offline `/offline`**.
6. **Halaman pengembang `/dev/*`** (invoice, owner, proses, staf): pratinjau internal, gaya sama dengan tema; tidak perlu dirancang istimewa.

---

## E. HASIL YANG DIMINTA
- Seluruh layar di atas dalam HP 390 px dan komputer 1440 px, konsisten dengan komponen A3.
- Prioritaskan: Beranda tiap peran, Buat resi, Detail resi, Timbang, Muat depo, Tugas kurir, Marketing, Ringkasan pemilik, Lacak publik, Beranda publik.
- Sertakan kondisi: memuat (skeleton), kosong, galat, sukses.
- Keluarkan sebagai sistem desain (token warna, tipografi, jarak, komponen) agar bisa dipindahkan ke kode (CSS variabel di `globals.css`).
