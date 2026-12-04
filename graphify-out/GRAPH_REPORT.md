# Graph Report - Kamillogistik  (2026-12-04)

## Corpus Check
- 1631 files · ~541,725 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 41 file(s) not represented in the graph (top: .csv 35, (none) 3, .example 1)

## Summary
- 2535 nodes · 6523 edges · 136 communities (122 shown, 14 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a3bb1d94`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- CLAUDE.md
- FollowupCard.tsx
- alokasi/page.tsx
- pusat.ts
- laporan/page.tsx
- (publik)/[slug]/page.tsx
- flow.cjs
- korporat/[id]/page.tsx
- PeranDashboard.tsx
- lib/seo.ts
- karir/page.tsx
- konten/actions.ts
- timbang/page.tsx
- ringkasan/page.tsx
- manifest/[id]/page.tsx
- karyawan/actions.ts
- [resi]/page.tsx
- kehadiran/page.tsx
- tariff.ts
- staffRpc
- steps
- masuk/page.tsx
- publicView.ts
- seed.ts
- ongkir/page.tsx
- input-absen/page.tsx
- chat.ts
- Panduan untuk Pak Kamil (cukup lewat HP)
- OwnerDashboard.tsx
- Login dengan Gmail (Google)
- rekrutmen/page.tsx
- compilerOptions
- Kamil Logistik Express
- publicRpc.ts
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
- getRoutePairs
- validate_data.py
- web/vercel.json
- Peta 25 fitur untuk tiap akun
- getMe
- waLink
- Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik
- vercel.json
- (publik)/layout.tsx
- (publik)/page.tsx
- BackLink.tsx
- app/actions.ts
- skenario.cjs
- Icon
- react
- design_system.py
- preview.py
- Analisis kekurangan aplikasi (November 2026)
- panduan-lanjutan.tsx
- StaffShell.tsx
- mv/actions.ts
- fake-supabase.mjs
- web/package.json
- AbsenForm.tsx
- pindai/actions.ts
- DesignSystemGenerator
- klaim/aksi.ts
- package.json
- owner.ts
- cod/page.tsx
- Audit spesifikasi vs implementasi (Kamil Logistik)
- pentest.cjs
- UI/UX Pro Max - Design Intelligence
- format_ascii_box
- Icon
- lib/repo.ts
- app/baru/page.tsx
- laporan.cjs
- vitest
- KlaimKartu.tsx
- pegawai/page.tsx
- Runbook: menjalankan, menguji, memasang, memulihkan
- PanduanAwal.tsx
- Pre-Delivery Checklist (canonical — the only one)
- Quick Reference
- json
- ui-ux-designer.md
- server.ts
- harga-publik/page.tsx
- TabBar.tsx
- inspection.ts
- surat-jalan/page.tsx
- Calculator.tsx
- status.ts
- sw.js
- vitest
- laporan.cjs
- KendalaPanel.tsx
- resi/[id]/page.tsx
- arus.ts
- Pemindai.tsx
- SJDaftar.tsx
- app/baru/page.tsx
- app/jemput/page.tsx
- Keputusan bisnis dan utang teknis
- resi/[id]/cetak/page.tsx
- Icon.tsx
- src/app/layout.tsx
- supabaseServer
- calon-mitra/page.tsx
- _resolve_color_mode
- arus/page.tsx
- jemput/aksi.ts
- unduh/route.ts
- pusat/page.tsx
- JenisKiriman.tsx
- Scene3D.tsx
- Peta arsitektur
- belum-ditagih/page.tsx
- InvoiceForm.tsx
- owner/page.tsx
- _flatten_tokens
- TeruskanPanel.tsx
- NavInduk.tsx
- Daftar.tsx

## God Nodes (most connected - your core abstractions)
1. `staffRpc()` - 212 edges
2. `next` - 181 edges
3. `Icon()` - 132 edges
4. `requireRole()` - 103 edges
5. `react` - 87 edges
6. `BackLink()` - 74 edges
7. `tanggalWaktu()` - 63 edges
8. `SubmitButton()` - 51 edges
9. `waLink()` - 49 edges
10. `rupiah()` - 48 edges

## Surprising Connections (you probably didn't know these)
- `1. Dua jalur masuk dan dua arah` --references--> `nextStatus()`  [INFERRED]
  docs/AUDIT-SPESIFIKASI.md → packages/core/src/status.ts
- `Dokumen proyek (baca sebelum mengubah)` --references--> `requireRole()`  [INFERRED]
  CLAUDE.md → apps/web/src/lib/auth.ts
- `Matriks peran × halaman` --references--> `requireRole()`  [INFERRED]
  docs/MATRIKS-PERAN.md → apps/web/src/lib/auth.ts
- `Alur data` --references--> `requireRole()`  [INFERRED]
  docs/PETA-ARSITEKTUR.md → apps/web/src/lib/auth.ts
- `ResiDetail()` --indirect_call--> `isProblem()`  [INFERRED]
  apps/web/src/app/app/resi/[id]/page.tsx → packages/core/src/inspection.ts

## Import Cycles
- None detected.

## Communities (136 total, 14 thin omitted)

### Community 0 - "CLAUDE.md"
Cohesion: 0.33
Nodes (5): Agen desain UI/UX, Dokumen proyek (baca sebelum mengubah), graphify, Skill UI/UX Pro Max, Tema Malam Kamil (arahan pemilik, 23 Nov 2026)

### Community 1 - "FollowupCard.tsx"
Cohesion: 0.22
Nodes (14): tandaiDihubungi(), FollowupCard(), FOLLOWUP_LABEL, FollowupItem, FollowupKind, followupLink(), followupMessage(), rp() (+6 more)

### Community 2 - "alokasi/page.tsx"
Cohesion: 0.06
Nodes (66): metadata, Alokasi(), Dok, KIR, LANJUT, LinkV, metadata, MODA (+58 more)

### Community 3 - "pusat.ts"
Cohesion: 0.09
Nodes (23): Aksi, AKUN, ARUS, CARI, CODM, DIHUBUNGI, G(), grupPusatAsli() (+15 more)

### Community 4 - "laporan/page.tsx"
Cohesion: 0.16
Nodes (17): TagihanDetail(), Pratinjau(), dynamic, metadata, PublicInvoice(), dynamic, LBL, metadata (+9 more)

### Community 5 - "(publik)/[slug]/page.tsx"
Cohesion: 0.11
Nodes (40): dynamicParams, find(), generateMetadata(), generateStaticParams(), revalidate, RoutePage(), WilayahPage(), faqLd() (+32 more)

### Community 6 - "flow.cjs"
Cohesion: 0.17
Nodes (11): act(), { chromium }, ctxFor(), invoiceKasir(), login(), noOverflow(), ok(), pilihTujuan() (+3 more)

### Community 7 - "korporat/[id]/page.tsx"
Cohesion: 0.14
Nodes (23): angka(), daftarKorporat(), hapusTarifKhusus(), portalAksi(), simpanArgs(), simpanTarifKhusus(), ubahBasisTagih(), ubahKorporat() (+15 more)

### Community 8 - "PeranDashboard.tsx"
Cohesion: 0.11
Nodes (41): Konten(), metadata, Beranda(), KendalaBadge(), Rekrutmen(), CalonMitraKartu(), Spark(), Agenda (+33 more)

### Community 9 - "lib/seo.ts"
Cohesion: 0.10
Nodes (36): GET(), revalidate, GET(), revalidate, Kontak(), metadata, generateMetadata(), LayananHalaman() (+28 more)

### Community 10 - "karir/page.tsx"
Cohesion: 0.18
Nodes (14): Karir(), metadata, LANGKAH, MANFAAT, metadata, Mitra(), Buka, LamarCtx (+6 more)

### Community 11 - "konten/actions.ts"
Cohesion: 0.09
Nodes (34): geserKonten(), hapusKonten(), Hasil, muatBawaan(), segar(), simpanKonten(), BuktiShowcase(), JENIS (+26 more)

### Community 12 - "timbang/page.tsx"
Cohesion: 0.27
Nodes (9): cariBarangTimbang(), num(), timbangBarang(), dynamic, Info, metadata, angka(), fmt() (+1 more)

### Community 13 - "ringkasan/page.tsx"
Cohesion: 0.11
Nodes (20): Catatan(), metadata, NAMA, Row, dynamic, Lane, LANE_LABEL, metadata (+12 more)

### Community 14 - "manifest/[id]/page.tsx"
Cohesion: 0.13
Nodes (31): back(), berangkatManifest(), bongkarSemuaLengkap(), buatManifest(), bukaSegel(), hapusManifest(), hasil(), isiModa() (+23 more)

### Community 15 - "karyawan/actions.ts"
Cohesion: 0.19
Nodes (17): HasilKaryawan, koreksiAbsen(), OFFSET, resetPin(), segarkan(), simpanCabang(), simpanKaryawan(), ubahAktif() (+9 more)

### Community 16 - "[resi]/page.tsx"
Cohesion: 0.11
Nodes (20): dynamic, POST(), GET(), alt, contentType, dynamic, Og(), size (+12 more)

### Community 17 - "kehadiran/page.tsx"
Cohesion: 0.24
Nodes (11): Cab, dynamic, fmtMenit(), Hari, Kehadiran(), metadata, ok(), Peg (+3 more)

### Community 18 - "tariff.ts"
Cohesion: 0.14
Nodes (15): DEMO_ROUTES, applyRounding(), assertPositiveFinite(), calculateTariff(), DEFAULT_VOLUMETRIC_DIVISOR, Dimensions, PieceInput, PricingBasis (+7 more)

### Community 19 - "staffRpc"
Cohesion: 0.11
Nodes (30): GET(), gantiQr(), aturHubTransit(), aturTempo(), batalkanBayar(), buatPetugas(), catatBayar(), flag() (+22 more)

### Community 20 - "steps"
Cohesion: 0.11
Nodes (17): SITE_URL, jobs, uji, name, on, pull_request, push, branches (+9 more)

### Community 21 - "masuk/page.tsx"
Cohesion: 0.16
Nodes (12): dynamic, Masuk, metadata, PESAN, LoginHelp(), Opsi, OPSI, Scene3D() (+4 more)

### Community 22 - "publicView.ts"
Cohesion: 0.16
Nodes (15): Proses(), ICON, ResiStepper(), SHORT, SHORT_MODA, maskName(), MODA_KATA, PUBLIC_STEPS (+7 more)

### Community 23 - "seed.ts"
Cohesion: 0.16
Nodes (15): Place, Repo, RouteService, ShipmentRecord, TrackEvent, buildEvents(), DEMO_SHIPMENTS, ev() (+7 more)

### Community 24 - "ongkir/page.tsx"
Cohesion: 0.09
Nodes (7): POST(), metadata, ASAL, Baris, Catatan, muatDaftarHarga(), routesJson

### Community 25 - "input-absen/page.tsx"
Cohesion: 0.22
Nodes (8): inputAbsen(), waktuOk(), Cab, dynamic, Hari, metadata, SUMBER, wita()

### Community 26 - "chat.ts"
Cohesion: 0.07
Nodes (43): Lacak(), metadata, KodeResi(), PemindaiPublik(), ResiForm(), BULAN, CaraMasuk, explainResi() (+35 more)

### Community 27 - "Panduan untuk Pak Kamil (cukup lewat HP)"
Cohesion: 0.12
Nodes (15): Animasi proses, Aplikasi petugas (alamat: `/masuk`), Bagaimana sistem ini dijalankan, Cara minta perubahan (selalu lewat chat dengan Claude), Dashboard Pemilik (hanya memantau), Hal yang perlu diketahui, Invoice dan pembayaran, Lowongan kerja, konten website, dan akun baru (+7 more)

### Community 28 - "OwnerDashboard.tsx"
Cohesion: 0.09
Nodes (37): Fin, Keuangan(), metadata, akhirBulan(), awalBulan(), bulanIni(), EKSPOR, geser() (+29 more)

### Community 29 - "Login dengan Gmail (Google)"
Cohesion: 0.25
Nodes (7): 1. Buat kunci di Google Cloud, 2. Aktifkan di Supabase, 3. Alamat kembali, 4. Matikan pendaftaran bebas (penting), 5. Nyalakan tombol, Cara pakai, Login dengan Gmail (Google)

### Community 30 - "rekrutmen/page.tsx"
Cohesion: 0.05
Nodes (35): GET(), KOLOM, sel(), tgl(), tglOk(), hapusLamaran(), ubahLamaran(), metadata (+27 more)

### Community 31 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, incremental, isolatedModules, jsx, lib, paths, plugins (+4 more)

### Community 32 - "Kamil Logistik Express"
Cohesion: 0.17
Nodes (11): Berikutnya, Catatan data (perlu konfirmasi Fase 0), Fitur inti, Fitur tambahan (migrasi 014-018), Identitas visual (dari materi promosi), Kamil Logistik Express, Keamanan dan uji penetrasi, Pricelist dan data (+3 more)

### Community 33 - "publicRpc.ts"
Cohesion: 0.13
Nodes (16): kirimNilai(), NilaiHasil, kirimVendor(), dynamic, Info, metadata, MODA, Vendor() (+8 more)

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

### Community 48 - "getRoutePairs"
Cohesion: 0.08
Nodes (26): Hub(), metadata, revalidate, metadata, Panduan(), metadata, PetaSitus(), revalidate (+18 more)

### Community 49 - "validate_data.py"
Cohesion: 0.09
Nodes (38): _catalog_date(), _check_app_interface_contract(), _check_catalog_contract(), _check_catalog_summary(), _check_chart_contract(), _check_color_contract(), _check_core_data_contract(), _check_file() (+30 more)

### Community 52 - "Peta 25 fitur untuk tiap akun"
Cohesion: 0.13
Nodes (14): 1. Pemilik (hanya memantau), 2. Kepala gudang (Manajer), 3. Kasir (mitra), 4. Kurir, 5. Staf gudang, 6. Sopir kontainer, 7. HRD, 8. Admin konten (+6 more)

### Community 53 - "getMe"
Cohesion: 0.16
Nodes (10): AppLayout(), dynamic, metadata, BaruManifest(), Pusat(), KINDS, metadata, MenuKaca() (+2 more)

### Community 54 - "waLink"
Cohesion: 0.11
Nodes (28): NotFound(), BeratVolumetrik(), FAQ, metadata, Jadwal(), metadata, revalidate, Jemput() (+20 more)

### Community 55 - "Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik"
Cohesion: 0.10
Nodes (20): 0. Ringkasan untuk rapat (1 halaman), 10. Keputusan yang dibutuhkan dari tim, 11. Yang belum saya verifikasi dari kode, 1. Peran dan jobdesk MV, 2.1 Atribut wajib tiap pengiriman, 2.2 Masalah yang ditemukan di kode saat ini, 2.3 Matriks akses modul MV, 2.4 Penjualan per cabang: terkelompok dan filter pintar (+12 more)

### Community 57 - "(publik)/layout.tsx"
Cohesion: 0.09
Nodes (18): metadata, PublikLayout(), TABS, AutoLabel(), Aksi, AWAL, ChatBot(), Pesan (+10 more)

### Community 58 - "(publik)/page.tsx"
Cohesion: 0.18
Nodes (21): Home(), JANGKAUAN, KIRIM, LANGKAH, LAYANAN, metadata, revalidate, USP (+13 more)

### Community 59 - "BackLink.tsx"
Cohesion: 0.14
Nodes (10): C, dynamic, metadata, ZONA, B, dynamic, metadata, dynamic (+2 more)

### Community 60 - "app/actions.ts"
Cohesion: 0.24
Nodes (14): back(), buatResi(), catatTerima(), lanjut(), num(), periksa(), serahkan(), terbitkanInvoice() (+6 more)

### Community 61 - "skenario.cjs"
Cohesion: 0.23
Nodes (11): act(), { chromium }, direction(), fs, login(), ok(), periksaDulu(), pick() (+3 more)

### Community 62 - "Icon"
Cohesion: 0.09
Nodes (57): QrAbsen(), CalonMitra(), Cod(), HapusResiPage(), HargaPublik(), JemputAntrean(), PengaturanAbsen(), KaryawanHalaman() (+49 more)

### Community 63 - "react"
Cohesion: 0.19
Nodes (10): JENIS, kirimCalonMitra(), MitraHasil, s(), MitraForm(), TargetForm(), Api, Ctx (+2 more)

### Community 64 - "design_system.py"
Cohesion: 0.08
Nodes (17): build_design_tokens(), _css_font_family(), _detect_page_type(), format_markdown(), format_master_md(), format_page_override_md(), format_tokens_css(), format_tokens_dtcg() (+9 more)

### Community 65 - "preview.py"
Cohesion: 0.09
Nodes (19): _button_outline_text_color(), _contrast_ratio(), _derive_dark_palette(), _palette_is_dark(), _relative_luminance(), resolve_preview_locale(), safe_slug(), _select_palette_for_mode() (+11 more)

### Community 66 - "Analisis kekurangan aplikasi (November 2026)"
Cohesion: 0.50
Nodes (3): Analisis kekurangan aplikasi (November 2026), Prioritas berikutnya, Sudah ditutup di putaran ini

### Community 68 - "panduan-lanjutan.tsx"
Cohesion: 0.29
Nodes (6): DATA_A, ARTIKEL_LANJUTAN, DATA_B, Bagian, Data, LAYANAN

### Community 69 - "StaffShell.tsx"
Cohesion: 0.20
Nodes (13): NavIndukProvider(), StaffHeader(), Me, StaffShell(), Tab, TabTopik(), Topik, grupPusat() (+5 more)

### Community 70 - "mv/actions.ts"
Cohesion: 0.27
Nodes (27): angka(), balik(), buatLinkVendor(), cabutLinkVendor(), daftarSJ(), desimal(), flag(), go() (+19 more)

### Community 71 - "fake-supabase.mjs"
Cohesion: 0.18
Nodes (6): b64(), here, jwt(), pool, session(), userJson()

### Community 72 - "web/package.json"
Cohesion: 0.07
Nodes (35): dependencies, bwip-js@^4.11.4, @kamil/core@*, next@^15.1.0, react@^19.0.0, react-dom@^19.0.0, @supabase/ssr@^0.6.1, @supabase/supabase-js@^2.119.0 (+27 more)

### Community 73 - "AbsenForm.tsx"
Cohesion: 0.25
Nodes (13): absenCatat(), absenPortal(), ajukanCuti(), cek(), HasilAbsen, HasilPortal, Absen(), dynamic (+5 more)

### Community 74 - "pindai/actions.ts"
Cohesion: 0.11
Nodes (3): cariKode(), metadata, CASES

### Community 75 - "DesignSystemGenerator"
Cohesion: 0.11
Nodes (4): DesignSystemGenerator, _filter_anti_patterns_for_mode(), _resolve_dial(), apply_decision_rules()

### Community 76 - "klaim/aksi.ts"
Cohesion: 0.50
Nodes (5): kirimKlaim(), KlaimHasil, s(), KlaimForm(), JENIS_KLAIM

### Community 77 - "package.json"
Cohesion: 0.15
Nodes (13): devDependencies, pg@^8.23.1, name, private, scripts, build, dev, e2e (+5 more)

### Community 78 - "owner.ts"
Cohesion: 0.39
Nodes (6): buildInsights(), idr(), Insight, OwnerDashboard, percentChange(), rupiahRingkas()

### Community 79 - "cod/page.tsx"
Cohesion: 0.31
Nodes (8): catatCod(), go(), konfirmasiCod(), num(), tolakCod(), metadata, Row, ST

### Community 80 - "Audit spesifikasi vs implementasi (Kamil Logistik)"
Cohesion: 0.22
Nodes (8): 1. Dua jalur masuk dan dua arah, 2. Sembilan tahap dan pengecualian, 3. State machine dan sinkronisasi, 4. Fitur penunjang, 5. Peran, hak akses, audit, 6. Rencana perbaikan, Audit spesifikasi vs implementasi (Kamil Logistik), Pembaruan setelah perbaikan (migrasi 028 sampai 030)

### Community 81 - "pentest.cjs"
Cohesion: 0.22
Nodes (8): as(), { chromium }, DB, denied(), fs, { Pool }, rows, rpc()

### Community 82 - "UI/UX Pro Max - Design Intelligence"
Cohesion: 0.11
Nodes (18): Before Delivering App UI, Example Workflow, If a search returns 0 results, Output Formats, Query Contract, Rule Categories by Priority, Running the search tool, Step 1: Analyze User Requirements (+10 more)

### Community 83 - "format_ascii_box"
Cohesion: 0.22
Nodes (6): ansi_ljust(), format_ascii_box(), add_wrapped(), wrap_text(), hex_to_ansi(), section_header()

### Community 84 - "Icon"
Cohesion: 0.07
Nodes (41): Arus(), Cari(), Hit, Man, metadata, iso(), Komisi(), metadata (+33 more)

### Community 85 - "lib/repo.ts"
Cohesion: 0.09
Nodes (30): GET(), isValidResi(), ASAL_HARGA, AsalHarga, Baris, cariHarga(), cariHargaBalik(), CATATAN_BALIK (+22 more)

### Community 86 - "app/baru/page.tsx"
Cohesion: 0.17
Nodes (10): modaTersedia(), Baru(), metadata, CaraMasukField(), MetodeBayar(), ModaField(), SEMUA, PelangganField() (+2 more)

### Community 87 - "laporan.cjs"
Cohesion: 0.13
Nodes (10): { chromium, devices }, PAGES, AKUN, { chromium, devices }, fs, PUBLIK, TAUTAN, bwip (+2 more)

### Community 88 - "vitest"
Cohesion: 0.13
Nodes (16): dependencies, zod@^3.23.0, devDependencies, typescript@^5.6.0, vitest@^2.1.0, typescript, main, name (+8 more)

### Community 89 - "KlaimKartu.tsx"
Cohesion: 0.29
Nodes (8): ST, ubahKlaim(), usulKlaim(), metadata, JENIS, Klaim, KlaimKartu(), STATUS_KLAIM

### Community 90 - "pegawai/page.tsx"
Cohesion: 0.07
Nodes (40): ke(), ubahProfil(), Akun(), hpTampil(), inisial(), metadata, Profil, tgl() (+32 more)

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

### Community 95 - "json"
Cohesion: 0.22
Nodes (5): _object_without_duplicates(), parse_decision_rules(), _validate_action(), dump(), rows()

### Community 96 - "ui-ux-designer.md"
Cohesion: 0.29
Nodes (6): Aturan tetap proyek, Cara bekerja, Kecerdasan desain: skill ui-ux-pro-max, Prinsip menu bawah (tombol navbar), Sistem tata letak (pakai ulang, jangan membuat gaya baru tanpa alasan), Yang kamu hindari

### Community 97 - "server.ts"
Cohesion: 0.07
Nodes (13): GET(), ok(), sel(), ke(), koreksiStatus(), hapusBiaya(), selesai(), tambahBiaya() (+5 more)

### Community 98 - "harga-publik/page.tsx"
Cohesion: 0.30
Nodes (8): back(), segarkan(), simpanCatatan(), simpanHarga(), tambahHarga(), ASAL, Baris, metadata

### Community 99 - "TabBar.tsx"
Cohesion: 0.36
Nodes (7): Sidebar(), Tab, DenganParam(), IsiTab(), Tab, TabBar(), isActive()

### Community 100 - "inspection.ts"
Cohesion: 0.20
Nodes (9): kecilkan(), KONDISI, tambah(), Inspection, InspectionStage, isProblem(), KEMASAN_LABEL, KONDISI_LABEL (+1 more)

### Community 101 - "surat-jalan/page.tsx"
Cohesion: 0.17
Nodes (13): dynamic, metadata, CetakManifest(), dynamic, M, metadata, dynamic, M (+5 more)

### Community 102 - "Calculator.tsx"
Cohesion: 0.28
Nodes (8): Ongkir(), Calculator(), hitung(), emptyItem(), Item, num(), Result, Route

### Community 103 - "status.ts"
Cohesion: 0.09
Nodes (29): ACTION_LABEL, CAN_CREATE_ORDER, CAN_PRINT_LABEL, NextAction, nextAction(), OWNER_ROLE, OWNER_VIEW, PERAN_BARU (+21 more)

### Community 105 - "vitest"
Cohesion: 0.11
Nodes (4): deps, repo, base, vitest

### Community 106 - "laporan.cjs"
Cohesion: 0.38
Nodes (6): { chromium }, data, esc(), fs, img(), sections

### Community 107 - "KendalaPanel.tsx"
Cohesion: 0.13
Nodes (13): hapusResi(), Baris, metadata, STATUS, PilihSemua(), back(), done(), laporKendala() (+5 more)

### Community 109 - "arus.ts"
Cohesion: 0.23
Nodes (14): Aksi, aksiBerikut(), ArahArus, arahArus(), BarisArus, FASE_KELUAR, FASE_MASUK, FaseArus (+6 more)

### Community 110 - "Pemindai.tsx"
Cohesion: 0.18
Nodes (8): pindaiManifest(), ManifestPindai(), bunyi(), HasilCari, HINTS, Pemindai(), Props, Pemindai

### Community 111 - "SJDaftar.tsx"
Cohesion: 0.24
Nodes (10): FormDokumen(), FotoDokumen(), Hasil, keJpeg(), posisi(), sisa(), SJDaftar(), tgl() (+2 more)

### Community 112 - "app/baru/page.tsx"
Cohesion: 0.17
Nodes (12): back(), batalkanResi(), FIELD, ubahResi(), D, NAMA, Rev, Area (+4 more)

### Community 113 - "app/jemput/page.tsx"
Cohesion: 0.27
Nodes (7): catatJemput(), ST, ubahJemput(), metadata, Jemput, LAYANAN, STATUS_JEMPUT

### Community 114 - "Keputusan bisnis dan utang teknis"
Cohesion: 0.33
Nodes (5): Gagasan yang disetujui untuk dipertimbangkan (belum dikerjakan), Keputusan bisnis dan utang teknis, Keputusan yang berlaku, Selesai (Des 2026), Utang teknis dan hal yang belum selesai

### Community 115 - "resi/[id]/cetak/page.tsx"
Cohesion: 0.24
Nodes (8): D, dynamic, metadata, Label(), LabelData, LabelStudio(), Ukuran, UKURAN

### Community 116 - "Icon.tsx"
Cohesion: 0.31
Nodes (4): P, RuteFilter(), RuteItem, react

### Community 117 - "src/app/layout.tsx"
Cohesion: 0.14
Nodes (18): metadata, RootLayout(), viewport, CariPilih(), ambil(), buka(), pasang(), pasangChip() (+10 more)

### Community 118 - "supabaseServer"
Cohesion: 0.28
Nodes (7): keluar(), ganti(), metadata, GET(), masukGoogle(), supabaseConfigured, supabaseServer()

### Community 119 - "calon-mitra/page.tsx"
Cohesion: 0.31
Nodes (6): ST, ubahCalonMitra(), metadata, CalonMitra, JENIS, STATUS_MITRA

### Community 120 - "_resolve_color_mode"
Cohesion: 0.33
Nodes (3): _query_wants_dark(), _resolve_color_mode(), _style_is_dark_primary()

### Community 121 - "arus/page.tsx"
Cohesion: 0.10
Nodes (12): IKON_FASE, metadata, MODA, MODA_KEY, Param, PERAN_ARUS, Row, TUGAS (+4 more)

### Community 123 - "jemput/aksi.ts"
Cohesion: 0.50
Nodes (5): JemputHasil, kirimJemput(), s(), JemputForm(), LAYANAN_JEMPUT

### Community 124 - "unduh/route.ts"
Cohesion: 0.38
Nodes (5): Baris, Ekspor, GET(), sel(), wkt()

### Community 125 - "pusat/page.tsx"
Cohesion: 0.33
Nodes (5): Hari, metadata, RingkasanHari, PERAN_PUSAT, PusatItem

### Community 126 - "JenisKiriman.tsx"
Cohesion: 0.38
Nodes (5): DataKendaraan(), V, JenisKiriman(), Kat, PILIHAN

### Community 127 - "Scene3D.tsx"
Cohesion: 0.29
Nodes (6): AMBER, Box, BOXES, MINT, SUN, TEAL

### Community 128 - "Peta arsitektur"
Cohesion: 0.29
Nodes (6): Gambaran besar, Peta arsitektur, Peta folder, Tabel penting, Tampilan, Variabel lingkungan

### Community 129 - "belum-ditagih/page.tsx"
Cohesion: 0.40
Nodes (4): metadata, Row, Skema, SKEMA_NAMA

### Community 130 - "InvoiceForm.tsx"
Cohesion: 0.50
Nodes (4): Baris, InvoiceForm(), rp(), SARAN

### Community 133 - "TeruskanPanel.tsx"
Cohesion: 0.50
Nodes (3): Hub, Leg, MODA

### Community 136 - "Daftar.tsx"
Cohesion: 0.08
Nodes (27): metadata, Row, D, dynamic, fmt(), KehadiranPegawai(), metadata, ok() (+19 more)

## Knowledge Gaps
- **10 isolated node(s):** `PGTZ`, `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL`, `SUPABASE_PUBLISHABLE_KEY` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1002 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `(publik)/layout.tsx` to `belum-ditagih/page.tsx`, `alokasi/page.tsx`, `FollowupCard.tsx`, `laporan/page.tsx`, `owner/page.tsx`, `(publik)/[slug]/page.tsx`, `korporat/[id]/page.tsx`, `Daftar.tsx`, `PeranDashboard.tsx`, `karir/page.tsx`, `konten/actions.ts`, `timbang/page.tsx`, `ringkasan/page.tsx`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `[resi]/page.tsx`, `kehadiran/page.tsx`, `lib/seo.ts`, `staffRpc`, `masuk/page.tsx`, `publicView.ts`, `ongkir/page.tsx`, `input-absen/page.tsx`, `chat.ts`, `OwnerDashboard.tsx`, `rekrutmen/page.tsx`, `publicRpc.ts`, `StaffHome.tsx`, `getRoutePairs`, `getMe`, `waLink`, `(publik)/page.tsx`, `BackLink.tsx`, `app/actions.ts`, `Icon`, `panduan-lanjutan.tsx`, `StaffShell.tsx`, `mv/actions.ts`, `web/package.json`, `AbsenForm.tsx`, `pindai/actions.ts`, `cod/page.tsx`, `Icon`, `app/baru/page.tsx`, `KlaimKartu.tsx`, `pegawai/page.tsx`, `PanduanAwal.tsx`, `server.ts`, `harga-publik/page.tsx`, `TabBar.tsx`, `surat-jalan/page.tsx`, `KendalaPanel.tsx`, `resi/[id]/page.tsx`, `Pemindai.tsx`, `app/baru/page.tsx`, `app/jemput/page.tsx`, `resi/[id]/cetak/page.tsx`, `Icon.tsx`, `src/app/layout.tsx`, `supabaseServer`, `calon-mitra/page.tsx`, `arus/page.tsx`, `pusat/page.tsx`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `requireRole()` (e.g. with `Dokumen proyek (baca sebelum mengubah)` and `Matriks peran × halaman`) actually correct?**
  _`requireRole()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PGTZ`, `../../tsconfig.base.json`, `NODE_PATH` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `alokasi/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06049382716049383 - nodes in this community are weakly interconnected._
- **Why does `staffRpc()` connect `staffRpc` to `belum-ditagih/page.tsx`, `alokasi/page.tsx`, `FollowupCard.tsx`, `korporat/[id]/page.tsx`, `Daftar.tsx`, `PeranDashboard.tsx`, `konten/actions.ts`, `timbang/page.tsx`, `ringkasan/page.tsx`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `kehadiran/page.tsx`, `input-absen/page.tsx`, `OwnerDashboard.tsx`, `rekrutmen/page.tsx`, `getMe`, `BackLink.tsx`, `app/actions.ts`, `Icon`, `mv/actions.ts`, `pindai/actions.ts`, `cod/page.tsx`, `Icon`, `app/baru/page.tsx`, `KlaimKartu.tsx`, `pegawai/page.tsx`, `server.ts`, `harga-publik/page.tsx`, `surat-jalan/page.tsx`, `KendalaPanel.tsx`, `resi/[id]/page.tsx`, `app/baru/page.tsx`, `app/jemput/page.tsx`, `resi/[id]/cetak/page.tsx`, `supabaseServer`, `calon-mitra/page.tsx`, `arus/page.tsx`, `unduh/route.ts`, `pusat/page.tsx`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `pusat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09057971014492754 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Icon.tsx` to `FollowupCard.tsx`, `alokasi/page.tsx`, `InvoiceForm.tsx`, `laporan/page.tsx`, `NavInduk.tsx`, `Daftar.tsx`, `lib/seo.ts`, `karir/page.tsx`, `konten/actions.ts`, `PeranDashboard.tsx`, `timbang/page.tsx`, `karyawan/actions.ts`, `[resi]/page.tsx`, `masuk/page.tsx`, `publicView.ts`, `chat.ts`, `OwnerDashboard.tsx`, `rekrutmen/page.tsx`, `publicRpc.ts`, `StaffHome.tsx`, `getRoutePairs`, `waLink`, `(publik)/layout.tsx`, `(publik)/page.tsx`, `Icon`, `react`, `web/package.json`, `AbsenForm.tsx`, `klaim/aksi.ts`, `app/baru/page.tsx`, `KlaimKartu.tsx`, `PanduanAwal.tsx`, `server.ts`, `TabBar.tsx`, `inspection.ts`, `Calculator.tsx`, `KendalaPanel.tsx`, `Pemindai.tsx`, `SJDaftar.tsx`, `app/baru/page.tsx`, `app/jemput/page.tsx`, `resi/[id]/cetak/page.tsx`, `src/app/layout.tsx`, `calon-mitra/page.tsx`, `jemput/aksi.ts`, `pusat/page.tsx`, `JenisKiriman.tsx`, `Scene3D.tsx`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._