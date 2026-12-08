# Persiapan Simulasi Aplikasi

Dokumen ini dipakai sebelum dan selama simulasi. Daftar akun dan kata sandi TIDAK ada di sini (disimpan terpisah, jangan dimasukkan ke repositori).

## A. Syarat sebelum simulasi (centang semua)

1. Migrasi 108 terpasang di produksi dan kode terbaru sudah deploy (urutan: migrasi dulu, baru push).
2. Uji SQL (`bash db/test/run.sh`) dan e2e penuh (`bash e2e/run.sh`) hijau.
3. QR absen dicetak PER CABANG (Jakarta, Makassar, Surabaya) dari menu Absen > QR (HRD/Finance). Poster QR lama tidak berlaku lagi.
4. Semua karyawan punya kode pegawai dan PIN absen 6 angka (diatur HRD). Karyawan tanpa PIN muncul di kartu "tanpa PIN" pada halaman Karyawan.
5. Pegawai lapangan (kurir, sopir, depo, MV) sudah diberi izin "absen lapangan" oleh HRD.
6. Uji kamera di HP nyata (Android dan iPhone), lewat https: izin kamera dan lokasi harus diizinkan.
7. Ganti semua kata sandi uji setelah simulasi selesai.

## B. Absensi (wajib semua karyawan)

| Langkah | Pelaku | Hasil yang diharapkan |
|---|---|---|
| Scan QR cabang di kantor | Karyawan | Halaman absen terbuka dengan nama cabang |
| Isi kode pegawai dan PIN, ambil selfie langsung | Karyawan | Absen masuk tercatat; selfie pertama menjadi calon foto acuan |
| Scan QR cabang lain | Karyawan | Tercatat tetapi ditandai untuk ditinjau |
| Absen lapangan (`/absen/lapangan`) tanpa izin | Karyawan | Ditolak |
| Absen lapangan dengan izin, GPS aktif, selfie | Pegawai lapangan | Tercatat dengan lokasi terdekat atau ditandai ditinjau |
| Tinjau absen | HRD | Setujui atau tolak; boleh jadikan foto acuan |
| Kartu "belum absen hari ini" | HRD | Daftar karyawan yang belum absen |

## C. Skenario per peran (urutan alur barang)

1. Kasir: buat resi (harga manual), cetak label, Serah ke Kasir, Tutup Kas.
2. Dispatcher: tugaskan jemputan ke kurir. Kurir: jemput dan serahkan.
3. Staf gudang: pindai dan timbang per barang. Kepala gudang: stok, serah terima, bongkar.
4. Kasir: buat manifest, lalu serah terima massal.
5. Admin Depo: validasi fisik, selisih muatan, barang langsung ke depo.
6. MV dan MV Master: alokasi vendor, HPP, tracking, SJ balik.
7. Kurir atau sopir: antar dan unggah bukti terima.
8. Finance: invoice, tagihan PKS Net 30, setoran COD, klaim, laba rugi.
9. HRD: karyawan, cuti, insentif, tinjau absen.
10. Pemilik: ringkasan, peta pantauan, skor mitra (hanya melihat).
11. Super Admin: akun, catatan aktivitas, koreksi.

Untuk tiap langkah catat: berhasil/gagal, tombol yang membingungkan, halaman yang bukan tugas perannya.

## D. Yang diawasi saat simulasi

- Halaman lambat (>3 detik) di HP.
- Tombol atau menu yang tidak relevan dengan peran (catat untuk dihapus).
- Salah izin: peran membuka halaman yang seharusnya ditolak.
- Selfie gelap atau ditolak, kamera tidak terbuka, GPS tidak akurat.

## E. Setelah simulasi

Ganti kata sandi dan PIN, hapus data uji yang tidak perlu, cadangkan database, dan perbarui `docs/KEPUTUSAN-DAN-UTANG.md`.
