# Sinkronisasi Stitch "Kamil Logistik Transit System" (proyek 7428375889446994363) — status

Branch: `refactor/kamil-logistik-v2` (dari `feat/kamil-logistik-core`).
Sembilan layar: Desktop Operasional, PIC Kontainer/Curah, Driver, Manajer Gudang Mobile, 1 Kasir, 2 Gudang (G1/G2 & QC), 3 Manajer Operasional, 4 Finance & HPP, 5 Sales & Kepala Cabang.

## Catatan desain dari Stitch
- Layar Stitch memakai tema TERANG (navy #0F2942, aksen #F59E0B). Aplikasi memakai Tema Malam Kamil (aturan pemilik). Struktur (sidebar kiri tetap, tab bawah di HP, dua tab Penempatan/QC, kartu G1/G2, badge arah) diambil; warna TIDAK diganti.
- Badge arah: LOKAL MAKASSAR = cyan (`go`), TRANSIT CABANG = kuning (`wait`) -> `components/ui/ArahBadge.tsx` (siap pakai, belum dipasang ke halaman karena data gudang belum ada).

## Sudah ada di kode (dipertahankan)
Tanda tangan/POD (`PodForm`, `resi/[id]/pod`), Surat Jalan (`SuratJalanField`, `manifest/[id]/surat-jalan`), label/barcode (`LabelStudio`), antrean offline (`lib/offline/queue.ts`), PDF (`lib/pdf/dokumen.ts`), realtime hook.

## Selesai di branch ini (belum dipasang ke produksi)
- Migrasi 117 + tes SQL `db/test/gudang_penempatan.sql` (lolos): `gudang_papan`, `gudang_tempatkan`, `gudang_qc`, `pic_bypass`.
- Halaman `/app/gudang` (Manajer/Staf gudang: dua tab Penempatan dan QC; Admin Depo: bypass beralasan), badge LOKAL/TRANSIT terpasang, masuk Pusat > Gudang.
- Migrasi 117 dan e2e penuh BELUM dijalankan di produksi; pasang migrasi sebelum push kode ke produksi (aturan RUNBOOK).

## Celah (butuh backend, bukan hanya tampilan — perlu persetujuan sebelum migrasi/produksi)
1. Penempatan G1/G2: migrasi 116 ada, tetapi belum ada RPC `penempatan_*` dan halaman. 
2. QC tujuan (Lolos / Rusak / Kurang koli + catatan wajib): pakai `shipment_inspections` yang ada; perlu RPC dan halaman Gudang.
3. Bypass PIC Pelabuhan dan Bongkar Tag Lokal/Transit: belum ada di skema.
4. QR surat jalan digital untuk driver: belum ada.
5. Antrean offline belum dipasang ke halaman driver/PIC.
6. Menu bawah per peran perlu diselaraskan dengan `ROLE_MENUS` setelah halaman Gudang ada.

## Urutan kerja usulan
Gudang (G1/G2 + QC) -> Driver (QR SJ + POD offline) -> PIC Pelabuhan -> Manajer Ops -> Finance/HPP -> Sales/Kepala Cabang.

## Driver (dikerjakan)
- Tanda tangan POD dan QR surat jalan SUDAH ada sebelumnya (`PodForm`, `manifest/[id]/surat-jalan`).
- Baru: antrean offline untuk bukti terima. `PodForm` menyimpan ke IndexedDB bila tanpa sinyal, `/api/pod` menerima kiriman ulang (idempoten lewat `p_client_event_id`), `AntreanOffline` menampilkan penanda tertunda (kuning) dan terkirim (hijau) di seluruh `/app`.
- Belum: bypass/scan bongkar PIC lewat antrean offline, QR surat jalan khusus tampilan Driver.
