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

## Asumsi yang dipakai pada Sales Marketing, Depo, dan serah otomatis (8 Des 2026)
17. Omzet marketing dihitung dari invoice (bukan VOID) pada resi yang ia tangani, sama dengan angka penjualan MV. Resi yang belum diinvoice tampil sebagai "belum ada tagihan". Betulkah itu ukuran yang diinginkan, atau cukup jumlah resi?
18. Target marketing berupa omzet per bulan, diatur Super Admin per orang. Perlu target jumlah resi juga? Perlu komisi marketing?
19. Marketing hanya melihat resi miliknya. Finance Pusat, Pemilik, dan Super Admin melihat semua; Admin Keuangan Cabang dan Kepala Cabang melihat resi cabangnya (asal atau tujuan). Sudah sesuai?
20. Pilihan marketing di Kasir opsional ("Tanpa marketing"). Perlu diwajibkan?
21. Admin Depo kapal curah dan kapal kargo kontainer saat ini hanya dibedakan sebagai penanda (hak akses sama). Bila fitur kerjanya berbeda (misalnya nomor kontainer hanya untuk kontainer), sebutkan bedanya.
22. Penerima serah terima disarankan otomatis menurut tahap resi dan kota: Kurir ke Staf gudang atau Kepala gudang asal, Gudang ke Kepala gudang, Kepala gudang ke Admin depo, tiba di tujuan ke Kepala gudang tujuan, lalu ke Kurir tujuan. Bila ada lebih dari satu kandidat di kota itu, sistem tidak menebak dan petugas memilih sendiri. Perlu aturan lain, misalnya penugasan tetap per zona?
23. Alur otomatis penuh (tanpa petugas menekan serah sama sekali) belum dikerjakan: serah terima tetap perlu ketukan penerima agar tanggung jawab tercatat. Perlu dibuat otomatis sepenuhnya pada tahap tertentu?
