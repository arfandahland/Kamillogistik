# Graph Report - Kamillogistik  (2026-12-09)

## Corpus Check
- 1735 files · ~652,293 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 42 file(s) not represented in the graph (top: .csv 35, (none) 4, .example 1)

## Summary
- 2942 nodes · 7435 edges · 166 communities (145 shown, 21 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 35 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `055341a9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- CLAUDE.md
- FollowupCard.tsx
- RevisiPanel.tsx
- pusat.ts
- pindai/actions.ts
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
- harga-publik/page.tsx
- kehadiran/page.tsx
- (publik)/layout.tsx
- waLink
- steps
- app/masuk/page.tsx
- publicView.ts
- preview.py
- ongkir/page.tsx
- [resi]/page.tsx
- resi/[id]/page.tsx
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
- publicRpc.ts
- admin-actions.ts
- skenario.cjs
- Per peran
- AbsenForm.tsx
- design_system.py
- tinjau/page.tsx
- Analisis kekurangan aplikasi (November 2026)
- SubmitButton.tsx
- StaffShell.tsx
- Daftar.tsx
- resi.ts
- app/laporan/page.tsx
- LamarForm.tsx
- resi.test.ts
- DesignSystemGenerator
- lamaran/page.tsx
- web/package.json
- qr/page.tsx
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
- auth.ts
- src/app/layout.tsx
- Runbook: menjalankan, menguji, memasang, memulihkan
- PanduanAwal.tsx
- Pre-Delivery Checklist (canonical — the only one)
- Quick Reference
- panduan-lanjutan.tsx
- ui-ux-designer.md
- fake-supabase.mjs
- C. APLIKASI PETUGAS `/app` (Tema Malam Kamil)
- hpTampil
- karir/page.tsx
- CariPilih
- audit-tampilan.cjs
- depo/actions.ts
- sw.js
- dokumen.ts
- laporan.cjs
- tariff.ts
- staffText.ts
- queue.ts
- offline/page.tsx
- hapus-resi/page.tsx
- KlaimKartu.tsx
- Peta arsitektur
- Keputusan bisnis dan utang teknis
- resi/[id]/cetak/page.tsx
- timbang/actions.ts
- margin/page.tsx
- dependencies
- audit-semua-peran.cjs
- _resolve_color_mode
- chat.test.ts
- abs
- kehadiran/[id]/page.tsx
- bayar-tujuan/actions.ts
- kas/page.tsx
- AUDIT-11-POIN.md
- pegawai/page.tsx
- laba-rugi/page.tsx
- TabBar.tsx
- react
- _flatten_tokens
- Calculator.tsx
- kehadiran/route.ts
- Rencana Penyempurnaan Aplikasi
- input-absen/page.tsx
- app/app/layout.tsx
- alur-kasir-keuangan.cjs
- penganalisis-aplikasi.md
- ketentuan.ts
- PengirimLangganan.tsx
- Persiapan Simulasi Aplikasi
- unduh/route.ts
- tagihan/[id]/page.tsx
- core/package.json
- ResiForm.tsx
- koreksi/page.tsx
- InvoiceForm.tsx
- react-dom
- ModaField.tsx
- owner/page.tsx
- Sinkronisasi Stitch "Kamil Logistik Transit System" (proyek 7428375889446994363) — status
- Audit spesifikasi vs implementasi (Kamil Logistik)
- TeruskanPanel.tsx
- AppShell.tsx
- Kolaborasi dengan Google Antigravity
- PolesUI.tsx
- TabTopik.tsx
- middleware.ts
- scripts
- penerimaSerah.ts
- useRealtimeNotif.ts
- Pertanyaan terbuka (butuh keputusan pemilik)

## God Nodes (most connected - your core abstractions)
1. `staffRpc()` - 266 edges
2. `next` - 214 edges
3. `Icon()` - 144 edges
4. `requireRole()` - 132 edges
5. `react` - 102 edges
6. `BackLink()` - 87 edges
7. `tanggalWaktu()` - 77 edges
8. `rupiah()` - 61 edges
9. `SubmitButton()` - 58 edges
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

## Communities (166 total, 21 thin omitted)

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
Nodes (29): Aksi, AKUN, ARUS, BAYARTUJ, CARI, CODM, DARIDEPO, DIHUBUNGI (+21 more)

### Community 4 - "pindai/actions.ts"
Cohesion: 0.18
Nodes (5): bunyi(), HasilCari, HINTS, Pemindai(), Props

### Community 5 - "(publik)/[slug]/page.tsx"
Cohesion: 0.11
Nodes (41): dynamicParams, find(), generateMetadata(), generateStaticParams(), revalidate, RoutePage(), WilayahPage(), faqLd() (+33 more)

### Community 6 - "flow.cjs"
Cohesion: 0.18
Nodes (11): act(), { chromium }, ctxFor(), invoiceKasir(), login(), noOverflow(), ok(), pilihTujuan() (+3 more)

### Community 7 - "status.ts"
Cohesion: 0.13
Nodes (18): Place, RouteService, ShipmentRecord, TrackEvent, buildEvents(), DEMO_ROUTES, DEMO_SHIPMENTS, ev() (+10 more)

### Community 8 - "OwnerDashboard.tsx"
Cohesion: 0.12
Nodes (26): Fin, Keuangan(), metadata, AreaChart(), BarChart(), BULAN, CountUp(), Donut() (+18 more)

### Community 9 - "lib/seo.ts"
Cohesion: 0.16
Nodes (20): metadata, Kontak(), metadata, KOMITMEN, metadata, Tentang(), AngkaHitung(), PATH (+12 more)

### Community 10 - "next"
Cohesion: 0.04
Nodes (51): dynamic, metadata, STATUS, Armada, metadata, metadata, metadata, Masuk (+43 more)

### Community 11 - "konten/actions.ts"
Cohesion: 0.09
Nodes (34): geserKonten(), hapusKonten(), Hasil, muatBawaan(), segar(), simpanKonten(), BuktiShowcase(), JENIS (+26 more)

### Community 12 - "staffRpc"
Cohesion: 0.05
Nodes (47): GET(), dynamic, num(), POST(), dynamic, Item, gantiQr(), metadata (+39 more)

### Community 13 - "Naskah Narasi: Alur Kerja Kamil Logistik Express"
Cohesion: 0.13
Nodes (14): Bagian 01: Alur Resi Kamil Logistik Express, Bagian 02: Peta Besar, Bagian 03: Sebelum Resi Terbit, Bagian 04: Kasir Menerbitkan Resi, Bagian 05: Gudang Asal, Bagian 06: Urusan Uang, Bagian 07: Manifest dan Keberangkatan, Bagian 08: Perjalanan dan Tiba (+6 more)

### Community 14 - "manifest/[id]/page.tsx"
Cohesion: 0.06
Nodes (57): bypassPic(), kembali(), pilihTerusan(), simpanQc(), tempatkanResi(), dynamic, Gudang(), metadata (+49 more)

### Community 15 - "react"
Cohesion: 0.25
Nodes (14): HasilKaryawan, koreksiAbsen(), OFFSET, resetPin(), resetWajah(), segarkan(), simpanCabang(), simpanKaryawan() (+6 more)

### Community 16 - "harga-publik/page.tsx"
Cohesion: 0.30
Nodes (8): back(), segarkan(), simpanCatatan(), simpanHarga(), tambahHarga(), ASAL, Baris, metadata

### Community 17 - "kehadiran/page.tsx"
Cohesion: 0.24
Nodes (11): Cab, dynamic, fmtMenit(), Hari, Kehadiran(), metadata, ok(), Peg (+3 more)

### Community 18 - "(publik)/layout.tsx"
Cohesion: 0.12
Nodes (16): PublikLayout(), TABS, AutoLabel(), Aksi, AWAL, ChatBot(), Pesan, Gerak() (+8 more)

### Community 19 - "waLink"
Cohesion: 0.10
Nodes (32): NotFound(), BeratVolumetrik(), FAQ, metadata, Jadwal(), metadata, revalidate, Jemput() (+24 more)

### Community 20 - "steps"
Cohesion: 0.11
Nodes (17): SITE_URL, jobs, uji, name, on, pull_request, push, branches (+9 more)

### Community 21 - "app/masuk/page.tsx"
Cohesion: 0.09
Nodes (22): ganti(), GET(), dynamic, Masuk, masukGoogle(), metadata, PESAN, LoginHelp() (+14 more)

### Community 22 - "publicView.ts"
Cohesion: 0.17
Nodes (14): Proses(), ICON, ResiStepper(), SHORT, SHORT_MODA, maskName(), MODA_KATA, PUBLIC_STEPS (+6 more)

### Community 23 - "preview.py"
Cohesion: 0.09
Nodes (19): _button_outline_text_color(), _contrast_ratio(), _derive_dark_palette(), _palette_is_dark(), _relative_luminance(), resolve_preview_locale(), safe_slug(), _select_palette_for_mode() (+11 more)

### Community 24 - "ongkir/page.tsx"
Cohesion: 0.08
Nodes (11): POST(), metadata, Ongkir(), ASAL, Baris, Catatan, muatDaftarHarga(), repo (+3 more)

### Community 25 - "[resi]/page.tsx"
Cohesion: 0.10
Nodes (23): dynamic, POST(), GET(), alt, contentType, dynamic, Og(), size (+15 more)

### Community 26 - "resi/[id]/page.tsx"
Cohesion: 0.12
Nodes (4): Detail, METODE_BAYAR, PayInfo, Pod

### Community 27 - "Panduan untuk Pak Kamil (cukup lewat HP)"
Cohesion: 0.12
Nodes (15): Animasi proses, Aplikasi petugas (alamat: `/masuk`), Bagaimana sistem ini dijalankan, Cara minta perubahan (selalu lewat chat dengan Claude), Dashboard Pemilik (hanya memantau), Hal yang perlu diketahui, Invoice dan pembayaran, Lowongan kerja, konten website, dan akun baru (+7 more)

### Community 28 - "PeranDashboard.tsx"
Cohesion: 0.17
Nodes (29): Beranda(), KendalaBadge(), PerluTindak(), Angka(), DepoDash(), DepoData, GudangDash(), GudangData (+21 more)

### Community 29 - "Login dengan Gmail (Google)"
Cohesion: 0.25
Nodes (7): 1. Buat kunci di Google Cloud, 2. Aktifkan di Supabase, 3. Alamat kembali, 4. Matikan pendaftaran bebas (penting), 5. Nyalakan tombol, Cara pakai, Login dengan Gmail (Google)

### Community 30 - "status.ts"
Cohesion: 0.10
Nodes (29): Aksi, aksiBerikut(), ArahArus, arahArus(), BarisArus, FASE_KELUAR, FASE_MASUK, FaseArus (+21 more)

### Community 31 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, incremental, isolatedModules, jsx, lib, paths, plugins (+4 more)

### Community 32 - "Kamil Logistik Express"
Cohesion: 0.17
Nodes (11): Berikutnya, Catatan data (perlu konfirmasi Fase 0), Fitur inti, Fitur tambahan (migrasi 014-018), Identitas visual (dari materi promosi), Kamil Logistik Express, Keamanan dan uji penetrasi, Pricelist dan data (+3 more)

### Community 33 - "app/actions.ts"
Cohesion: 0.22
Nodes (16): back(), buatResi(), catatTerima(), lanjut(), num(), periksa(), serahkan(), simpanKetentuan() (+8 more)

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
Cohesion: 0.08
Nodes (76): TinjauAbsen(), ArmadaHalaman(), Arus(), Baru(), BayarTujuan(), Cod(), DariDepo(), DepoLangsung() (+68 more)

### Community 49 - "validate_data.py"
Cohesion: 0.09
Nodes (38): _catalog_date(), _check_app_interface_contract(), _check_catalog_contract(), _check_catalog_summary(), _check_chart_contract(), _check_color_contract(), _check_core_data_contract(), _check_file() (+30 more)

### Community 52 - "Peta 25 fitur untuk tiap akun"
Cohesion: 0.13
Nodes (14): 1. Pemilik (hanya memantau), 2. Kepala gudang (Manajer), 3. Kasir (mitra), 4. Kurir, 5. Staf gudang, 6. Sopir kontainer, 7. HRD, 8. Admin konten (+6 more)

### Community 53 - "JemputKartu.tsx"
Cohesion: 0.22
Nodes (13): batalTugasJemput(), catatJemput(), jejakJemput(), ST, tugaskanJemput(), ubahJemput(), metadata, Jemput (+5 more)

### Community 54 - "KondisiForm.tsx"
Cohesion: 0.20
Nodes (9): kecilkan(), KONDISI, tambah(), Inspection, InspectionStage, isProblem(), KEMASAN_LABEL, KONDISI_LABEL (+1 more)

### Community 55 - "Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik"
Cohesion: 0.10
Nodes (20): 0. Ringkasan untuk rapat (1 halaman), 10. Keputusan yang dibutuhkan dari tim, 11. Yang belum saya verifikasi dari kode, 1. Peran dan jobdesk MV, 2.1 Atribut wajib tiap pengiriman, 2.2 Masalah yang ditemukan di kode saat ini, 2.3 Matriks akses modul MV, 2.4 Penjualan per cabang: terkelompok dan filter pintar (+12 more)

### Community 57 - "ringkasan/page.tsx"
Cohesion: 0.11
Nodes (20): Catatan(), metadata, NAMA, Row, dynamic, Lane, LANE_LABEL, metadata (+12 more)

### Community 58 - "(publik)/page.tsx"
Cohesion: 0.17
Nodes (22): Home(), JANGKAUAN, KIRIM, LANGKAH, LAYANAN, metadata, revalidate, USP (+14 more)

### Community 59 - "publicRpc.ts"
Cohesion: 0.18
Nodes (13): laporTugasJemput(), ambilJemputResi(), DriverTugas(), DriverTugasData, peta(), tgl(), WAKTU, peta() (+5 more)

### Community 60 - "admin-actions.ts"
Cohesion: 0.14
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

### Community 68 - "SubmitButton.tsx"
Cohesion: 0.07
Nodes (27): metadata, METODE, Row, metadata, Row, ST, C, dynamic (+19 more)

### Community 69 - "StaffShell.tsx"
Cohesion: 0.17
Nodes (14): Ctx, NavIndukProvider(), Me, StaffShell(), Tab, PERAN_CARI, grupPusat(), PERAN_PUSAT (+6 more)

### Community 70 - "Daftar.tsx"
Cohesion: 0.07
Nodes (31): IKON_FASE, metadata, MODA, MODA_KEY, Param, PERAN_ARUS, Row, TUGAS (+23 more)

### Community 71 - "resi.ts"
Cohesion: 0.08
Nodes (41): KodeResi(), Pemindai, PemindaiPublik(), BULAN, CaraMasuk, explainResi(), formatResi(), isManifestCode() (+33 more)

### Community 72 - "app/laporan/page.tsx"
Cohesion: 0.32
Nodes (11): akhirBulan(), awalBulan(), bulanIni(), EKSPOR, geser(), iso(), Laporan, LaporanPemilik() (+3 more)

### Community 73 - "LamarForm.tsx"
Cohesion: 0.05
Nodes (40): JemputHasil, kirimJemput(), s(), kirimLamaran(), LamarHasil, s(), kirimKlaim(), KlaimHasil (+32 more)

### Community 75 - "DesignSystemGenerator"
Cohesion: 0.11
Nodes (4): DesignSystemGenerator, _filter_anti_patterns_for_mode(), _resolve_dial(), apply_decision_rules()

### Community 76 - "lamaran/page.tsx"
Cohesion: 0.10
Nodes (19): GET(), KOLOM, sel(), tgl(), tglOk(), hapusLamaran(), ubahLamaran(), GUDANG (+11 more)

### Community 77 - "web/package.json"
Cohesion: 0.21
Nodes (12): devDependencies, @types/node@^22, @types/react@^19, @types/react-dom@^19, typescript@^5.6.0, name, private, version (+4 more)

### Community 78 - "qr/page.tsx"
Cohesion: 0.14
Nodes (14): Cabang, dynamic, metadata, QrAbsen(), CetakManifest(), dynamic, M, metadata (+6 more)

### Community 79 - "cod/actions.ts"
Cohesion: 0.52
Nodes (5): catatCod(), go(), konfirmasiCod(), num(), tolakCod()

### Community 80 - "pod/page.tsx"
Cohesion: 0.36
Nodes (7): Doc, dynamic, Kotak(), metadata, PodCetak(), barcodeSvg(), ketentuanVer()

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
Nodes (98): angka(), balik(), buatLinkVendor(), cabutLinkVendor(), daftarSJ(), desimal(), flag(), go() (+90 more)

### Community 85 - "lib/repo.ts"
Cohesion: 0.09
Nodes (30): GET(), isValidResi(), ASAL_HARGA, AsalHarga, Baris, cariHarga(), cariHargaBalik(), CATATAN_BALIK (+22 more)

### Community 86 - "HubDashboard.tsx"
Cohesion: 0.27
Nodes (8): Spark(), Agenda, HubDashboard(), HubData, jam(), PERAN, STMAN, wkt()

### Community 87 - "ref_playwright"
Cohesion: 0.25
Nodes (3): { chromium }, { chromium, devices }, PAGES

### Community 88 - "json"
Cohesion: 0.22
Nodes (5): _object_without_duplicates(), parse_decision_rules(), _validate_action(), dump(), rows()

### Community 89 - "auth.ts"
Cohesion: 0.06
Nodes (28): metadata, PksSiap, Row, SUMBER, metadata, metadata, metadata, Row (+20 more)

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

### Community 99 - "hpTampil"
Cohesion: 0.20
Nodes (11): ST, ubahCalonMitra(), aksiCatatanDepo(), CalonMitra, CalonMitraKartu(), JENIS, STATUS_MITRA, CatatanDepoKartu() (+3 more)

### Community 100 - "karir/page.tsx"
Cohesion: 0.16
Nodes (15): Karir(), metadata, LANGKAH, MANFAAT, metadata, Mitra(), Buka, LamarCtx (+7 more)

### Community 101 - "CariPilih"
Cohesion: 0.40
Nodes (9): CariPilih(), ambil(), buka(), pasang(), pasangChip(), pindai(), sinkron(), Item (+1 more)

### Community 102 - "audit-tampilan.cjs"
Cohesion: 0.17
Nodes (8): AKUN, { chromium }, fs, PILIH, VP, bwip, { chromium }, fs

### Community 103 - "depo/actions.ts"
Cohesion: 0.33
Nodes (6): catatBarangLangsung(), catatSelisih(), tutupSelisih(), Recon, ReconPanel(), Resi

### Community 105 - "dokumen.ts"
Cohesion: 0.23
Nodes (11): pdf-lib@^1.17.1, Baris, DataBeritaAcara, DataInvoice, DataSuratJalan, isi(), mulai(), pdfBeritaAcaraTertinggal() (+3 more)

### Community 106 - "laporan.cjs"
Cohesion: 0.38
Nodes (6): { chromium }, data, esc(), fs, img(), sections

### Community 107 - "tariff.ts"
Cohesion: 0.10
Nodes (15): applyRounding(), assertPositiveFinite(), calculateTariff(), DEFAULT_VOLUMETRIC_DIVISOR, Dimensions, PieceInput, RoundingMode, ServiceParams (+7 more)

### Community 108 - "staffText.ts"
Cohesion: 0.11
Nodes (19): buildInsights(), idr(), Insight, OwnerDashboard, percentChange(), rupiahRingkas(), ACTION_LABEL, CAN_CREATE_ORDER (+11 more)

### Community 109 - "queue.ts"
Cohesion: 0.21
Nodes (13): AntreanOffline(), kecilkan(), PodForm(), kirim(), pilihFoto(), db(), ItemAntrean, JenisAntrean (+5 more)

### Community 111 - "hapus-resi/page.tsx"
Cohesion: 0.25
Nodes (5): hapusResi(), Baris, metadata, STATUS, PilihSemua()

### Community 112 - "KlaimKartu.tsx"
Cohesion: 0.33
Nodes (7): ST, ubahKlaim(), usulKlaim(), JENIS, Klaim, KlaimKartu(), STATUS_KLAIM

### Community 113 - "Peta arsitektur"
Cohesion: 0.22
Nodes (8): Gambaran besar, Jadwal kapal dan POD (migrasi 111), Peta arsitektur, Peta folder, Tabel penting, Tampilan, Tugas Driver otomatis (migrasi 112), Variabel lingkungan

### Community 114 - "Keputusan bisnis dan utang teknis"
Cohesion: 0.18
Nodes (10): Desain Stitch = rekomendasi tampilan (arahan pemilik, 9 Des 2026), Fondasi Kamil Logistik Core (branch feat/kamil-logistik-core), Gagasan yang disetujui untuk dipertimbangkan (belum dikerjakan), Keputusan bisnis dan utang teknis, Keputusan yang berlaku, PIC Pelabuhan = Admin Depo (keputusan pemilik, 9 Des 2026), Sales Marketing, jenis Admin Depo, serah terima disarankan (migrasi 114 dan 115, Des 2026), Selesai (Des 2026) (+2 more)

### Community 115 - "resi/[id]/cetak/page.tsx"
Cohesion: 0.23
Nodes (9): Cetak(), D, dynamic, metadata, Label(), LabelData, LabelStudio(), Ukuran (+1 more)

### Community 116 - "timbang/actions.ts"
Cohesion: 0.39
Nodes (6): cariBarangTimbang(), num(), timbangBarang(), angka(), fmt(), TimbangForm()

### Community 117 - "margin/page.tsx"
Cohesion: 0.47
Nodes (5): Lap, Margin(), metadata, tglOk(), wita()

### Community 118 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, bwip-js@^4.11.4, idb@^8.0.0, @kamil/core@*, next@^15.1.0, react@^19.0.0, @zxing/browser@^0.2.1, @zxing/library@^0.23.0 (+5 more)

### Community 119 - "audit-semua-peran.cjs"
Cohesion: 0.29
Nodes (5): AKUN, { chromium, devices }, fs, PUBLIK, TAUTAN

### Community 120 - "_resolve_color_mode"
Cohesion: 0.33
Nodes (3): _query_wants_dark(), _resolve_color_mode(), _style_is_dark_primary()

### Community 123 - "abs"
Cohesion: 0.08
Nodes (34): GET(), revalidate, GET(), revalidate, Hub(), metadata, revalidate, Artikel() (+26 more)

### Community 124 - "kehadiran/[id]/page.tsx"
Cohesion: 0.36
Nodes (7): D, dynamic, fmt(), KehadiranPegawai(), metadata, ok(), tgl()

### Community 125 - "bayar-tujuan/actions.ts"
Cohesion: 0.60
Nodes (4): go(), kasirCatatBayar(), num(), tandaiSudahBayar()

### Community 126 - "kas/page.tsx"
Cohesion: 0.23
Nodes (11): cocokkan(), cocokkanKas(), go(), num(), selisihKas(), tutupKas(), metadata, PILL (+3 more)

### Community 128 - "pegawai/page.tsx"
Cohesion: 0.07
Nodes (40): keluar(), ke(), ubahProfil(), Akun(), hpTampil(), inisial(), metadata, Profil (+32 more)

### Community 129 - "laba-rugi/page.tsx"
Cohesion: 0.32
Nodes (7): Grup, LabaRugi(), Lap, metadata, MODA, tglOk(), wita()

### Community 130 - "TabBar.tsx"
Cohesion: 0.36
Nodes (7): Sidebar(), Tab, DenganParam(), IsiTab(), Tab, TabBar(), isActive()

### Community 131 - "react"
Cohesion: 0.15
Nodes (6): MarketingField(), MetodeBayar(), RincianBarang(), SuratJalanField(), StandardList(), react

### Community 133 - "Calculator.tsx"
Cohesion: 0.32
Nodes (7): Calculator(), hitung(), emptyItem(), Item, num(), Result, Route

### Community 134 - "kehadiran/route.ts"
Cohesion: 0.83
Nodes (3): GET(), ok(), sel()

### Community 135 - "Rencana Penyempurnaan Aplikasi"
Cohesion: 0.25
Nodes (7): Aturan kerja yang tetap, Rencana Penyempurnaan Aplikasi, Tahap 0 — Sebelum simulasi (minggu ini), Tahap 1 — Setelah simulasi (1–2 minggu), Tahap 2 — Pengenalan wajah (2–4 minggu), Tahap 3 — Operasional, Tahap 4 — Pertumbuhan

### Community 136 - "input-absen/page.tsx"
Cohesion: 0.22
Nodes (8): inputAbsen(), waktuOk(), Cab, dynamic, Hari, metadata, SUMBER, wita()

### Community 137 - "app/app/layout.tsx"
Cohesion: 0.38
Nodes (5): AppLayout(), dynamic, metadata, Item, PrioritasBanner()

### Community 138 - "alur-kasir-keuangan.cjs"
Cohesion: 0.18
Nodes (8): asUser(), { chromium }, DB, { execFileSync }, fs, ok(), sepat(), sql()

### Community 139 - "penganalisis-aplikasi.md"
Cohesion: 0.40
Nodes (4): Aturan tetap proyek (baca dulu), Cara bekerja, Format laporan, Ruang lingkup analisis

### Community 140 - "ketentuan.ts"
Cohesion: 0.33
Nodes (5): BATAS_GANTI_RUGI_TANPA_ASURANSI, Ketentuan, KETENTUAN_AKTIF, KETENTUAN, LABEL_PACKING

### Community 141 - "PengirimLangganan.tsx"
Cohesion: 0.70
Nodes (3): cariLangganan(), Langganan, PengirimLangganan()

### Community 142 - "Persiapan Simulasi Aplikasi"
Cohesion: 0.29
Nodes (6): A. Syarat sebelum simulasi (centang semua), B. Absensi (wajib semua karyawan), C. Skenario per peran (urutan alur barang), D. Yang diawasi saat simulasi, E. Setelah simulasi, Persiapan Simulasi Aplikasi

### Community 143 - "unduh/route.ts"
Cohesion: 0.32
Nodes (5): Baris, Ekspor, GET(), sel(), wkt()

### Community 144 - "tagihan/[id]/page.tsx"
Cohesion: 0.12
Nodes (28): Detail, metadata, STATUS, TagihanDetail(), LABEL, metadata, Row, TABS (+20 more)

### Community 145 - "core/package.json"
Cohesion: 0.13
Nodes (16): dependencies, zod@^3.23.0, devDependencies, typescript@^5.6.0, vitest@^2.1.0, typescript, main, name (+8 more)

### Community 146 - "ResiForm.tsx"
Cohesion: 0.60
Nodes (3): Lacak(), metadata, ResiForm()

### Community 147 - "koreksi/page.tsx"
Cohesion: 0.38
Nodes (5): ke(), koreksiStatus(), dynamic, metadata, STATUS

### Community 148 - "InvoiceForm.tsx"
Cohesion: 0.50
Nodes (4): Baris, InvoiceForm(), rp(), SARAN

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

### Community 154 - "TeruskanPanel.tsx"
Cohesion: 0.50
Nodes (3): Hub, Leg, MODA

### Community 156 - "Kolaborasi dengan Google Antigravity"
Cohesion: 0.25
Nodes (7): Aturan repo, Aturan UI wajib, Cara menyambung, Kolaborasi dengan Google Antigravity, Pembagian kerja yang disarankan, Tujuan perombakan (arahan pemilik), Urutan halaman

### Community 159 - "middleware.ts"
Cohesion: 0.40
Nodes (3): @supabase/ssr@^0.6.1, config, @supabase/ssr

### Community 160 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, start, typecheck

### Community 162 - "penerimaSerah.ts"
Cohesion: 0.40
Nodes (5): Aturan, ATURAN, cocok(), penerimaDisarankan(), Petugas

### Community 169 - "useRealtimeNotif.ts"
Cohesion: 0.40
Nodes (3): @supabase/supabase-js@^2.119.0, OpsiRealtime, @supabase/supabase-js

### Community 172 - "Pertanyaan terbuka (butuh keputusan pemilik)"
Cohesion: 0.33
Nodes (5): Asumsi yang dipakai pada Sales Marketing, Depo, dan serah otomatis (8 Des 2026), Perlu data atau pengukuran dulu, Perlu keputusan bisnis, Pertanyaan terbuka (butuh keputusan pemilik), Teknis yang ditunda (risiko lebih besar dari manfaat saat ini)

## Knowledge Gaps
- **10 isolated node(s):** `PGTZ`, `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL`, `SUPABASE_PUBLISHABLE_KEY` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1204 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `pegawai/page.tsx`, `laba-rugi/page.tsx`, `RevisiPanel.tsx`, `FollowupCard.tsx`, `TabBar.tsx`, `(publik)/[slug]/page.tsx`, `input-absen/page.tsx`, `OwnerDashboard.tsx`, `app/app/layout.tsx`, `konten/actions.ts`, `staffRpc`, `lib/seo.ts`, `manifest/[id]/page.tsx`, `react`, `harga-publik/page.tsx`, `kehadiran/page.tsx`, `tagihan/[id]/page.tsx`, `koreksi/page.tsx`, `waLink`, `app/masuk/page.tsx`, `publicView.ts`, `owner/page.tsx`, `ResiForm.tsx`, `[resi]/page.tsx`, `resi/[id]/page.tsx`, `(publik)/layout.tsx`, `PeranDashboard.tsx`, `ongkir/page.tsx`, `PolesUI.tsx`, `TabTopik.tsx`, `middleware.ts`, `app/actions.ts`, `StaffHome.tsx`, `Icon`, `JemputKartu.tsx`, `ringkasan/page.tsx`, `(publik)/page.tsx`, `publicRpc.ts`, `admin-actions.ts`, `AbsenForm.tsx`, `tinjau/page.tsx`, `SubmitButton.tsx`, `Daftar.tsx`, `resi.ts`, `app/laporan/page.tsx`, `LamarForm.tsx`, `lamaran/page.tsx`, `web/package.json`, `qr/page.tsx`, `cod/actions.ts`, `pod/page.tsx`, `alokasi/page.tsx`, `HubDashboard.tsx`, `auth.ts`, `src/app/layout.tsx`, `PanduanAwal.tsx`, `panduan-lanjutan.tsx`, `hpTampil`, `karir/page.tsx`, `depo/actions.ts`, `offline/page.tsx`, `hapus-resi/page.tsx`, `KlaimKartu.tsx`, `resi/[id]/cetak/page.tsx`, `timbang/actions.ts`, `margin/page.tsx`, `dependencies`, `abs`, `kehadiran/[id]/page.tsx`, `bayar-tujuan/actions.ts`, `kas/page.tsx`?**
  _High betweenness centrality (0.145) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `requireRole()` (e.g. with `Ruang lingkup analisis` and `Dokumen proyek (baca sebelum mengubah)`) actually correct?**
  _`requireRole()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PGTZ`, `../../tsconfig.base.json`, `NODE_PATH` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `RevisiPanel.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._
- **Why does `staffRpc()` connect `staffRpc` to `pegawai/page.tsx`, `laba-rugi/page.tsx`, `RevisiPanel.tsx`, `FollowupCard.tsx`, `pindai/actions.ts`, `kehadiran/route.ts`, `input-absen/page.tsx`, `OwnerDashboard.tsx`, `next`, `konten/actions.ts`, `PengirimLangganan.tsx`, `manifest/[id]/page.tsx`, `react`, `harga-publik/page.tsx`, `kehadiran/page.tsx`, `unduh/route.ts`, `koreksi/page.tsx`, `tagihan/[id]/page.tsx`, `app/masuk/page.tsx`, `resi/[id]/page.tsx`, `PeranDashboard.tsx`, `app/actions.ts`, `Icon`, `JemputKartu.tsx`, `ringkasan/page.tsx`, `publicRpc.ts`, `admin-actions.ts`, `tinjau/page.tsx`, `SubmitButton.tsx`, `Daftar.tsx`, `app/laporan/page.tsx`, `lamaran/page.tsx`, `qr/page.tsx`, `cod/actions.ts`, `pod/page.tsx`, `alokasi/page.tsx`, `auth.ts`, `hpTampil`, `depo/actions.ts`, `hapus-resi/page.tsx`, `KlaimKartu.tsx`, `resi/[id]/cetak/page.tsx`, `timbang/actions.ts`, `margin/page.tsx`, `kehadiran/[id]/page.tsx`, `bayar-tujuan/actions.ts`, `kas/page.tsx`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `pusat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07126436781609195 - nodes in this community are weakly interconnected._
- **Why does `bwip-js` connect `dependencies` to `audit-tampilan.cjs`, `web/package.json`, `qr/page.tsx`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._