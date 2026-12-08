# Pertanyaan terbuka (butuh keputusan pemilik)

Hasil analisis aplikasi 8 Des 2026. Semua temuan yang jelas sudah dikerjakan; yang di bawah sengaja ditunda sampai ada jawaban.

## Perlu keputusan bisnis
1. **Pemangkasan fitur berdasarkan pemakaian.** Mau dipasang penghitung pemakaian halaman per peran selama 2 sampai 4 minggu, lalu fitur yang tidak dipakai (mis. Cari untuk sopir kontainer, Peta dan skor mitra untuk Pemilik) dibuang? Atau tentukan sekarang halaman mana yang dibuang?
2. **Satukan daftar yang tumpang tindih** (Kendala, Terlambat, Tindak lanjut) menjadi satu halaman "Perlu ditindak" dengan tab? Menyentuh menu semua peran gudang.
3. **Kasir: Beranda, Cari, Semua, dan Tindak lanjut** sama-sama memberi daftar resi. Mana yang dipertahankan?
4. **RPC `kasir_terima_dokumen`**: dihapus dari database, atau dipertahankan untuk data lama? (UI-nya sudah tidak ada.)
5. **Daftar tugas berurutan untuk Driver** dengan tombol peta, dan mode sinyal buruk: dikerjakan?
6. **Peringatan piutang lewat tempo dan kendala belum ditangani 24 jam** dalam satu tempat (gagasan yang sudah disetujui): mulai kapan?
7. **Menu "Alat keuangan lainnya" Finance** memuat 8 butir. Mana yang boleh dipindah atau dibuang agar tidak padat di HP?

## Perlu data atau pengukuran dulu
8. **Berapa resi per cabang per bulan di produksi?** Menentukan apakah batas 300 baris pada daftar sudah terlewati dan apakah pencarian/paginasi sisi database (migrasi besar: `staff_list_shipments`, `manifest_list`, `staff_list_invoices`, `invoice_unbilled`, `mv_alloc_list`, `mv_tracking`) mendesak. Sementara ini ada peringatan "menampilkan N terbaru".
9. **Tangkapan layar HP 390 dan desktop 1440** per peran: belum diperiksa mata (jalankan `e2e/audit-tampilan.cjs`). Perlu persetujuan sebelum perombakan tata letak.
10. **Ukuran bundel** per rute (`next build`): belum diukur.

## Teknis yang ditunda (risiko lebih besar dari manfaat saat ini)
11. `PolesUI` memantau seluruh body lewat `MutationObserver`; membatasinya ke `main` perlu uji tampilan di semua halaman.
12. `Daftar` merender semua baris lalu menyembunyikan (paginasi hanya tampilan); selesai bila pencarian pindah ke database (butir 8).
13. Memecah `globals.css`, `PeranDashboard.tsx`, dan `e2e/flow.cjs`.
14. Pengisian `data-tgl` dan `data-status` di setiap baris daftar. `Daftar` sudah membaca atribut itu; sisanya memakai tebakan dari teks. Perlu dilakukan halaman per halaman bersama butir 9.
15. Tes unit bahwa `qrSvg` dan `barcodeSvg` tidak menghasilkan `<script` atau atribut `on*`.
16. 29 tag `<img>` tanpa `next/image`; periksa `loading="lazy"` dan ukuran pada foto kendala, POD, dan dokumen.
