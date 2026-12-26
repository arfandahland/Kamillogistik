# Laporan kerja dan sisa pekerjaan (24 sampai 26 Des 2026)

Status produksi: deploy terakhir `5a37e609` berstatus READY di kamillogistik.com. Migrasi database 218 sampai 223 sudah terpasang.

## 1. Selesai dan sudah aktif di produksi

| Fitur | Isi singkat | Bukti |
|---|---|---|
| Kasir gerai tanpa Kepala Gudang menimbang sendiri (218) | Kasir gerai yang tidak punya Kepala Gudang aktif bisa menimbang dan mengisi ukuran | Tes database lolos |
| Branding dan Profil Web (217) | Super Admin mengatur profil web, QR/barcode, bio-link. Build Vercel yang gagal sudah diperbaiki | Halaman `/p/prastya` terbukti tampil (HTTP 200) |
| Perbaikan tagihan saat berat diubah (219) | Bug "column reference l is ambiguous" | Tes database baru |
| Umur piutang, laba per cabang, antrean WhatsApp, posisi driver, tombol pesan ulang di portal (220) | Lihat docs/KEPUTUSAN-DAN-UTANG.md bagian "Fitur baru 24 Des 2026" | Tes database dengan data nyata |
| Tagih per unit untuk kendaraan dan alat berat (221, 222) | Tanpa timbang, ukuran, volume. Harga per unit diisi Kasir di form Buat resi. Kartu tagihan berbasis berat dihapus untuk resi kendaraan | Tes database, build lolos |
| Perbaikan galat halaman Serah terima | Halaman gagal dibuka untuk resi per unit karena kunci `ongkos` tidak tersimpan | Data produksi sudah diperbaiki |
| Unduh PDF dan gambar di dokumen serah terima | Berita Acara, Tanda Terima MV, POD, Surat Jalan, Manifest, dan Bukti Serah Terima (termasuk bilah bawah di HP) | PDF dan PNG terbentuk di Chromium |
| Peringatan keamanan search_path (223) | Satu fungsi pola URL dikunci `search_path`-nya | Tes database lolos |
| Akun | 35 akun petugas aktif. Lima akun yang sandinya berbeda sudah disamakan | Dicek ulang di database |

## 2. Belum terbukti di layar

- Halaman admin baru dengan login: `/app/piutang`, `/app/wa`, `/app/lokasi-driver`, Branding, kartu "Tagih per unit", form harga per unit.
- Tombol "Bagikan lokasi" di HP asli.
- Tes e2e penuh (751 langkah) belum pernah selesai di lingkungan kerja saya.
- Audit tampilan `e2e/audit-tampilan.cjs` belum dijalankan untuk halaman baru.

## 3. Menunggu keputusan Bapak

1. **Pertanyaan peran Kasir nomor 1 sampai 5** (lokasi kerja dan perangkat, urutan kerja harian, tombol yang jarang atau sering dicari, panjang form, persetujuan packing dan asuransi). Dijadwalkan sebagai langkah terakhir.
2. **Fee agen kecil dan agen utama** (25% dan 10%): dihitung dari ongkos kirim atau laba bersih? Dibayar per transaksi atau bulanan?
3. **Definisi laba usaha** untuk laporan pajak. Usul: pendapatan resi lunas dikurangi HPP dan pengeluaran operasional.
4. **Aturan singgah di hub tujuan** (Jakarta ke Bulukumba lewat Makassar, atau langsung ke Ambon) dan kewajiban foto terima serta cek surat jalan kembali oleh MV. Ditunda atas permintaan Bapak.

## 4. Keamanan (hasil pemeriksaan Supabase, 25 Des 2026)

| Temuan | Jumlah | Penilaian |
|---|---|---|
| Fungsi SECURITY DEFINER bisa dipanggil pengguna login | 433 | Sesuai rancangan: tiap fungsi memeriksa peran lewat `require_role`. Tidak ada tindakan |
| Fungsi bisa dipanggil tanpa login | 38 | Halaman publik (`public_*`), absen QR, tautan vendor, dan fungsi `jk_*` yang dijaga token. Tidak ada tindakan |
| Tabel RLS aktif tanpa kebijakan | 105 | Akses hanya lewat fungsi RPC. Tidak ada tindakan, perlu diketahui saja |
| Fungsi tanpa `search_path` | 1 | **Sudah diperbaiki** (223) |
| Perlindungan sandi bocor (HaveIBeenPwned) mati | 1 | Pengaturan di dasbor Supabase (Authentication, Password security). Perlu diaktifkan pemilik; tidak bisa saya ubah dari sini |

Tindakan yang sebaiknya segera dilakukan pemilik: **ganti sandi sementara semua akun petugas** dan aktifkan perlindungan sandi bocor.

## 5. Utang teknis kecil

- Tombol pengaturan `armada_sendiri` untuk Super Admin belum ada.
- Dokumen korporat belum punya footer standar (FootDok).
- Pengiriman WhatsApp otomatis butuh penyedia API berbayar. Saat ini semi-manual (pesan disiapkan, dikirim lewat wa.me).
- Posisi driver hanya terkirim saat aplikasi terbuka dan hanya terlihat petugas.
