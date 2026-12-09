# Graph Report - Kamillogistik  (2026-12-09)

## Corpus Check
- 1729 files · ~647,697 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 42 file(s) not represented in the graph (top: .csv 35, (none) 4, .example 1)

## Summary
- 2929 nodes · 7407 edges · 173 communities (154 shown, 19 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 35 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `716b7224`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- CLAUDE.md
- FollowupCard.tsx
- RevisiPanel.tsx
- pusat.ts
- Pemindai
- (publik)/[slug]/page.tsx
- flow.cjs
- status.ts
- OwnerDashboard.tsx
- lib/seo.ts
- next
- konten/actions.ts
- staffRpc
- Naskah Narasi: Alur Kerja Kamil Logistik Express
- manifest/[id]/page.tsx
- react
- preview.py
- kehadiran/page.tsx
- PublikLayout
- breadcrumbLd
- steps
- app/masuk/page.tsx
- publicView.ts
- alokasi/page.tsx
- ongkir/page.tsx
- [resi]/page.tsx
- chat.ts
- Panduan untuk Pak Kamil (cukup lewat HP)
- PeranDashboard.tsx
- Login dengan Gmail (Google)
- status.ts
- compilerOptions
- Kamil Logistik Express
- app/actions.ts
- compilerOptions
- core.py
- StaffHome.tsx
- skenario.sh
- timing.sh
- Laporan uji keamanan dan kecepatan
- e2e/run.sh
- core/tsconfig.json
- test/run.sh
- Keputusan teknologi (dan alasannya)
- setup.sh
- Memuat
- Icon
- validate_data.py
- web/vercel.json
- Peta 25 fitur untuk tiap akun
- JemputKartu.tsx
- KondisiForm.tsx
- Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik
- vercel.json
- ringkasan/page.tsx
- (publik)/page.tsx
- DriverTugas.tsx
- admin-actions.ts
- skenario.cjs
- Per peran
- AbsenForm.tsx
- design_system.py
- tinjau/page.tsx
- Analisis kekurangan aplikasi (November 2026)
- KendalaPanel.tsx
- StaffShell.tsx
- Daftar.tsx
- resi.ts
- app/laporan/page.tsx
- Toast.tsx
- resi.test.ts
- DesignSystemGenerator
- lamaran/page.tsx
- web/package.json
- publicRpcResult
- cod/actions.ts
- pod/page.tsx
- pentest.cjs
- UI/UX Pro Max - Design Intelligence
- format_ascii_box
- alokasi/page.tsx
- lib/repo.ts
- HubDashboard.tsx
- ref_playwright
- json
- kehadiran/[id]/page.tsx
- src/app/layout.tsx
- Runbook: menjalankan, menguji, memasang, memulihkan
- PanduanAwal.tsx
- Pre-Delivery Checklist (canonical — the only one)
- Quick Reference
- panduan-lanjutan.tsx
- ui-ux-designer.md
- fake-supabase.mjs
- C. APLIKASI PETUGAS `/app` (Tema Malam Kamil)
- Peta arsitektur
- karir/page.tsx
- ManifestPindai.tsx
- audit-tampilan.cjs
- LamarForm.tsx
- sw.js
- dokumen.ts
- laporan.cjs
- tariff.ts
- owner.ts
- queue.ts
- getRoutePairs
- hapus-resi/page.tsx
- klaim/aksi.ts
- publicRpc.ts
- Keputusan bisnis dan utang teknis
- resi/[id]/cetak/page.tsx
- pindai/actions.ts
- CariPilih
- dependencies
- audit-semua-peran.cjs
- _resolve_color_mode
- InvoiceForm.tsx
- lib/seo.ts
- core/package.json
- bayar-tujuan/actions.ts
- kas/page.tsx
- auth.ts
- pegawai/page.tsx
- jemput/aksi.ts
- TabBar.tsx
- react
- _flatten_tokens
- arus/page.tsx
- kehadiran/route.ts
- Rencana Penyempurnaan Aplikasi
- input-absen/page.tsx
- akun/page.tsx
- alur-kasir-keuangan.cjs
- penganalisis-aplikasi.md
- KlaimKartu.tsx
- arus.ts
- Persiapan Simulasi Aplikasi
- unduh/route.ts
- tagihan/[id]/page.tsx
- vitest
- pegawai/actions.ts
- koreksi/page.tsx
- resi/[id]/page.tsx
- react-dom
- ModaField.tsx
- owner/page.tsx
- Sinkronisasi Stitch "Kamil Logistik Transit System" (proyek 7428375889446994363) — status
- Audit spesifikasi vs implementasi (Kamil Logistik)
- ekspor/[jenis]/route.ts
- Calculator.tsx
- Kolaborasi dengan Google Antigravity
- AbsenKartu.tsx
- PengirimLangganan.tsx
- middleware.ts
- scripts
- Scene3D.tsx
- penerimaSerah.ts
- rekrutmen/actions.ts
- LoginHelp.tsx
- TimbangForm.tsx
- gudang/page.tsx
- useRealtimeNotif.ts
- offline/page.tsx
- Pertanyaan terbuka (butuh keputusan pemilik)

## God Nodes (most connected - your core abstractions)
1. `staffRpc()` - 263 edges
2. `next` - 212 edges
3. `Icon()` - 145 edges
4. `requireRole()` - 132 edges
5. `react` - 101 edges
6. `BackLink()` - 87 edges
7. `tanggalWaktu()` - 77 edges
8. `rupiah()` - 61 edges
9. `SubmitButton()` - 57 edges
10. `Daftar()` - 50 edges

## Surprising Connections (you probably didn't know these)
- `Kepala gudang dan Staf gudang` --references--> `GudangDash()`  [INFERRED]
  docs/AUDIT-PERAN.md → apps/web/src/components/PeranDashboard.tsx
- `1. Dua jalur masuk dan dua arah` --references--> `nextStatus()`  [INFERRED]
  docs/AUDIT-SPESIFIKASI.md → packages/core/src/status.ts
- `Dokumen proyek (baca sebelum mengubah)` --references--> `requireRole()`  [INFERRED]
  CLAUDE.md → apps/web/src/lib/auth.ts
- `Aturan repo` --references--> `requireRole()`  [INFERRED]
  docs/KOLABORASI-ANTIGRAVITY.md → apps/web/src/lib/auth.ts
- `Aturan kerja yang tetap` --references--> `requireRole()`  [INFERRED]
  docs/RENCANA-PENYEMPURNAAN.md → apps/web/src/lib/auth.ts

## Import Cycles
- None detected.

## Communities (173 total, 19 thin omitted)

### Community 0 - "CLAUDE.md"
Cohesion: 0.22
Nodes (8): Agen analisis aplikasi, Agen desain UI/UX, Dokumen proyek (baca sebelum mengubah), graphify, Poles tampilan lebih terang (arahan pemilik, Des 2026), Skill Taste (design-taste-frontend), Skill UI/UX Pro Max, Tema Malam Kamil (arahan pemilik, 23 Nov 2026)

### Community 1 - "FollowupCard.tsx"
Cohesion: 0.22
Nodes (14): tandaiDihubungi(), FollowupCard(), FOLLOWUP_LABEL, FollowupItem, FollowupKind, followupLink(), followupMessage(), rp() (+6 more)

### Community 2 - "RevisiPanel.tsx"
Cohesion: 0.12
Nodes (17): back(), batalkanResi(), FIELD, ubahResi(), DataKendaraan(), V, JenisKiriman(), Kat (+9 more)

### Community 3 - "pusat.ts"
Cohesion: 0.07
Nodes (30): RingkasanHari, Aksi, AKUN, ARUS, BAYARTUJ, CARI, CODM, DARIDEPO (+22 more)

### Community 5 - "(publik)/[slug]/page.tsx"
Cohesion: 0.11
Nodes (39): dynamicParams, find(), generateMetadata(), generateStaticParams(), revalidate, RoutePage(), WilayahPage(), faqLd() (+31 more)

### Community 6 - "flow.cjs"
Cohesion: 0.18
Nodes (11): act(), { chromium }, ctxFor(), invoiceKasir(), login(), noOverflow(), ok(), pilihTujuan() (+3 more)

### Community 7 - "status.ts"
Cohesion: 0.13
Nodes (17): Place, Repo, RouteService, ShipmentRecord, TrackEvent, buildEvents(), DEMO_SHIPMENTS, ev() (+9 more)

### Community 8 - "OwnerDashboard.tsx"
Cohesion: 0.14
Nodes (22): AreaChart(), BarChart(), BULAN, CountUp(), Donut(), HBars(), niceMax(), Series (+14 more)

### Community 9 - "lib/seo.ts"
Cohesion: 0.20
Nodes (18): Kontak(), metadata, KOMITMEN, metadata, Tentang(), AngkaHitung(), PATH, Sosmed() (+10 more)

### Community 10 - "next"
Cohesion: 0.03
Nodes (77): dynamic, metadata, STATUS, Armada, metadata, metadata, METODE, Row (+69 more)

### Community 11 - "konten/actions.ts"
Cohesion: 0.08
Nodes (37): geserKonten(), hapusKonten(), Hasil, muatBawaan(), segar(), simpanKonten(), Konten(), metadata (+29 more)

### Community 12 - "staffRpc"
Cohesion: 0.05
Nodes (48): GET(), dynamic, num(), POST(), gantiQr(), Cabang, dynamic, metadata (+40 more)

### Community 13 - "Naskah Narasi: Alur Kerja Kamil Logistik Express"
Cohesion: 0.13
Nodes (14): Bagian 01: Alur Resi Kamil Logistik Express, Bagian 02: Peta Besar, Bagian 03: Sebelum Resi Terbit, Bagian 04: Kasir Menerbitkan Resi, Bagian 05: Gudang Asal, Bagian 06: Urusan Uang, Bagian 07: Manifest dan Keberangkatan, Bagian 08: Perjalanan dan Tiba (+6 more)

### Community 14 - "manifest/[id]/page.tsx"
Cohesion: 0.06
Nodes (53): aksiCatatanDepo(), catatBarangLangsung(), catatSelisih(), tutupSelisih(), metadata, back(), backJ(), berangkatManifest() (+45 more)

### Community 15 - "react"
Cohesion: 0.16
Nodes (20): HasilKaryawan, koreksiAbsen(), OFFSET, resetPin(), resetWajah(), segarkan(), simpanCabang(), simpanKaryawan() (+12 more)

### Community 16 - "preview.py"
Cohesion: 0.09
Nodes (19): _button_outline_text_color(), _contrast_ratio(), _derive_dark_palette(), _palette_is_dark(), _relative_luminance(), resolve_preview_locale(), safe_slug(), _select_palette_for_mode() (+11 more)

### Community 17 - "kehadiran/page.tsx"
Cohesion: 0.24
Nodes (11): Cab, dynamic, fmtMenit(), Hari, Kehadiran(), metadata, ok(), Peg (+3 more)

### Community 18 - "PublikLayout"
Cohesion: 0.18
Nodes (9): PublikLayout(), Aksi, AWAL, ChatBot(), Pesan, GoogleTag(), Window, PolesUI() (+1 more)

### Community 19 - "breadcrumbLd"
Cohesion: 0.14
Nodes (20): Jemput(), metadata, metadata, Privasi(), Klaim(), metadata, metadata, Panduan() (+12 more)

### Community 20 - "steps"
Cohesion: 0.11
Nodes (17): SITE_URL, jobs, uji, name, on, pull_request, push, branches (+9 more)

### Community 21 - "app/masuk/page.tsx"
Cohesion: 0.15
Nodes (13): keluar(), ganti(), GET(), dynamic, Masuk, masukGoogle(), metadata, PESAN (+5 more)

### Community 22 - "publicView.ts"
Cohesion: 0.18
Nodes (13): Proses(), ICON, ResiStepper(), SHORT, SHORT_MODA, maskName(), MODA_KATA, PUBLIC_STEPS (+5 more)

### Community 23 - "alokasi/page.tsx"
Cohesion: 0.13
Nodes (42): angka(), balik(), buatLinkVendor(), cabutLinkVendor(), daftarSJ(), desimal(), flag(), go() (+34 more)

### Community 24 - "ongkir/page.tsx"
Cohesion: 0.09
Nodes (10): POST(), metadata, Ongkir(), ASAL, Baris, Catatan, muatDaftarHarga(), cached (+2 more)

### Community 25 - "[resi]/page.tsx"
Cohesion: 0.11
Nodes (22): dynamic, POST(), GET(), alt, contentType, dynamic, Og(), size (+14 more)

### Community 26 - "chat.ts"
Cohesion: 0.17
Nodes (18): MODA_LABEL, PEMBAGI_VOLUME, angka(), ChatDeps, ChatReply, CHIPS_AWAL, has(), jawab() (+10 more)

### Community 27 - "Panduan untuk Pak Kamil (cukup lewat HP)"
Cohesion: 0.12
Nodes (15): Animasi proses, Aplikasi petugas (alamat: `/masuk`), Bagaimana sistem ini dijalankan, Cara minta perubahan (selalu lewat chat dengan Claude), Dashboard Pemilik (hanya memantau), Hal yang perlu diketahui, Invoice dan pembayaran, Lowongan kerja, konten website, dan akun baru (+7 more)

### Community 28 - "PeranDashboard.tsx"
Cohesion: 0.17
Nodes (28): Beranda(), KendalaBadge(), PerluTindak(), Angka(), DepoDash(), DepoData, GudangDash(), GudangData (+20 more)

### Community 29 - "Login dengan Gmail (Google)"
Cohesion: 0.25
Nodes (7): 1. Buat kunci di Google Cloud, 2. Aktifkan di Supabase, 3. Alamat kembali, 4. Matikan pendaftaran bebas (penting), 5. Nyalakan tombol, Cara pakai, Login dengan Gmail (Google)

### Community 30 - "status.ts"
Cohesion: 0.09
Nodes (29): ACTION_LABEL, CAN_CREATE_ORDER, CAN_PRINT_LABEL, NextAction, nextAction(), OWNER_ROLE, OWNER_VIEW, PERAN_BARU (+21 more)

### Community 31 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, incremental, isolatedModules, jsx, lib, paths, plugins (+4 more)

### Community 32 - "Kamil Logistik Express"
Cohesion: 0.17
Nodes (11): Berikutnya, Catatan data (perlu konfirmasi Fase 0), Fitur inti, Fitur tambahan (migrasi 014-018), Identitas visual (dari materi promosi), Kamil Logistik Express, Keamanan dan uji penetrasi, Pricelist dan data (+3 more)

### Community 33 - "app/actions.ts"
Cohesion: 0.17
Nodes (19): back(), buatResi(), catatTerima(), lanjut(), num(), periksa(), serahkan(), simpanKetentuan() (+11 more)

### Community 34 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noEmit, noUncheckedIndexedAccess, resolveJsonModule, skipLibCheck (+2 more)

### Community 35 - "core.py"
Cohesion: 0.05
Nodes (33): BM25, _contains_phrase(), detect_domain(), _domain_keywords(), _exact_match_diagnostic(), _exact_row_identity(), _exact_stack_identifier(), _file_signature() (+25 more)

### Community 36 - "StaffHome.tsx"
Cohesion: 0.18
Nodes (13): Pratinjau(), ArahKartu(), ArahLencana(), Posisi, POSISI_META, URUT, Pending, Row (+5 more)

### Community 37 - "skenario.sh"
Cohesion: 0.33
Nodes (5): NODE_PATH, skenario.sh script, SITE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL

### Community 38 - "timing.sh"
Cohesion: 0.90
Nodes (4): q(), timing.sh script, t(), uid()

### Community 39 - "Laporan uji keamanan dan kecepatan"
Cohesion: 0.40
Nodes (4): Belum ada, Hasil uji penetrasi (72 pemeriksaan), Kecepatan, Laporan uji keamanan dan kecepatan

### Community 40 - "e2e/run.sh"
Cohesion: 0.40
Nodes (4): run.sh script, SITE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL

### Community 41 - "core/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 43 - "test/run.sh"
Cohesion: 0.67
Nodes (3): PGTZ, psql_run(), run.sh script

### Community 47 - "Memuat"
Cohesion: 0.31
Nodes (5): Loading(), Loading(), Loading(), Loading(), Memuat()

### Community 48 - "Icon"
Cohesion: 0.07
Nodes (80): QrAbsen(), TinjauAbsen(), ArmadaHalaman(), Baru(), BayarTujuan(), Catatan(), Cod(), DariDepo() (+72 more)

### Community 49 - "validate_data.py"
Cohesion: 0.09
Nodes (38): _catalog_date(), _check_app_interface_contract(), _check_catalog_contract(), _check_catalog_summary(), _check_chart_contract(), _check_color_contract(), _check_core_data_contract(), _check_file() (+30 more)

### Community 52 - "Peta 25 fitur untuk tiap akun"
Cohesion: 0.13
Nodes (14): 1. Pemilik (hanya memantau), 2. Kepala gudang (Manajer), 3. Kasir (mitra), 4. Kurir, 5. Staf gudang, 6. Sopir kontainer, 7. HRD, 8. Admin konten (+6 more)

### Community 53 - "JemputKartu.tsx"
Cohesion: 0.23
Nodes (11): batalTugasJemput(), catatJemput(), jejakJemput(), ST, tugaskanJemput(), ubahJemput(), Jemput, JemputKartu() (+3 more)

### Community 54 - "KondisiForm.tsx"
Cohesion: 0.29
Nodes (6): Inspection, InspectionStage, isProblem(), KEMASAN_LABEL, KONDISI_LABEL, STAGE_LABEL

### Community 55 - "Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik"
Cohesion: 0.10
Nodes (20): 0. Ringkasan untuk rapat (1 halaman), 10. Keputusan yang dibutuhkan dari tim, 11. Yang belum saya verifikasi dari kode, 1. Peran dan jobdesk MV, 2.1 Atribut wajib tiap pengiriman, 2.2 Masalah yang ditemukan di kode saat ini, 2.3 Matriks akses modul MV, 2.4 Penjualan per cabang: terkelompok dan filter pintar (+12 more)

### Community 57 - "ringkasan/page.tsx"
Cohesion: 0.11
Nodes (20): metadata, NAMA, Row, dynamic, Lane, LANE_LABEL, metadata, Node (+12 more)

### Community 58 - "(publik)/page.tsx"
Cohesion: 0.18
Nodes (21): Home(), JANGKAUAN, KIRIM, LANGKAH, LAYANAN, metadata, revalidate, USP (+13 more)

### Community 59 - "DriverTugas.tsx"
Cohesion: 0.16
Nodes (18): ST, ubahCalonMitra(), laporTugasJemput(), ambilJemputResi(), CalonMitra, CalonMitraKartu(), JENIS, STATUS_MITRA (+10 more)

### Community 60 - "admin-actions.ts"
Cohesion: 0.13
Nodes (23): aturHubTransit(), aturTempo(), aturTempoPks(), batalkanBayar(), buatPetugas(), catatBayar(), flag(), go() (+15 more)

### Community 61 - "skenario.cjs"
Cohesion: 0.23
Nodes (11): act(), { chromium }, direction(), fs, login(), ok(), periksaDulu(), pick() (+3 more)

### Community 62 - "Per peran"
Cohesion: 0.12
Nodes (16): Admin Depo, Audit tugas dan fitur per akun (usulan, 7 Des 2026), CS/Sales, Finance, Hal lintas peran, HRD, Kasir, Kepala gudang dan Staf gudang (+8 more)

### Community 63 - "AbsenForm.tsx"
Cohesion: 0.18
Nodes (17): AbsenLapangan(), metadata, absenCatat(), absenLapanganCatat(), absenPortal(), ajukanCuti(), cek(), HasilAbsen (+9 more)

### Community 64 - "design_system.py"
Cohesion: 0.08
Nodes (17): build_design_tokens(), _css_font_family(), _detect_page_type(), format_markdown(), format_master_md(), format_page_override_md(), format_tokens_css(), format_tokens_dtcg() (+9 more)

### Community 65 - "tinjau/page.tsx"
Cohesion: 0.31
Nodes (9): FotoBanding, fotoBanding(), HasilTinjau, putuskanTinjau(), resetWajah(), ACUAN, tgl(), Tinjau (+1 more)

### Community 66 - "Analisis kekurangan aplikasi (November 2026)"
Cohesion: 0.50
Nodes (3): Analisis kekurangan aplikasi (November 2026), Prioritas berikutnya, Sudah ditutup di putaran ini

### Community 68 - "KendalaPanel.tsx"
Cohesion: 0.27
Nodes (8): back(), done(), laporKendala(), selesaikanKendala(), kecilkan(), tambah(), Issue, JENIS

### Community 69 - "StaffShell.tsx"
Cohesion: 0.12
Nodes (18): AutoLabel(), Gerak(), Ctx, NavIndukProvider(), Me, StaffShell(), Tab, TabTopik() (+10 more)

### Community 70 - "Daftar.tsx"
Cohesion: 0.11
Nodes (25): Arus(), Cari(), Hit, Man, metadata, iso(), Komisi(), metadata (+17 more)

### Community 71 - "resi.ts"
Cohesion: 0.13
Nodes (21): BULAN, CaraMasuk, formatResi(), isManifestCode(), isValidResi(), MANIFEST_STATUS_LABEL, MASUK_KODE, MASUK_LABEL (+13 more)

### Community 72 - "app/laporan/page.tsx"
Cohesion: 0.28
Nodes (12): akhirBulan(), awalBulan(), bulanIni(), EKSPOR, geser(), iso(), Laporan, LaporanPemilik() (+4 more)

### Community 73 - "Toast.tsx"
Cohesion: 0.18
Nodes (11): JENIS, kirimCalonMitra(), MitraHasil, s(), MitraForm(), TargetForm(), Api, Ctx (+3 more)

### Community 75 - "DesignSystemGenerator"
Cohesion: 0.11
Nodes (4): DesignSystemGenerator, _filter_anti_patterns_for_mode(), _resolve_dial(), apply_decision_rules()

### Community 76 - "lamaran/page.tsx"
Cohesion: 0.16
Nodes (12): hapusLamaran(), ubahLamaran(), GUDANG, metadata, SALES, D, lama(), metadata (+4 more)

### Community 77 - "web/package.json"
Cohesion: 0.21
Nodes (12): devDependencies, @types/node@^22, @types/react@^19, @types/react-dom@^19, typescript@^5.6.0, name, private, version (+4 more)

### Community 78 - "publicRpcResult"
Cohesion: 0.47
Nodes (4): kirimNilai(), NilaiHasil, NilaiForm(), TEKS

### Community 79 - "cod/actions.ts"
Cohesion: 0.52
Nodes (5): catatCod(), go(), konfirmasiCod(), num(), tolakCod()

### Community 80 - "pod/page.tsx"
Cohesion: 0.19
Nodes (11): Doc, dynamic, Kotak(), metadata, BATAS_GANTI_RUGI_TANPA_ASURANSI, Ketentuan, KETENTUAN_AKTIF, KETENTUAN (+3 more)

### Community 81 - "pentest.cjs"
Cohesion: 0.22
Nodes (8): as(), { chromium }, DB, denied(), fs, { Pool }, rows, rpc()

### Community 82 - "UI/UX Pro Max - Design Intelligence"
Cohesion: 0.11
Nodes (18): Before Delivering App UI, Example Workflow, If a search returns 0 results, Output Formats, Query Contract, Rule Categories by Priority, Running the search tool, Step 1: Analyze User Requirements (+10 more)

### Community 83 - "format_ascii_box"
Cohesion: 0.22
Nodes (6): ansi_ljust(), format_ascii_box(), add_wrapped(), wrap_text(), hex_to_ansi(), section_header()

### Community 84 - "alokasi/page.tsx"
Cohesion: 0.05
Nodes (82): metadata, B, BeritaAcara(), dynamic, metadata, CetakManifest(), dynamic, M (+74 more)

### Community 85 - "lib/repo.ts"
Cohesion: 0.10
Nodes (28): GET(), ASAL_HARGA, AsalHarga, Baris, cariHarga(), cariHargaBalik(), CATATAN_BALIK, CATATAN_KELOMPOK (+20 more)

### Community 86 - "HubDashboard.tsx"
Cohesion: 0.21
Nodes (8): Spark(), Agenda, HubDashboard(), HubData, jam(), PERAN, STMAN, wkt()

### Community 87 - "ref_playwright"
Cohesion: 0.25
Nodes (3): { chromium }, { chromium, devices }, PAGES

### Community 88 - "json"
Cohesion: 0.22
Nodes (5): _object_without_duplicates(), parse_decision_rules(), _validate_action(), dump(), rows()

### Community 89 - "kehadiran/[id]/page.tsx"
Cohesion: 0.36
Nodes (7): D, dynamic, fmt(), KehadiranPegawai(), metadata, ok(), tgl()

### Community 90 - "src/app/layout.tsx"
Cohesion: 0.21
Nodes (9): metadata, RootLayout(), viewport, Bar(), NavProgress(), hariIni(), PromptEvent, PwaRegister() (+1 more)

### Community 91 - "Runbook: menjalankan, menguji, memasang, memulihkan"
Cohesion: 0.22
Nodes (8): Aturan emas, Data harga publik, Memasang perubahan, Memulihkan, Pemeriksaan lokal, Runbook: menjalankan, menguji, memasang, memulihkan, Tugas yang hanya bisa dilakukan pemilik akun, Uji peramban penuh (e2e)

### Community 92 - "PanduanAwal.tsx"
Cohesion: 0.36
Nodes (7): lihat(), PanduanAwal(), AKUN, KUNCI_TUR(), LangkahTur, PINDAI, TUR

### Community 93 - "Pre-Delivery Checklist (canonical — the only one)"
Cohesion: 0.15
Nodes (12): Accessibility, Common Rules for Professional UI + Pre-Delivery Checklist, Icons & Visual Elements, Interaction, Interaction (App), Layout, Layout & Spacing, Light/Dark Mode (+4 more)

### Community 94 - "Quick Reference"
Cohesion: 0.15
Nodes (12): 10. Charts & Data (LOW), 1. Accessibility (CRITICAL), 2. Touch & Interaction (CRITICAL), 3. Performance (HIGH), 4. Style Selection (HIGH), 5. Layout & Responsive (HIGH), 6. Typography & Color (MEDIUM), 7. Animation (MEDIUM) (+4 more)

### Community 95 - "panduan-lanjutan.tsx"
Cohesion: 0.29
Nodes (6): DATA_A, ARTIKEL_LANJUTAN, DATA_B, Bagian, Data, LAYANAN

### Community 96 - "ui-ux-designer.md"
Cohesion: 0.29
Nodes (6): Aturan tetap proyek, Cara bekerja, Kecerdasan desain: skill ui-ux-pro-max, Prinsip menu bawah (tombol navbar), Sistem tata letak (pakai ulang, jangan membuat gaya baru tanpa alasan), Yang kamu hindari

### Community 97 - "fake-supabase.mjs"
Cohesion: 0.05
Nodes (31): b64(), here, jwt(), pool, session(), userJson(), devDependencies, pg@^8.23.1 (+23 more)

### Community 98 - "C. APLIKASI PETUGAS `/app` (Tema Malam Kamil)"
Cohesion: 0.08
Nodes (24): A1. Isi aplikasi, A2. Tema (WAJIB, jangan menambah warna di luar daftar ini), A3. Komponen standar (pakai ulang di semua layar), A4. Prinsip, A. KONTEKS, GAYA, DAN ATURAN UMUM, B. WEBSITE PUBLIK (mode terang, bernuansa teal + oranye CTA), C0. Halaman bersama semua peran, C10. Konten (KONTEN) (+16 more)

### Community 99 - "Peta arsitektur"
Cohesion: 0.25
Nodes (7): Gambaran besar, Peta arsitektur, Peta folder, Tabel penting, Tampilan, Tugas Driver otomatis (migrasi 112), Variabel lingkungan

### Community 100 - "karir/page.tsx"
Cohesion: 0.11
Nodes (22): NotFound(), BeratVolumetrik(), FAQ, metadata, Karir(), metadata, LANGKAH, MANFAAT (+14 more)

### Community 101 - "ManifestPindai.tsx"
Cohesion: 0.29
Nodes (7): pindaiManifest(), Lacak(), metadata, ManifestPindai(), Pemindai, PemindaiPublik(), ResiForm()

### Community 102 - "audit-tampilan.cjs"
Cohesion: 0.17
Nodes (8): AKUN, { chromium }, fs, PILIH, VP, bwip, { chromium }, fs

### Community 103 - "LamarForm.tsx"
Cohesion: 0.23
Nodes (7): kirimLamaran(), LamarHasil, s(), bacaPdf(), kecilkan(), LamarForm(), pilihBerkas()

### Community 105 - "dokumen.ts"
Cohesion: 0.23
Nodes (11): pdf-lib@^1.17.1, Baris, DataBeritaAcara, DataInvoice, DataSuratJalan, isi(), mulai(), pdfBeritaAcaraTertinggal() (+3 more)

### Community 106 - "laporan.cjs"
Cohesion: 0.38
Nodes (6): { chromium }, data, esc(), fs, img(), sections

### Community 107 - "tariff.ts"
Cohesion: 0.14
Nodes (15): DEMO_ROUTES, applyRounding(), assertPositiveFinite(), calculateTariff(), DEFAULT_VOLUMETRIC_DIVISOR, Dimensions, PieceInput, PricingBasis (+7 more)

### Community 108 - "owner.ts"
Cohesion: 0.39
Nodes (6): buildInsights(), idr(), Insight, OwnerDashboard, percentChange(), rupiahRingkas()

### Community 109 - "queue.ts"
Cohesion: 0.16
Nodes (17): AppLayout(), dynamic, metadata, AntreanOffline(), kecilkan(), PodForm(), kirim(), pilihFoto() (+9 more)

### Community 110 - "getRoutePairs"
Cohesion: 0.09
Nodes (25): GET(), revalidate, Hub(), metadata, revalidate, Jadwal(), metadata, revalidate (+17 more)

### Community 111 - "hapus-resi/page.tsx"
Cohesion: 0.25
Nodes (5): hapusResi(), Baris, metadata, STATUS, PilihSemua()

### Community 112 - "klaim/aksi.ts"
Cohesion: 0.50
Nodes (5): kirimKlaim(), KlaimHasil, s(), KlaimForm(), JENIS_KLAIM

### Community 113 - "publicRpc.ts"
Cohesion: 0.16
Nodes (12): kirimVendor(), dynamic, Info, metadata, MODA, Vendor(), JENIS, VendorForm() (+4 more)

### Community 114 - "Keputusan bisnis dan utang teknis"
Cohesion: 0.18
Nodes (10): Desain Stitch = rekomendasi tampilan (arahan pemilik, 9 Des 2026), Fondasi Kamil Logistik Core (branch feat/kamil-logistik-core), Gagasan yang disetujui untuk dipertimbangkan (belum dikerjakan), Keputusan bisnis dan utang teknis, Keputusan yang berlaku, PIC Pelabuhan = Admin Depo (keputusan pemilik, 9 Des 2026), Sales Marketing, jenis Admin Depo, serah terima disarankan (migrasi 114 dan 115, Des 2026), Selesai (Des 2026) (+2 more)

### Community 115 - "resi/[id]/cetak/page.tsx"
Cohesion: 0.19
Nodes (8): D, dynamic, metadata, Label(), LabelData, LabelStudio(), Ukuran, UKURAN

### Community 116 - "pindai/actions.ts"
Cohesion: 0.25
Nodes (6): cariBarangTimbang(), num(), timbangBarang(), HasilCari, HINTS, Props

### Community 117 - "CariPilih"
Cohesion: 0.40
Nodes (9): CariPilih(), ambil(), buka(), pasang(), pasangChip(), pindai(), sinkron(), Item (+1 more)

### Community 118 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, bwip-js@^4.11.4, idb@^8.0.0, @kamil/core@*, next@^15.1.0, react@^19.0.0, @zxing/browser@^0.2.1, @zxing/library@^0.23.0 (+5 more)

### Community 119 - "audit-semua-peran.cjs"
Cohesion: 0.29
Nodes (5): AKUN, { chromium, devices }, fs, PUBLIK, TAUTAN

### Community 120 - "_resolve_color_mode"
Cohesion: 0.33
Nodes (3): _query_wants_dark(), _resolve_color_mode(), _style_is_dark_primary()

### Community 121 - "InvoiceForm.tsx"
Cohesion: 0.50
Nodes (4): Baris, InvoiceForm(), rp(), SARAN

### Community 123 - "lib/seo.ts"
Cohesion: 0.10
Nodes (25): GET(), revalidate, LayananIndex(), metadata, generateMetadata(), LayananHalaman(), GET(), revalidate (+17 more)

### Community 124 - "core/package.json"
Cohesion: 0.13
Nodes (16): dependencies, zod@^3.23.0, devDependencies, typescript@^5.6.0, vitest@^2.1.0, typescript, main, name (+8 more)

### Community 125 - "bayar-tujuan/actions.ts"
Cohesion: 0.60
Nodes (4): go(), kasirCatatBayar(), num(), tandaiSudahBayar()

### Community 126 - "kas/page.tsx"
Cohesion: 0.43
Nodes (6): cocokkan(), cocokkanKas(), go(), num(), selisihKas(), tutupKas()

### Community 127 - "auth.ts"
Cohesion: 0.08
Nodes (21): Masuk, metadata, metadata, PksSiap, Row, SUMBER, BaruManifest(), metadata (+13 more)

### Community 128 - "pegawai/page.tsx"
Cohesion: 0.17
Nodes (14): Cuti, CutiPeg, Dok, jam(), JENIS_CUTI, metadata, Papan, Pegawai() (+6 more)

### Community 129 - "jemput/aksi.ts"
Cohesion: 0.50
Nodes (5): JemputHasil, kirimJemput(), s(), JemputForm(), LAYANAN_JEMPUT

### Community 130 - "TabBar.tsx"
Cohesion: 0.36
Nodes (7): Sidebar(), Tab, DenganParam(), IsiTab(), Tab, TabBar(), isActive()

### Community 131 - "react"
Cohesion: 0.10
Nodes (10): HppOtomatis(), MarketingField(), MetodeBayar(), RincianBarang(), RuteFilter(), RuteItem, SuratJalanField(), StandardList() (+2 more)

### Community 133 - "arus/page.tsx"
Cohesion: 0.13
Nodes (8): IKON_FASE, metadata, MODA, MODA_KEY, Param, PERAN_ARUS, Row, TUGAS

### Community 134 - "kehadiran/route.ts"
Cohesion: 0.83
Nodes (3): GET(), ok(), sel()

### Community 135 - "Rencana Penyempurnaan Aplikasi"
Cohesion: 0.25
Nodes (7): Aturan kerja yang tetap, Rencana Penyempurnaan Aplikasi, Tahap 0 — Sebelum simulasi (minggu ini), Tahap 1 — Setelah simulasi (1–2 minggu), Tahap 2 — Pengenalan wajah (2–4 minggu), Tahap 3 — Operasional, Tahap 4 — Pertumbuhan

### Community 136 - "input-absen/page.tsx"
Cohesion: 0.22
Nodes (8): inputAbsen(), waktuOk(), Cab, dynamic, Hari, metadata, SUMBER, wita()

### Community 137 - "akun/page.tsx"
Cohesion: 0.24
Nodes (10): ke(), ubahProfil(), Akun(), hpTampil(), inisial(), metadata, Profil, tgl() (+2 more)

### Community 138 - "alur-kasir-keuangan.cjs"
Cohesion: 0.18
Nodes (8): asUser(), { chromium }, DB, { execFileSync }, fs, ok(), sepat(), sql()

### Community 139 - "penganalisis-aplikasi.md"
Cohesion: 0.40
Nodes (4): Aturan tetap proyek (baca dulu), Cara bekerja, Format laporan, Ruang lingkup analisis

### Community 140 - "KlaimKartu.tsx"
Cohesion: 0.33
Nodes (7): ST, ubahKlaim(), usulKlaim(), JENIS, Klaim, KlaimKartu(), STATUS_KLAIM

### Community 141 - "arus.ts"
Cohesion: 0.21
Nodes (15): Aksi, aksiBerikut(), ArahArus, arahArus(), BarisArus, FASE_KELUAR, FASE_MASUK, FaseArus (+7 more)

### Community 142 - "Persiapan Simulasi Aplikasi"
Cohesion: 0.29
Nodes (6): A. Syarat sebelum simulasi (centang semua), B. Absensi (wajib semua karyawan), C. Skenario per peran (urutan alur barang), D. Yang diawasi saat simulasi, E. Setelah simulasi, Persiapan Simulasi Aplikasi

### Community 143 - "unduh/route.ts"
Cohesion: 0.32
Nodes (5): Baris, Ekspor, GET(), sel(), wkt()

### Community 144 - "tagihan/[id]/page.tsx"
Cohesion: 0.12
Nodes (29): Detail, metadata, STATUS, TagihanDetail(), LABEL, metadata, Row, TABS (+21 more)

### Community 145 - "vitest"
Cohesion: 0.11
Nodes (4): deps, repo, base, vitest

### Community 146 - "pegawai/actions.ts"
Cohesion: 0.36
Nodes (9): ajukanCuti(), aturShift(), hapusDokumen(), kembali(), putusCuti(), putusCutiPegawai(), selesai(), simpanDokumen() (+1 more)

### Community 147 - "koreksi/page.tsx"
Cohesion: 0.38
Nodes (5): ke(), koreksiStatus(), dynamic, metadata, STATUS

### Community 148 - "resi/[id]/page.tsx"
Cohesion: 0.12
Nodes (4): Detail, METODE_BAYAR, PayInfo, Pod

### Community 149 - "react-dom"
Cohesion: 0.50
Nodes (3): react-dom@^19.0.0, BottomSheet(), react-dom

### Community 150 - "ModaField.tsx"
Cohesion: 0.67
Nodes (3): modaTersedia(), ModaField(), SEMUA

### Community 152 - "Sinkronisasi Stitch "Kamil Logistik Transit System" (proyek 7428375889446994363) — status"
Cohesion: 0.25
Nodes (7): Catatan desain dari Stitch, Celah (butuh backend, bukan hanya tampilan — perlu persetujuan sebelum migrasi/produksi), Driver (dikerjakan), Selesai di branch ini (belum dipasang ke produksi), Sinkronisasi Stitch "Kamil Logistik Transit System" (proyek 7428375889446994363) — status, Sudah ada di kode (dipertahankan), Urutan kerja usulan

### Community 153 - "Audit spesifikasi vs implementasi (Kamil Logistik)"
Cohesion: 0.22
Nodes (8): 1. Dua jalur masuk dan dua arah, 2. Sembilan tahap dan pengecualian, 3. State machine dan sinkronisasi, 4. Fitur penunjang, 5. Peran, hak akses, audit, 6. Rencana perbaikan, Audit spesifikasi vs implementasi (Kamil Logistik), Pembaruan setelah perbaikan (migrasi 028 sampai 030)

### Community 154 - "ekspor/[jenis]/route.ts"
Cohesion: 0.36
Nodes (5): GET(), KOLOM, sel(), tgl(), tglOk()

### Community 155 - "Calculator.tsx"
Cohesion: 0.32
Nodes (7): Calculator(), hitung(), emptyItem(), Item, num(), Result, Route

### Community 156 - "Kolaborasi dengan Google Antigravity"
Cohesion: 0.25
Nodes (7): Aturan repo, Aturan UI wajib, Cara menyambung, Kolaborasi dengan Google Antigravity, Pembagian kerja yang disarankan, Tujuan perombakan (arahan pemilik), Urutan halaman

### Community 157 - "AbsenKartu.tsx"
Cohesion: 0.38
Nodes (6): AbsenKartu(), jam(), JENIS, St, STATUS, tgl()

### Community 158 - "PengirimLangganan.tsx"
Cohesion: 0.70
Nodes (3): cariLangganan(), Langganan, PengirimLangganan()

### Community 159 - "middleware.ts"
Cohesion: 0.40
Nodes (3): @supabase/ssr@^0.6.1, config, @supabase/ssr

### Community 160 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, start, typecheck

### Community 161 - "Scene3D.tsx"
Cohesion: 0.29
Nodes (6): AMBER, Box, BOXES, MINT, SUN, TEAL

### Community 162 - "penerimaSerah.ts"
Cohesion: 0.40
Nodes (5): Aturan, ATURAN, cocok(), penerimaDisarankan(), Petugas

### Community 165 - "LoginHelp.tsx"
Cohesion: 0.50
Nodes (4): LoginHelp(), Opsi, OPSI, waLinkBantuanLogin()

### Community 166 - "TimbangForm.tsx"
Cohesion: 0.83
Nodes (3): angka(), fmt(), TimbangForm()

### Community 168 - "gudang/page.tsx"
Cohesion: 0.21
Nodes (12): bypassPic(), kembali(), simpanQc(), tempatkanResi(), dynamic, Gudang(), metadata, Papan (+4 more)

### Community 169 - "useRealtimeNotif.ts"
Cohesion: 0.40
Nodes (3): @supabase/supabase-js@^2.119.0, OpsiRealtime, @supabase/supabase-js

### Community 172 - "Pertanyaan terbuka (butuh keputusan pemilik)"
Cohesion: 0.40
Nodes (4): Asumsi yang dipakai pada Sales Marketing, Depo, dan serah otomatis (8 Des 2026), Perlu data atau pengukuran dulu, Perlu keputusan bisnis, Pertanyaan terbuka (butuh keputusan pemilik)

## Knowledge Gaps
- **10 isolated node(s):** `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1196 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `pegawai/page.tsx`, `FollowupCard.tsx`, `RevisiPanel.tsx`, `pusat.ts`, `react`, `arus/page.tsx`, `(publik)/[slug]/page.tsx`, `TabBar.tsx`, `input-absen/page.tsx`, `akun/page.tsx`, `lib/seo.ts`, `konten/actions.ts`, `staffRpc`, `KlaimKartu.tsx`, `manifest/[id]/page.tsx`, `react`, `tagihan/[id]/page.tsx`, `kehadiran/page.tsx`, `pegawai/actions.ts`, `koreksi/page.tsx`, `resi/[id]/page.tsx`, `app/masuk/page.tsx`, `publicView.ts`, `alokasi/page.tsx`, `owner/page.tsx`, `[resi]/page.tsx`, `breadcrumbLd`, `ongkir/page.tsx`, `PeranDashboard.tsx`, `AbsenKartu.tsx`, `middleware.ts`, `app/actions.ts`, `rekrutmen/actions.ts`, `StaffHome.tsx`, `gudang/page.tsx`, `OwnerDashboard.tsx`, `offline/page.tsx`, `Icon`, `JemputKartu.tsx`, `ringkasan/page.tsx`, `(publik)/page.tsx`, `DriverTugas.tsx`, `admin-actions.ts`, `AbsenForm.tsx`, `tinjau/page.tsx`, `KendalaPanel.tsx`, `StaffShell.tsx`, `Daftar.tsx`, `app/laporan/page.tsx`, `lamaran/page.tsx`, `web/package.json`, `publicRpcResult`, `cod/actions.ts`, `pod/page.tsx`, `alokasi/page.tsx`, `HubDashboard.tsx`, `kehadiran/[id]/page.tsx`, `src/app/layout.tsx`, `PublikLayout`, `PanduanAwal.tsx`, `panduan-lanjutan.tsx`, `karir/page.tsx`, `ManifestPindai.tsx`, `queue.ts`, `getRoutePairs`, `hapus-resi/page.tsx`, `publicRpc.ts`, `resi/[id]/cetak/page.tsx`, `pindai/actions.ts`, `dependencies`, `lib/seo.ts`, `bayar-tujuan/actions.ts`, `kas/page.tsx`, `auth.ts`?**
  _High betweenness centrality (0.145) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `requireRole()` (e.g. with `Ruang lingkup analisis` and `Dokumen proyek (baca sebelum mengubah)`) actually correct?**
  _`requireRole()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `RevisiPanel.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._
- **Why does `staffRpc()` connect `staffRpc` to `pegawai/page.tsx`, `FollowupCard.tsx`, `RevisiPanel.tsx`, `arus/page.tsx`, `kehadiran/route.ts`, `input-absen/page.tsx`, `akun/page.tsx`, `next`, `konten/actions.ts`, `KlaimKartu.tsx`, `manifest/[id]/page.tsx`, `react`, `unduh/route.ts`, `kehadiran/page.tsx`, `pegawai/actions.ts`, `koreksi/page.tsx`, `resi/[id]/page.tsx`, `tagihan/[id]/page.tsx`, `app/masuk/page.tsx`, `alokasi/page.tsx`, `ekspor/[jenis]/route.ts`, `PeranDashboard.tsx`, `AbsenKartu.tsx`, `PengirimLangganan.tsx`, `app/actions.ts`, `rekrutmen/actions.ts`, `gudang/page.tsx`, `Icon`, `JemputKartu.tsx`, `ringkasan/page.tsx`, `DriverTugas.tsx`, `admin-actions.ts`, `tinjau/page.tsx`, `KendalaPanel.tsx`, `Daftar.tsx`, `app/laporan/page.tsx`, `lamaran/page.tsx`, `cod/actions.ts`, `pod/page.tsx`, `alokasi/page.tsx`, `kehadiran/[id]/page.tsx`, `queue.ts`, `hapus-resi/page.tsx`, `resi/[id]/cetak/page.tsx`, `pindai/actions.ts`, `bayar-tujuan/actions.ts`, `kas/page.tsx`, `auth.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `pusat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06854838709677419 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `FollowupCard.tsx`, `jemput/aksi.ts`, `RevisiPanel.tsx`, `pusat.ts`, `TabBar.tsx`, `OwnerDashboard.tsx`, `lib/seo.ts`, `next`, `konten/actions.ts`, `KlaimKartu.tsx`, `staffRpc`, `manifest/[id]/page.tsx`, `react`, `tagihan/[id]/page.tsx`, `PublikLayout`, `react-dom`, `ModaField.tsx`, `alokasi/page.tsx`, `publicView.ts`, `[resi]/page.tsx`, `Calculator.tsx`, `PeranDashboard.tsx`, `PengirimLangganan.tsx`, `Scene3D.tsx`, `rekrutmen/actions.ts`, `LoginHelp.tsx`, `StaffHome.tsx`, `TimbangForm.tsx`, `useRealtimeNotif.ts`, `Icon`, `JemputKartu.tsx`, `(publik)/page.tsx`, `DriverTugas.tsx`, `AbsenForm.tsx`, `tinjau/page.tsx`, `KendalaPanel.tsx`, `StaffShell.tsx`, `Daftar.tsx`, `Toast.tsx`, `lamaran/page.tsx`, `web/package.json`, `publicRpcResult`, `HubDashboard.tsx`, `src/app/layout.tsx`, `PanduanAwal.tsx`, `karir/page.tsx`, `ManifestPindai.tsx`, `LamarForm.tsx`, `queue.ts`, `getRoutePairs`, `klaim/aksi.ts`, `publicRpc.ts`, `resi/[id]/cetak/page.tsx`, `pindai/actions.ts`, `CariPilih`, `dependencies`, `InvoiceForm.tsx`, `lib/seo.ts`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._