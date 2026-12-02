# Peta 25 fitur untuk tiap akun

> **Usang (22 Nov 2026).** Ditulis sebelum menu per topik dan perubahan hapus/batal resi. Rujukan terkini: `docs/MATRIKS-PERAN.md` (dibuat dari kode) dan `docs/KEPUTUSAN-DAN-UTANG.md`.

> Aturan terbaru: resi dibuat dan label dicetak HANYA oleh Kasir (satu pintu di tiap gudang atau gerai). Kepala gudang dan CS tidak lagi membuat resi.

Dibuat dari analisis kebutuhan harian tiap peran. Tanda: ✅ sudah ada sebelumnya · 🆕 dibangun di putaran ini · 📋 rencana (belum dibangun). Aturan tetap: dashboard Pemilik hanya memantau, pembayaran transfer/tunai, WhatsApp manual, tanpa mode offline, 2FA ditunda.

## Ringkasan

| Peran | ✅ Ada | 🆕 Baru | 📋 Rencana |
|---|---|---|---|
| Pemilik | 16 | 9 | 0 |
| Kepala gudang (Manajer) | 10 | 11 | 4 |
| Kasir (mitra) | 11 | 8 | 6 |
| Kurir | 8 | 7 | 10 |
| Staf gudang | 8 | 7 | 10 |
| Sopir kontainer | 7 | 5 | 13 |
| HRD | 15 | 0 | 10 |
| Admin konten | 10 | 3 | 12 |

Fitur lintas peran yang dibangun putaran ini: pesan jemput online, klaim dan keluhan, laporan lengkap, ekspor CSV, kontak dan media sosial resmi.

## 1. Pemilik (hanya memantau)
1. ✅ Pantauan langsung: kartu angka, grafik, pipeline, rute terlaris
2. ✅ Pembanding dengan periode sebelumnya dan kesimpulan otomatis
3. ✅ Peta pantauan: muatan antar kota, terlambat, tertahan
4. ✅ Ringkasan harian dan bagikan ke WhatsApp
5. ✅ Skor mitra
6. ✅ Keuangan: uang masuk, piutang, umur piutang
7. ✅ Semua tagihan dan catat pembayaran
8. ✅ Komisi mitra per periode
9. ✅ Tarif dan rute, riwayat harga
10. ✅ Mitra dan cabang
11. ✅ Petugas: buat akun, ganti sandi, nonaktifkan
12. ✅ Pelanggan korporat: tempo, batas kredit, tarif khusus
13. ✅ Perlu dihubungi (tindak lanjut)
14. ✅ Catatan aktivitas permanen
15. ✅ Pengaturan perusahaan dan rekening
16. ✅ Konten website dan lamaran kerja
17. 🆕 Laporan lengkap per periode (omzet, piutang, rute, cabang, komisi)
18. 🆕 Ekspor CSV: resi, tagihan, pembayaran, komisi, jemput, klaim
19. 🆕 Pusat peringatan satu layar (8 jenis masalah dengan tautan langsung)
20. 🆕 Proyeksi omzet akhir bulan dan target bulanan dengan progres
21. 🆕 Perbandingan cabang dan mitra 30 hari (resi, omzet, sampai, bermasalah)
22. 🆕 Pelanggan teratas dan penanda yang lama tidak kirim
23. 🆕 Kepuasan pelanggan (rata-rata bintang, bintang 1–2)
24. 🆕 Kesehatan sistem: akun aktif per peran, langkah 24 jam
25. 🆕 Klaim dan keluhan, pesanan jemput website

## 2. Kepala gudang (Manajer)
1. 🆕 Papan gudang per tahap lengkap berat
2. 🆕 Target hari ini dibanding rata-rata 7 hari + tren
3. 🆕 Barang mengendap lebih 24 jam + tombol chat penerima
4. 🆕 Agenda manifest berangkat dan tiba
5. 🆕 Selisih manifest terbuka
6. 🆕 Serah terima macet lebih 4 jam
7. 🆕 Piutang cabang dan yang lewat tempo
8. 🆕 Pesanan jemput website belum diproses
9. 🆕 Kinerja tim gudang hari ini dan 7 hari
10. 🆕 Laporan akhir shift ke WhatsApp Pemilik
11. 🆕 Aksi cepat: manifest baru, serah terima (Pindai sudah di menu bawah; resi dibuat kasir)
12. ✅ Buat resi, ✅ 13 pindai barcode/QR, ✅ 14 manifest (buat, segel, serah, bongkar), ✅ 15 tagihan dan pembayaran
16. ✅ Perlu dihubungi, ✅ 17 cari cepat, ✅ 18 serah terima, ✅ 19 foto pemeriksaan kondisi, ✅ 20 cetak label dan manifest, ✅ 21 ganti sandi sendiri
22. 📋 Jadwal shift tim, 23. 📋 Kapasitas dan slot muat, 24. 📋 Absensi tim, 25. 📋 Stok kemasan

## 3. Kasir (mitra)
1. 🆕 Kas hari ini (resi, tagihan, tunai, transfer)
2. 🆕 Kirim setoran ke Pemilik lewat WhatsApp
3. 🆕 Ringkasan bulan ini dan komisi
4. 🆕 Piutang cabang dan yang lewat tempo
5. 🆕 Daftar resi perlu ditimbang
6. 🆕 Pelanggan langganan dengan tombol chat
7. 🆕 Kepuasan pelanggan cabang
8. 🆕 Aksi cepat: Jemput dan Serah terima (tombol lain sudah ada di menu bawah)
9. ✅ Buat resi, 10. ✅ hitung ongkir, 11. ✅ tagihan dan catat bayar, 12. ✅ cetak invoice dan label
13. ✅ Perlu dihubungi, 14. ✅ cari cepat, 15. ✅ pindai, 16. ✅ serah terima, 17. ✅ foto pemeriksaan, 18. ✅ pilih pelanggan korporat, 19. ✅ pesanan jemput website, 20. ✅ ganti sandi sendiri, 21. ✅ lacak resi publik
22. 📋 Buku pelanggan tersimpan, 23. 📋 Rekonsiliasi transfer, 24. 📋 Diskon dengan persetujuan, 25. 📋 Cetak struk thermal

## 4. Kurir
1. 🆕 Barang yang saya bawa lengkap alamat
2. 🆕 Tombol peta Google Maps per barang
3. 🆕 Tombol chat penerima dengan pesan terisi
4. 🆕 Hitungan hari ini (dijemput, diantar, langkah)
5. 🆕 Ringkasan 7 hari dan tren
6. 🆕 Aktivitas terakhir
7. 🆕 Peringatan menunggu diterima
8. ✅ Pindai, 9. ✅ serah terima dua arah, 10. ✅ foto pemeriksaan wajib sebelum jemput, 11. ✅ bukti terima foto dan tanda tangan, 12. ✅ cari, 13. ✅ lokasi GPS tercatat, 14. ✅ ganti sandi, 15. ✅ lencana jumlah menunggu
16. 📋 Urutan rute otomatis, 17. 📋 Estimasi jam tiba, 18. 📋 Catatan gagal antar dengan alasan baku, 19. 📋 Telepon penerima langsung, 20. 📋 Hitung tunai yang dikumpulkan, 21. 📋 Target harian, 22. 📋 Insentif per antaran, 23. 📋 Checklist kendaraan, 24. 📋 Laporan kendala, 25. 📋 Riwayat bulanan

## 5. Staf gudang
1. 🆕 Isi gudang per tahap
2. 🆕 Antrean timbang dengan umur tunggu
3. 🆕 Jumlah siap dimuat dan menunggu bongkar
4. 🆕 Manifest yang sedang disiapkan
5. 🆕 Hasil kerja saya hari ini (ditimbang, dimuat)
6. 🆕 Penanda selisih manifest
7. 🆕 Aksi cepat
8. ✅ Pindai, 9. ✅ timbang dan ukur, 10. ✅ manifest muat, 11. ✅ bongkar, 12. ✅ serah terima, 13. ✅ foto pemeriksaan, 14. ✅ perlu dihubungi, 15. ✅ cetak label
16. 📋 Rak dan lokasi simpan, 17. 📋 Hitung stok opname, 18. 📋 Foto kerusakan massal, 19. 📋 Daftar barang berbahaya, 20. 📋 Timbangan terhubung, 21. 📋 Target harian, 22. 📋 Checklist buka dan tutup gudang, 23. 📋 Barang titipan, 24. 📋 Panggilan darurat ke kepala gudang, 25. 📋 Riwayat bulanan

## 6. Sopir kontainer
1. 🆕 Muatan saya lengkap segel, kontainer, jadwal
2. 🆕 Penanda menunggu diterima
3. 🆕 Perjalanan selesai 30 hari
4. 🆕 Riwayat perjalanan
5. 🆕 Aksi cepat
6. ✅ Terima manifest, 7. ✅ lihat isi manifest, 8. ✅ berangkat, 9. ✅ tiba, 10. ✅ serah bongkar, 11. ✅ pindai, 12. ✅ ganti sandi, 13. ✅ lacak
14. 📋 Peta rute dan jarak, 15. 📋 Checklist keberangkatan, 16. 📋 Foto segel, 17. 📋 Laporan kendala di jalan, 18. 📋 Estimasi bahan bakar, 19. 📋 Kontak darurat, 20. 📋 Jadwal sopir mingguan, 21. 📋 Dokumen kendaraan, 22. 📋 Catatan bongkar, 23. 📋 Lokasi langsung, 24. 📋 Insentif, 25. 📋 Riwayat bulanan

## 7. HRD
1. ✅ Dashboard rekrutmen, 2. ✅ tren 14 hari, 3. ✅ alur seleksi, 4. ✅ perlu segera dihubungi, 5. ✅ buka tutup lowongan, 6. ✅ daftar lamaran, 7. ✅ baca CV, 8. ✅ chat pelamar, 9. ✅ catatan, 10. ✅ status seleksi, 11. ✅ hapus lamaran, 12. ✅ ekspor CSV, 13. ✅ saring posisi dan status, 14. ✅ ganti sandi, 15. ✅ pembatas kiriman ganda
16–25. 📋 Jadwal wawancara, template pesan per tahap, penilaian pelamar, perbandingan kandidat, data karyawan, kontrak, cuti, absensi, penggajian, onboarding

## 8. Admin konten
1. ✅ Unggah foto, 2. ✅ kecilkan otomatis, 3. ✅ urutan slider, 4. ✅ sembunyikan, 5. ✅ ubah keterangan, 6. ✅ hapus, 7. ✅ foto bawaan, 8. ✅ catatan aktivitas, 9. ✅ ganti sandi, 10. ✅ pratinjau beranda
11. 🆕 Ringkasan slider (tayang, tersembunyi, kurang lengkap)
12. 🆕 Ulasan pelanggan bagus sebagai bahan testimoni
13. 🆕 Peringatan keterangan belum lengkap
14–25. 📋 Jadwal tayang, editor panduan, editor FAQ, galeri video, kalender konten, tautan sosmed, versi foto, A/B judul, statistik tayang, izin pelanggan tercatat, tema musiman, arsip

## Catatan jujur
- Angka ✅ dan 🆕 sudah dibuktikan lewat uji otomatis (SQL dan peramban). 📋 belum dikerjakan; prioritaskan berdasarkan kebutuhan lapangan.
- Fitur 📋 yang menyentuh uang (diskon, insentif, penggajian) butuh keputusan Pemilik dulu.
- Fitur lokasi langsung dan notifikasi butuh keputusan privasi dan biaya.

## Pembaruan terbaru (fase resi berantai)

- 🆕 **Super Admin** (kendali penuh): konsol **Koreksi data** (status resi, alasan wajib, tercatat di riwayat dan catatan aktivitas), kelola akun, tarif, mitra. **Owner** (Pemilik) hanya memantau.
- 🆕 **Kasir**: membuat resi tanpa master rute (pilih gudang tujuan dan moda), menerbitkan invoice dengan harga manual, **menutup resi** di gudang tujuan (bukti opsional, tautan https), meneruskan resi ke gudang berikutnya, membuat resi dari **pesanan jemput** setelah barang tiba.
- 🆕 **Kepala gudang**: menerima serah terima manifest yang tiba (hanya Kepala gudang tujuan), bongkar dengan pindai atau **Terima semua sesuai manifest**, cetak **Berita Acara Bongkar**, papan **Sortir tujuan akhir**, meneruskan resi (resi berantai), menutup resi.
- ✅ Kode transit Surabaya dihapus; pengganti: resi berantai (satu nomor resi sepanjang perjalanan, riwayat leg).

## Pembaruan: timbang cepat dan pembeda peran gudang

- 🆕 **Timbang cepat (Staf gudang):** pindai barcode tiap barang, layar memuat data awal dari Kasir, isi berat dan ukuran barang itu, simpan, lalu pindai berikutnya. Resi otomatis "Sudah ditimbang" bila semua barang tercatat. Pindai barang di gudang asal langsung membuka layar timbang.
- 🆕 **Data awal resi (Kasir):** isi barang (wajib), kemasan, perkiraan berat, nilai barang, rapuh. Terbaca semua peran terkait dan tercetak di label.
- 🆕 **Pembeda gudang:** Kepala gudang membuat, menyegel, dan menyerahkan manifest serta menyelesaikan kendala dan selisih; Staf gudang menimbang, menambah barang ke manifest dengan pindai, dan membongkar.

## Divisi MV (Mitra Vendor)

Dua peran baru. **MV** terikat satu cabang (Jakarta, Makassar, atau Surabaya). **MV Master** melihat dan mengelola semua cabang dan memverifikasi vendor. Super Admin boleh semuanya; Owner dan Finance hanya membaca (Finance juga mengunci HPP).

| Fitur | MV | MV Master | Finance | Owner | Super Admin |
|---|---|---|---|---|---|
| Vendor (lihat, usul) | Ya | Ya | Lihat | Lihat | Ya |
| Verifikasi vendor | Tidak | Ya | Tidak | Tidak | Ya |
| Alokasi dan HPP (cabangnya) | Ya | Semua cabang | Lihat, kunci HPP | Lihat | Ya |
| Buka kunci HPP | Tidak | Ya (alasan wajib) | Tidak | Tidak | Ya |
| Pemantauan wilayah (darat, udara, laut) | Cabangnya | Semua | Lihat | Lihat | Ya |
| SJ balik, tanda terima, serah ke Finance | Ya | Ya | Melihat yang diserahkan | Lihat | Ya |
| Dokumen pengiriman (kamera atau unggah) | Ya | Ya, termasuk pengecualian unggah | Tidak | Lihat | Ya |
| Manifest udara (CSV atau PDF) | Ya | Ya | Lihat | Lihat | Ya |
| Penjualan per cabang | Semua cabang, hanya baca | Semua cabang | Ya | Ya | Ya |

Aturan penting: foto serah terima dan kondisi barang wajib dari kamera dalam aplikasi (pengecualian unggah hanya lewat MV Master dengan alasan); foto kamera yang lebih dari 10 menit ditolak; foto yang sama tidak bisa dipakai dua kali. HPP laut dan udara dicatat lewat Biaya manifest, HPP per kiriman hanya untuk darat. Batas SJ balik terlambat 14 hari sejak barang tiba, peringatan pada sisa 7 hari (bisa diubah di tabel pengaturan MV).

Arah barang di akun cabang: kartu **Akan masuk**, **Di cabang ini**, **Sudah keluar**, **Selesai** memisahkan resi lintas cabang di beranda Kepala gudang, Petugas gudang, Kasir, dan CS.
