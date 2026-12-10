# Rancangan peran dan alur (arahan pemilik, 10 Des 2026)

Berlaku di tiap kota: Jakarta, Surabaya, Makassar, dan kota tujuan (alurnya sama). Prinsip utama: **serba otomatis**; petugas tidak memilih manual bila sistem sudah tahu (cabang, rute, tujuan surat jalan, vendor, sales pelanggan tetap, dan sebagainya).

## Peran yang berlaku
| Peran | Tugas inti |
|---|---|
| Kasir | Terima barang dan buat resi (pelanggan, barang, nama sales). Hanya MELIHAT hasil timbang dan ukur; tidak menginput timbangan. Harga resi tetap ditentukan Kasir. |
| Kepala gudang | Menginput berat dan ukuran dari catatan manual staf gudang (staf tidak punya akun). Mengelola stok, manifest, dan kendala gudang. |
| Kepala operasional | Memimpin dan memilih siapa yang membawa barang dari gudang. Tugas muncul di halamannya: menyerahkan manifest (daftar resi siap kirim) ke PIC Kontainer atau PIC Curah. |
| PIC Kontainer / PIC Curah | Menerima manifest, konfirmasi terima dan muat, surat jalan. Admin Depo digabung ke sini (satu peran, jalur Kontainer atau Curah ditentukan di akun). |
| Driver | Jemput dan antar. Kurir digabung ke Driver. |
| Admin Keuangan Cabang | Pembayaran, tutup kas, tagihan cabang. |
| Admin MV | Vendor, alokasi, HPP. |
| Sales / Marketing | Halaman sendiri (lihat bawah). Nama sales diisi di resi sebagai bukti sales A mendapat pelanggan B. |
| Kepala Cabang | Hanya melihat: kinerja kerja, penjualan, tim, kendala, dan keuangan ringkas di cabangnya. |
| Peran pusat | Super Admin, Pemilik (pantau), HRD, Finance Pusat, Konten. |

**Dihapus:** Staf gudang (tanpa akun), Admin Depo (jadi PIC), Kurir (jadi Driver).

## Halaman Sales / Marketing
Beranda (omzet, target, resi hari ini), Pelanggan saya, Resi saya (status dan pembayaran), Tagihan pelanggan saya, Prospek dan tindak lanjut, Kalkulator ongkir dengan kirim penawaran lewat WhatsApp, Komisi, Peringkat.
Otomatis: pelanggan tetap membawa sales-nya; Kasir tidak perlu memilih ulang.

## Urutan pengerjaan
1. Hapus Staf gudang, gabung Admin Depo ke PIC, gabung Kurir ke Driver (migrasi data akun).
2. Peran Kepala operasional dan halaman tugas serah manifest.
3. PIC Kontainer / Curah sebagai akun, termasuk di kota tujuan.
4. Penyesuaian Kasir (hanya melihat timbang) dan input timbang oleh Kepala gudang.
5. Halaman Sales / Marketing dan pengisian sales otomatis di resi.
6. Penyempurnaan Kepala Cabang.
7. Audit penyederhanaan: cari semua pilihan manual yang bisa otomatis. Migrasi dipasang ke produksi sebelum kode yang bergantung padanya.
