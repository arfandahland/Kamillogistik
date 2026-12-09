# Audit 11 poin (9 Des 2026)

Dibaca dari kode dan fungsi database yang berjalan (bukan dari rancangan). Status: SESUAI, DIPERBAIKI, PERLU KEPUTUSAN, BELUM ADA.

| # | Poin | Status | Bukti / catatan |
|---|------|--------|-----------------|
| 1 | Barang fisik dulu, baru resi | Sebagian. Koli 1-100, isi barang, alamat dicek di UI (`app/baru/page.tsx`) dan database (`create_shipment_full`, `_valid_details`). DIPERBAIKI: catatan Admin Depo (Quick Entry) kini wajib nomor kontainer/curah, koli >= 1 dan foto fisik (migrasi 118). BELUM ADA: berat/volume saat resi dibuat (berat baru ada saat timbang, sesudah resi) dan kotak "barang fisik diterima" di form Kasir. | `db/migrations/118`, `depo/langsung/page.tsx`, `db/test/depo.sql` |
| 2 | Hapus Staf Gudang | PERLU KEPUTUSAN. Peran `WAREHOUSE` masih ada (menu, timbang, pindai, halaman Gudang). Timbang masih dikerjakan gudang, bukan Kasir. Menghapus peran mengubah alur invoice. | `lib/pusat.ts`, `app/timbang`, `pindai/actions.ts` |
| 3 | Stok otomatis Kasir ke Gudang | Sebagian. Antrean "Pending Penempatan" dan penempatan massal/satuan di Gudang Makassar ada (migrasi 116/117). Cetak label barcode per koli ada di resi. Belum ada pembeda otomatis 1 gudang (langsung Siap Dikirim) lawan 2 gudang di semua cabang selain lewat `kota`. | `gudang/page.tsx`, `117` |
| 4 | Sales universal, Kepala Cabang, penawaran POD | Sebagian. Pilihan Sales di Kasir dan dasbor marketing ada (migrasi 114). Pilihan asuransi dan packing kayu ada dan wajib (migrasi 111); POD sudah selalu wajib tanda tangan. Flag khusus "Wajib TTD Disclaimer" belum ada. | `114`, `111`, `PodForm.tsx` |
| 5 | Bypass kontainer | DIPERBAIKI sebagian (lihat poin 1). Quick Entry ada (`depo_intake_create`) dan muncul di antrean Kasir. Notifikasi prioritas khusus belum ada. | `depo/actions.ts` |
| 6 | Manifest, jadwal kapal, surat jalan QR, auto-ETA | Manifest, jadwal kapal, revisi ETA manual, surat jalan PDF ada. BELUM ADA: surat jalan QR di tampilan Driver dengan dua tujuan PIC, Auto-ETA 5-10 hari. | `manifest/`, `111` |
| 7 | Keuangan, invoice korporat, HPP | Invoice hanya Finance Pusat, payment gate, HPP multi-leg ada (migrasi 076, 080, 103, 104). Hitung mundur tempo setelah berangkat belum dicek. | `103` |
| 8 | Bongkar tujuan, offline, animasi, barang tertinggal | Sebagian. Antrean offline (IndexedDB) ada untuk bukti terima. BELUM ADA: animasi sukses per scan, tag LOKAL/TRANSIT saat bongkar, status "Gagal Terkirim (Barang Tertinggal)", alert ke asal. Berita acara bongkar ada. | `lib/offline/queue.ts` |
| 9 | QC dan Driver simpel | QC (Lolos, Rusak, Kurang) di Gudang ada (migrasi 117). Driver sederhana, foto dan tanda tangan ada. | `gudang/`, `PodForm.tsx` |
| 10 | Dua arah, transit, mitra ekspedisi | Dua arah dan resi terusan tertaut ada (migrasi 107). Pilihan armada sendiri atau mitra (nama, resi mitra, foto serah terima) belum lengkap. | `107` |
| 11 | Menu desktop/mobile dan jejak status | Menu per peran ada. Jejak status memakai `tracking_logs` (bukan tabel `shipment_logs`) dan `audit_logs`. | `lib/pusat.ts` |
