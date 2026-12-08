# Matriks peran × halaman

Dibuat otomatis dari kode pada 2026-12-08 oleh `tools/matriks-peran.py`. Jangan diedit tangan; jalankan ulang skripnya setelah mengubah `requireRole`.

Ini pagar di tingkat halaman. Izin sebenarnya dijaga lagi di database: tiap fungsi RPC memanggil `require_role(...)` dan tabel dilindungi RLS. Pemilik (OWNER) hanya memantau; pengelolaan ada di Super Admin.

Tanda: ✔ boleh membuka · kosong = tidak. Halaman tanpa pagar (kolom terakhir) terbuka untuk semua petugas yang masuk, lalu data dan aksinya dibatasi database.

| Halaman | Super Admin | Pemilik (pantau) | HRD | Finance Pusat | Admin Keuangan Cabang | Kepala Cabang (lihat saja) | CS/Sales | Dispatcher | Konten | Kepala gudang | Kasir | Admin depo | Kurir | Staf gudang | Sopir kontainer | MV | MV Master | Catatan |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `/app/absen/qr` | ✔ | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/absen/tinjau` | ✔ | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/akun` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/armada` | ✔ | ✔ |  |  |  |  |  | ✔ |  | ✔ |  |  |  |  |  |  |  |  |
| `/app/arus` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/baru` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/bayar-tujuan` | ✔ | ✔ |  | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/calon-mitra` | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/cari` | ✔ | ✔ |  | ✔ |  |  | ✔ |  |  | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |  |
| `/app/catatan` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/cod` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  | ✔ |  | ✔ |  |  |  |  |  |
| `/app/dari-depo` | ✔ | ✔ |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |
| `/app/depo/langsung` | ✔ | ✔ |  |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |
| `/app/depo/masuk` | ✔ | ✔ |  |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |
| `/app/depo/muat` | ✔ | ✔ |  |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |
| `/app/hapus-resi` | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/harga-publik` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/jemput` | ✔ |  |  |  |  |  | ✔ | ✔ |  | ✔ | ✔ |  |  |  |  |  |  |  |
| `/app/karyawan/cabang` | ✔ | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/karyawan` | ✔ | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/kas` | ✔ | ✔ |  | ✔ | ✔ |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |
| `/app/kelola` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/kendala` | ✔ | ✔ |  |  |  | ✔ |  |  |  | ✔ | ✔ |  |  | ✔ |  |  |  |  |
| `/app/keputusan` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/keuangan/belum-ditagih` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/keuangan/input-absen` | ✔ | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/keuangan/kehadiran/[id]` | ✔ | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/keuangan/kehadiran` | ✔ | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/keuangan/komisi` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/keuangan` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/keuangan/sj` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/klaim` | ✔ | ✔ |  | ✔ |  |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |
| `/app/konten` | ✔ |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  |  |
| `/app/koreksi` | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/korporat/[id]` | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/korporat` | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/laba-rugi` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/lamaran` | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/laporan` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/manifest/[id]/berita-acara` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/manifest/[id]/cetak` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/manifest/[id]` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/manifest/[id]/surat-jalan` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/manifest/baru` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/manifest/jadwal` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/manifest` | ✔ | ✔ |  |  |  |  |  |  |  | ✔ | ✔ | ✔ |  | ✔ | ✔ | ✔ | ✔ |  |
| `/app/margin/[id]` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/margin` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/mitra` | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/mv/alokasi` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/mv/kiriman` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/mv` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/mv/penjualan` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/mv/sj` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  | ✔ | ✔ |  |
| `/app/mv/tanda-terima/[id]` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/mv/tracking` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/mv/udara` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/mv/vendor` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/pegawai` | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/pengaturan` | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/peta` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/petugas` | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/pindai` |  |  |  |  |  |  |  |  |  | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |  |  |  |
| `/app/pusat` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/rekrutmen` | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/resi/[id]/cetak` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/resi/[id]` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/resi/[id]/pod` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/ringkasan` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/rute-hub` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/sandi` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/semua` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/serah` |  |  |  |  |  |  |  |  |  | ✔ | ✔ |  | ✔ | ✔ | ✔ |  |  |  |
| `/app/sortir` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/tagihan/[id]` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/tagihan` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/tarif` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/tarif/riwayat` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/terlambat` | ✔ | ✔ |  |  |  |  | ✔ |  |  | ✔ | ✔ |  |  | ✔ |  |  |  |  |
| `/app/timbang` |  |  |  |  |  |  |  |  |  | ✔ |  | ✔ |  | ✔ |  |  |  |  |
| `/app/tindak-lanjut` | ✔ | ✔ |  |  |  |  | ✔ |  |  | ✔ | ✔ |  |  | ✔ |  |  |  |  |
| `/app/tugas` |  |  |  |  |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |

`·` = tidak ada pagar di halaman.
