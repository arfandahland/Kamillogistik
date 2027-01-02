# Matriks peran × halaman

Dibuat otomatis dari kode pada 2027-01-02 oleh `tools/matriks-peran.py`. Jangan diedit tangan; jalankan ulang skripnya setelah mengubah `requireRole`.

Ini pagar di tingkat halaman. Izin sebenarnya dijaga lagi di database: tiap fungsi RPC memanggil `require_role(...)` dan tabel dilindungi RLS. Pemilik (OWNER) hanya memantau; pengelolaan ada di Super Admin.

Tanda: ✔ boleh membuka · kosong = tidak. Halaman tanpa pagar (kolom terakhir) terbuka untuk semua petugas yang masuk, lalu data dan aksinya dibatasi database.

| Halaman | Super Admin | Pemilik (pantau) | HRD | Finance Pusat | Admin Keuangan Cabang | Kepala Cabang (lihat saja) | CS/Sales | Konten | Kepala gudang | Kasir | PIC (Admin depo) | Driver (Kurir) | Staf gudang (tanpa akun) | Marketing | Kepala Operasional | Sopir kontainer | MV | MV Master | Catatan |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `/app/absen/qr` | ✔ | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/absen/tinjau` | ✔ | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/akun` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/armada` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |
| `/app/arus` |  |  |  |  |  | ✔ |  |  | ✔ | ✔ |  |  |  |  |  |  |  |  | memakai PERAN_ARUS |
| `/app/baru` |  |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  | pagar redirect: CAN_CREATE_ORDER |
| `/app/bayar-tujuan` | ✔ | ✔ |  | ✔ |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  |  |
| `/app/branding` | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/calon-mitra` | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/cari` | ✔ | ✔ |  | ✔ |  |  | ✔ |  | ✔ | ✔ | ✔ |  |  |  | ✔ | ✔ | ✔ | ✔ | memakai PERAN_CARI |
| `/app/catat` |  |  |  |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |
| `/app/catatan` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/cetak-gabungan` |  |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  | pagar redirect: CAN_PRINT_LABEL |
| `/app/cod` | ✔ | ✔ |  | ✔ |  |  |  |  |  | ✔ |  | ✔ |  |  |  |  |  |  |  |
| `/app/dari-depo` | ✔ | ✔ |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  |  |
| `/app/dari-driver` | ✔ | ✔ |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  |  |
| `/app/depo/langsung` | ✔ | ✔ |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  |
| `/app/depo/masuk` | ✔ | ✔ |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  |
| `/app/depo/muat` | ✔ | ✔ |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  |
| `/app/gudang` |  |  |  |  |  |  |  |  | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |
| `/app/hapus-resi` | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/harga-publik` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/inventaris` | ✔ | ✔ |  | ✔ | ✔ |  |  |  |  | ✔ |  |  |  |  |  |  |  |  |  |
| `/app/jemput` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/kapal` | ✔ | ✔ |  | ✔ | ✔ | ✔ |  |  | ✔ | ✔ | ✔ |  | ✔ |  | ✔ |  | ✔ | ✔ | pagar redirect: PERAN |
| `/app/karyawan/cabang` | ✔ | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/karyawan` | ✔ | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/kas/[id]` | ✔ | ✔ |  | ✔ |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  |  |
| `/app/kas` | ✔ | ✔ |  | ✔ |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  |  |
| `/app/kelola` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/kendala` | ✔ | ✔ |  |  |  | ✔ |  |  | ✔ | ✔ |  |  |  |  |  |  |  |  |  |
| `/app/keputusan` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/keuangan/belum-ditagih` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/keuangan/cek-sj` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/keuangan/input-absen` | ✔ | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/keuangan/kehadiran/[id]` | ✔ | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/keuangan/kehadiran` | ✔ | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/keuangan/komisi` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/keuangan` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/keuangan/pajak` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/keuangan/pelanggan` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/keuangan/sj` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/klaim` | ✔ | ✔ |  | ✔ |  |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/konten/artikel` | ✔ |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |
| `/app/konten` | ✔ |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |
| `/app/konten/profil` | ✔ |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |
| `/app/koreksi` | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/korporat/[id]` | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/korporat` | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/laba-rugi` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/lamaran` | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/laporan-cabang` | ✔ | ✔ |  | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/laporan-shift` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/laporan/kpi` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/laporan` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/log` | ✔ | ✔ |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  |  |
| `/app/lokasi-driver` | ✔ | ✔ |  |  |  |  | ✔ |  | ✔ |  |  |  |  |  | ✔ |  |  |  |  |
| `/app/manifest/[id]/berita-acara` | ✔ | ✔ |  | ✔ | ✔ | ✔ |  |  | ✔ | ✔ | ✔ | ✔ |  |  | ✔ | ✔ | ✔ | ✔ | memakai PERAN_MANIFEST |
| `/app/manifest/[id]/cetak` | ✔ | ✔ |  | ✔ | ✔ | ✔ |  |  | ✔ | ✔ | ✔ | ✔ |  |  | ✔ | ✔ | ✔ | ✔ | memakai PERAN_MANIFEST |
| `/app/manifest/[id]` | ✔ | ✔ |  | ✔ | ✔ | ✔ |  |  | ✔ | ✔ | ✔ | ✔ |  |  | ✔ | ✔ | ✔ | ✔ | memakai PERAN_MANIFEST |
| `/app/manifest/[id]/surat-jalan` | ✔ | ✔ |  | ✔ | ✔ | ✔ |  |  | ✔ | ✔ | ✔ | ✔ |  |  | ✔ | ✔ | ✔ | ✔ | memakai PERAN_MANIFEST |
| `/app/manifest/[id]/verifikasi` | ✔ | ✔ |  | ✔ | ✔ | ✔ |  |  | ✔ | ✔ | ✔ | ✔ |  |  | ✔ | ✔ | ✔ | ✔ | memakai PERAN_MANIFEST |
| `/app/manifest/baru` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/manifest/jadwal` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/manifest` | ✔ | ✔ |  |  |  |  |  |  | ✔ | ✔ | ✔ | ✔ |  |  | ✔ | ✔ | ✔ | ✔ |  |
| `/app/margin/[id]` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/margin` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/marketing/komisi` | ✔ | ✔ |  |  |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/marketing/laporan` | ✔ | ✔ |  | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/marketing` | ✔ | ✔ |  | ✔ | ✔ | ✔ |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |
| `/app/marketing/penawaran` |  |  |  |  |  |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |
| `/app/marketing/prospek` |  |  |  |  |  |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |
| `/app/mitra` | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/mv/alokasi` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  | ✔ | ✔ | memakai MV_BACA |
| `/app/mv/kiriman` | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | ✔ |  | memakai MV_TULIS |
| `/app/mv/mitra` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  | ✔ | ✔ | memakai MV_BACA |
| `/app/mv` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  | ✔ | ✔ | memakai MV_BACA |
| `/app/mv/pelabuhan` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/mv/penjualan` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  | ✔ | ✔ | memakai MV_BACA |
| `/app/mv/sj` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  | ✔ | ✔ |  |
| `/app/mv/sortir` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/mv/tanda-terima/[id]` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  | ✔ | ✔ | memakai MV_BACA |
| `/app/mv/tracking` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  | ✔ | ✔ | memakai MV_BACA |
| `/app/mv/udara` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  | ✔ | ✔ | memakai MV_BACA |
| `/app/mv/vendor` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  | ✔ | ✔ | memakai MV_BACA |
| `/app/operasi` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |
| `/app/ops` | ✔ | ✔ |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  |  |
| `/app` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/pegawai` | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/pemakaian` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/pengaturan` | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/pengeluaran` | ✔ | ✔ |  | ✔ | ✔ |  |  |  |  | ✔ |  |  |  |  |  |  |  |  |  |
| `/app/peta` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/petugas` | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/pindai` |  |  |  |  |  |  |  |  | ✔ | ✔ | ✔ | ✔ |  |  |  | ✔ |  |  |  |
| `/app/piutang` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/pusat` | ✔ | ✔ | ✔ | ✔ | ✔ |  | ✔ |  | ✔ | ✔ | ✔ | ✔ |  |  |  | ✔ | ✔ | ✔ | memakai PERAN_PUSAT |
| `/app/rekrutmen` | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/resi/[id]/cetak` |  |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  | pagar redirect: CAN_PRINT_LABEL |
| `/app/resi/[id]/label-detail` |  |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  | pagar redirect: CAN_PRINT_LABEL |
| `/app/resi/[id]` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/resi/[id]/pod` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/resi/[id]/serah-terima` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/ringkasan` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/riwayat` |  |  |  |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |
| `/app/rute-hub` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/sales/pesanan` |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/sandi` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/semua` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | pagar redirect: OWNER_VIEW |
| `/app/serah` |  |  |  |  |  |  |  |  | ✔ | ✔ |  | ✔ |  |  |  | ✔ |  |  |  |
| `/app/sj-driver/[id]` | ✔ | ✔ |  |  |  |  |  |  | ✔ |  | ✔ | ✔ |  |  | ✔ |  |  |  |  |
| `/app/sj-driver` | ✔ | ✔ |  |  |  |  |  |  |  |  |  | ✔ |  |  | ✔ |  |  |  |  |
| `/app/sortir` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/stok` |  |  |  |  |  |  |  |  | ✔ | ✔ |  |  |  |  |  |  |  |  |  |
| `/app/tagihan/[id]` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/tagihan` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/tarif-kendaraan` | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/tarif` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/tarif/riwayat` | ✔ | ✔ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `/app/terima/[id]` |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |  |  |  |
| `/app/terlambat` | ✔ | ✔ |  |  |  |  | ✔ |  | ✔ | ✔ |  |  |  |  |  |  |  |  |  |
| `/app/timbang/banyak` | ✔ |  |  |  |  |  |  |  | ✔ | ✔ | ✔ |  | ✔ |  |  |  |  |  |  |
| `/app/timbang` |  |  |  |  |  |  |  |  | ✔ | ✔ | ✔ |  |  |  |  |  |  |  |  |
| `/app/tindak-lanjut` | ✔ | ✔ |  |  |  |  | ✔ |  | ✔ | ✔ |  |  |  |  |  |  |  |  |  |
| `/app/tugas-saya` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | tanpa pagar di halaman (dijaga database / menu) |
| `/app/tugas` |  |  |  |  |  |  |  |  |  |  |  | ✔ |  |  |  |  |  |  |  |
| `/app/wa` | ✔ | ✔ |  | ✔ |  |  | ✔ |  |  | ✔ |  |  |  |  |  |  |  |  |  |

`·` = tidak ada pagar di halaman.
