# Peta arsitektur

Dokumen ini menjelaskan di mana sesuatu tinggal dan bagaimana data mengalir. Alasan pemilihan teknologi ada di `ARSITEKTUR.md`; keputusan bisnis di `KEPUTUSAN-DAN-UTANG.md`.

## Gambaran besar

```
Peramban / HP
   │
   ▼
Vercel (Next.js 15, App Router, wilayah sin1)
   ├─ Halaman publik   (apps/web/src/app/(publik))   → beranda, /ongkir, /lacak, /layanan, /karir, panduan SEO
   ├─ Aplikasi petugas (apps/web/src/app/app)         → /app/... (butuh login, per peran)
   └─ Route handler    (apps/web/src/app/api)         → chat, lacak, ongkir, owner, rute
   │
   ▼
Supabase (PostgreSQL + Auth + Storage)
   └─ Semua aturan bisnis dan izin ada di fungsi RPC (SECURITY DEFINER) + RLS
```

## Peta folder

| Folder | Isi |
|---|---|
| `apps/web` | Aplikasi Next.js. `src/app` halaman, `src/components` komponen, `src/lib` pembantu (auth, RPC, menu, SEO). |
| `packages/core` | Logika bisnis murni TypeScript tanpa framework: tarif (`tariff.ts`), kode resi (`resi.ts`), status, daftar harga (`service/daftarHarga.ts`), teks dan label peran (`service/staffText.ts`), asisten chat. Punya tes sendiri (`npm test`). |
| `db/migrations` | Migrasi SQL bernomor `001`…`108`, dijalankan berurutan. Setiap perubahan skema atau fungsi database = satu berkas baru, tidak pernah mengubah berkas lama. |
| `db/test` | Tes SQL per fitur dan `run.sh` yang menjalankan semua migrasi lalu semua tes pada Postgres lokal. |
| `db/seed` | Data awal: akun uji per peran, cabang MV, daftar harga publik (`seed_daftar_harga.sql`). |
| `e2e` | Uji peramban penuh: `run.sh` membangun aplikasi, menyalakan tiruan Supabase (`fake-supabase.mjs`) di atas database uji, lalu `flow.cjs` menjalankan alur semua peran. |
| `docs` | Dokumentasi. `tools` | Skrip bantu (`matriks-peran.py`, `wilayah`). |
| `graphify-out` | Graf pengetahuan kode untuk Claude (lihat `CLAUDE.md`). |

## Alur data

**Petugas (login).** Halaman server memanggil `staffRpc("nama_fungsi", args)` (`apps/web/src/lib/supabase/server.ts`) dengan token pengguna. Fungsi database menjalankan `require_role(...)` dulu, lalu bekerja. Pagar `requireRole` di halaman hanya pengalihan yang ramah; yang sebenarnya menjaga adalah database. Perubahan penting dicatat lewat `log_audit` (terlihat di Catatan aktivitas).

**Publik (tanpa login).** `publicRpc` / `publicRpcCached` (`lib/publicRpc.ts`) memakai kunci publik. Yang di-cache memakai `fetch` dengan `next: { revalidate, tags }`, dan dibersihkan lewat `revalidateTag(...)` setelah admin mengubah data (contoh: tag `daftar-harga`).

**Kalkulator ongkir.** Rute dari master tarif (`routes_services`) digabung dengan daftar harga publik (`price_list`). Daftar harga dimuat dari database oleh `lib/daftarHargaDb.ts` (`public_price_list_v2`); bila database kosong, dipakai bawaan di `packages/core/src/service/daftarHarga.ts`. Kalkulator hanya perkiraan; harga resi ditentukan Kasir.

**Resi.** Dibuat hanya oleh Kasir. Status berjalan dari `CREATED` sampai `DELIVERED`; `CANCELLED` menghentikan resi (invoice di-void, tidak bisa dimuat ke manifest). Pelacakan ditulis ke `tracking_logs`; perubahan data resi ke `shipment_revisions`.

**Absensi (migrasi 061, 067, 096, 108).** Karyawan (`hr_employees`, kode `KL-<CABANG>-NNN`, PIN ber-hash, izin `absen_lapangan`, foto acuan `wajah_acuan`) terpisah dari akun aplikasi. Absen disimpan di `hr_absensi` (mode `KANTOR` atau `LAPANGAN`, selfie `in_foto`/`out_foto`, lokasi, `tinjau` TIDAK/MENUNGGU/DISETUJUI/DITOLAK). QR khusus per cabang di `hr_qr` (satu aktif per cabang). Halaman publik: `/absen/[token]` (scan QR cabang) dan `/absen/lapangan` (tanpa QR, GPS wajib). Selfie diambil lewat `components/KameraSelfie.tsx` (kamera depan, tanpa unggah galeri). HRD: `/app/karyawan`, `/app/absen/qr`, `/app/absen/tinjau`. Fungsi inti `_absen_proses` dipakai `absen_catat` dan `absen_lapangan`.

## Tabel penting

Tabel keuangan cabang (migrasi 103–105): `shipment_payments` (bayar di loket/cabang tujuan), `shipment_pay_gate` (gerbang bayar), `pks_billing` (siklus Net 30 PKS), `cash_closings` (Tutup Kas), `doc_handovers` (Serah dokumen ke Kasir). Invoice hanya diterbitkan peran FINANCE; FINANCE_CABANG hanya memvalidasi pembayaran.

`shipments`, `shipment_items`, `tracking_logs`, `shipment_revisions`, `shipment_issues`, `invoices`, `payment_allocations`, `manifests`, `branches_partners` (cabang, mitra, hub, pelabuhan), `users`, `employee_profiles`, `routes_services` (master tarif Kasir), `route_price_history`, `price_list` dan `price_list_notes` (harga publik), `audit_logs`.

## Variabel lingkungan

| Nama | Fungsi |
|---|---|
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Sambungan ke Supabase. |
| `SITE_URL` | Alamat situs untuk tautan dan SEO. |
| `GTM_ID`, `GOOGLE_SITE_VERIFICATION`, `GOOGLE_REVIEW_URL`, `GOOGLE_LOGIN` | Analitik, verifikasi Google, tautan ulasan, saklar login Google. |

Kata sandi dan kunci rahasia tidak disimpan di repositori.

## Tampilan

Aplikasi petugas memakai Tema Malam Kamil (`globals.css`, bagian TEMA MALAM KAMIL, aktif lewat `body:has(.appshell)`); jangan menambah warna di luar token. Menu per peran didefinisikan di `lib/pusat.ts`: Pemilik dan Super Admin punya 6 topik (Operasi, Uang, Orang, Mitra, Harga, Sistem) dengan strip tab di tiap halaman (`components/TabTopik.tsx`); peran lain punya kelompok sendiri.

## Jadwal kapal dan POD (migrasi 111)
- Tabel `sailing_schedules` (diakses lewat RPC `jadwal_kapal_*`); `manifests.schedule_id` mengikat manifest ke jadwal; `public_track_extra` memuat kunci `jadwal` untuk cek resi.
- Pilihan layanan disimpan di `shipments.extra` (`packingKayu`, `asuransi`, `ketentuanVer`, `ketentuanSetuju`); divalidasi `_cek_ketentuan` saat `create_shipment_full`, dikoreksi lewat `resi_set_ketentuan`.
- `record_pod` mewajibkan kondisi barang; `pod_dokumen` menyediakan data cetak untuk `/app/resi/[id]/pod`.

## Tugas Driver otomatis (migrasi 112)
- `driver_tugas()` menyusun Beranda driver dari resi: jemput (CREATED + PICKUP di cabang driver), antar ke gudang (PICKED_UP dipegang driver), antar ke penerima (OUT_FOR_DELIVERY), serah terima menunggu. `driver_ambil_jemput` mengisi/mengosongkan `shipments.pickup_driver_id`.
- Komponen `DriverTugas.tsx`; `/app/tugas` mengarah ke `/app`. Pesanan jemput online (`staff_my_pickups`) tampil di bagian yang sama.
