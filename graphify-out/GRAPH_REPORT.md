# Graph Report - Kamillogistik  (2026-12-01)

## Corpus Check
- 1617 files · ~534,593 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 41 file(s) not represented in the graph (top: .csv 35, (none) 3, .example 1)

## Summary
- 2492 nodes · 6457 edges · 137 communities (122 shown, 15 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `acf61df3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- CLAUDE.md
- FollowupCard.tsx
- mv.ts
- pusat.ts
- mv/actions.ts
- (publik)/[slug]/page.tsx
- flow.cjs
- rupiah
- PeranDashboard.tsx
- lib/seo.ts
- brand.ts
- konten/actions.ts
- abs
- getRoutePairs
- manifest/[id]/page.tsx
- KondisiForm.tsx
- [resi]/page.tsx
- kehadiran/page.tsx
- tariff.ts
- admin-actions.ts
- steps
- server.ts
- publicView.ts
- seed.ts
- ongkir/page.tsx
- input-absen/page.tsx
- resi.ts
- Panduan untuk Pak Kamil (cukup lewat HP)
- OwnerDashboard.tsx
- Login dengan Gmail (Google)
- fake-supabase.mjs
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
- layanan/[slug]/page.tsx
- validate_data.py
- web/vercel.json
- Peta 25 fitur untuk tiap akun
- laporan/page.tsx
- rekrutmen/page.tsx
- Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik
- vercel.json
- breadcrumbLd
- (publik)/page.tsx
- next
- resi/[id]/page.tsx
- skenario.cjs
- Icon.tsx
- Toast.tsx
- design_system.py
- preview.py
- Analisis kekurangan aplikasi (November 2026)
- panduan-lanjutan.tsx
- StaffShell.tsx
- Icon
- arus/page.tsx
- web/package.json
- AbsenForm.tsx
- laba-rugi/page.tsx
- DesignSystemGenerator
- resi.test.ts
- dependencies
- status.ts
- karyawan/actions.ts
- berita-acara/page.tsx
- pentest.cjs
- UI/UX Pro Max - Design Intelligence
- timbang/page.tsx
- arus/page.tsx
- lib/repo.ts
- LamarForm.tsx
- laporan.cjs
- vitest
- KlaimKartu.tsx
- pegawai/page.tsx
- Pemindai.tsx
- PanduanAwal.tsx
- Pre-Delivery Checklist (canonical — the only one)
- Quick Reference
- reasoning_contract.py
- ui-ux-designer.md
- ringkasan/page.tsx
- app/jemput/page.tsx
- TabBar.tsx
- resi/[id]/cetak/page.tsx
- manifest/[id]/cetak/page.tsx
- audit-semua-peran.cjs
- arus.ts
- sw.js
- CariPilih
- laporan.cjs
- KendalaPanel.tsx
- alokasi/page.tsx
- invoice/[token]/page.tsx
- BiayaManifest.tsx
- jemput/aksi.ts
- app/baru/page.tsx
- owner.ts
- klaim/aksi.ts
- HubDashboard.tsx
- RevisiPanel.tsx
- src/app/layout.tsx
- Calculator.tsx
- kehadiran/route.ts
- _resolve_color_mode
- koreksi/page.tsx
- cod/actions.ts
- bangun.py
- margin/page.tsx
- middleware.ts
- index.ts
- scripts
- harga-publik/actions.ts
- cabang/page.tsx
- ResiForm.tsx
- _select_palette_for_mode
- _flatten_tokens
- pusat/page.tsx
- app/mitra/page.tsx
- owner/page.tsx
- auth.ts

## God Nodes (most connected - your core abstractions)
1. `staffRpc()` - 211 edges
2. `next` - 179 edges
3. `Icon()` - 132 edges
4. `requireRole()` - 98 edges
5. `react` - 86 edges
6. `BackLink()` - 74 edges
7. `tanggalWaktu()` - 61 edges
8. `SubmitButton()` - 51 edges
9. `waLink()` - 49 edges
10. `rupiah()` - 48 edges

## Surprising Connections (you probably didn't know these)
- `1. Dua jalur masuk dan dua arah` --references--> `nextStatus()`  [INFERRED]
  docs/AUDIT-SPESIFIKASI.md → packages/core/src/status.ts
- `ResiDetail()` --indirect_call--> `isProblem()`  [INFERRED]
  apps/web/src/app/app/resi/[id]/page.tsx → packages/core/src/inspection.ts
- `harga()` --calls--> `priceLabel()`  [EXTRACTED]
  apps/web/src/lib/panduan.tsx → packages/core/src/service/seo.ts
- `POST()` --calls--> `jawab()`  [EXTRACTED]
  apps/web/src/app/api/chat/route.ts → packages/core/src/service/chat.ts
- `GET()` --calls--> `handleRoutes()`  [EXTRACTED]
  apps/web/src/app/api/rute/route.ts → packages/core/src/service/handlers.ts

## Import Cycles
- None detected.

## Communities (137 total, 15 thin omitted)

### Community 0 - "CLAUDE.md"
Cohesion: 0.40
Nodes (4): Agen desain UI/UX, graphify, Skill UI/UX Pro Max, Tema Malam Kamil (arahan pemilik, 23 Nov 2026)

### Community 1 - "FollowupCard.tsx"
Cohesion: 0.22
Nodes (14): tandaiDihubungi(), FollowupCard(), FOLLOWUP_LABEL, FollowupItem, FollowupKind, followupLink(), followupMessage(), rp() (+6 more)

### Community 2 - "mv.ts"
Cohesion: 0.07
Nodes (45): Item, KIRIMAN_JENIS, metadata, metadata, Baris, BAYAR, Cab, Isi() (+37 more)

### Community 3 - "pusat.ts"
Cohesion: 0.09
Nodes (22): Aksi, AKUN, ARUS, CARI, CODM, DIHUBUNGI, G(), grupPusatAsli() (+14 more)

### Community 4 - "mv/actions.ts"
Cohesion: 0.27
Nodes (27): angka(), balik(), buatLinkVendor(), cabutLinkVendor(), daftarSJ(), desimal(), flag(), go() (+19 more)

### Community 5 - "(publik)/[slug]/page.tsx"
Cohesion: 0.11
Nodes (40): dynamicParams, find(), generateMetadata(), generateStaticParams(), revalidate, RoutePage(), WilayahPage(), faqLd() (+32 more)

### Community 6 - "flow.cjs"
Cohesion: 0.17
Nodes (11): act(), { chromium }, ctxFor(), invoiceKasir(), login(), noOverflow(), ok(), pilihTujuan() (+3 more)

### Community 7 - "rupiah"
Cohesion: 0.13
Nodes (20): KorporatDetail(), cariKode(), metadata, TagihanDetail(), LABEL, metadata, Row, TABS (+12 more)

### Community 8 - "PeranDashboard.tsx"
Cohesion: 0.18
Nodes (27): Beranda(), KendalaBadge(), Spark(), Angka(), DepoDash(), DepoData, GudangDash(), GudangData (+19 more)

### Community 9 - "lib/seo.ts"
Cohesion: 0.18
Nodes (19): Kontak(), metadata, KOMITMEN, metadata, Tentang(), AngkaHitung(), PATH, Sosmed() (+11 more)

### Community 10 - "brand.ts"
Cohesion: 0.14
Nodes (19): NotFound(), Jemput(), metadata, Karir(), metadata, LANGKAH, MANFAAT, metadata (+11 more)

### Community 11 - "konten/actions.ts"
Cohesion: 0.08
Nodes (37): geserKonten(), hapusKonten(), Hasil, muatBawaan(), segar(), simpanKonten(), Konten(), metadata (+29 more)

### Community 12 - "abs"
Cohesion: 0.12
Nodes (16): BeratVolumetrik(), FAQ, metadata, E, revalidate, SEGMEN, sitemap(), u() (+8 more)

### Community 13 - "getRoutePairs"
Cohesion: 0.11
Nodes (17): GET(), revalidate, GET(), revalidate, Hub(), metadata, revalidate, alt (+9 more)

### Community 14 - "manifest/[id]/page.tsx"
Cohesion: 0.13
Nodes (31): back(), berangkatManifest(), bongkarSemuaLengkap(), buatManifest(), bukaSegel(), hapusManifest(), hasil(), isiModa() (+23 more)

### Community 15 - "KondisiForm.tsx"
Cohesion: 0.20
Nodes (9): kecilkan(), KONDISI, tambah(), Inspection, InspectionStage, isProblem(), KEMASAN_LABEL, KONDISI_LABEL (+1 more)

### Community 16 - "[resi]/page.tsx"
Cohesion: 0.29
Nodes (8): GET(), dynamic, generateMetadata(), P, Track(), kunciIp(), lacakDenganJaga, publicRpc()

### Community 17 - "kehadiran/page.tsx"
Cohesion: 0.24
Nodes (11): Cab, dynamic, fmtMenit(), Hari, Kehadiran(), metadata, ok(), Peg (+3 more)

### Community 18 - "tariff.ts"
Cohesion: 0.15
Nodes (14): DEMO_ROUTES, applyRounding(), assertPositiveFinite(), calculateTariff(), DEFAULT_VOLUMETRIC_DIVISOR, Dimensions, PieceInput, RoundingMode (+6 more)

### Community 19 - "admin-actions.ts"
Cohesion: 0.11
Nodes (30): GET(), aturHubTransit(), aturTempo(), batalkanBayar(), buatPetugas(), catatBayar(), flag(), go() (+22 more)

### Community 20 - "steps"
Cohesion: 0.11
Nodes (17): SITE_URL, jobs, uji, name, on, pull_request, push, branches (+9 more)

### Community 21 - "server.ts"
Cohesion: 0.05
Nodes (28): hapusResi(), ganti(), metadata, dynamic, metadata, R, GET(), dynamic (+20 more)

### Community 22 - "publicView.ts"
Cohesion: 0.15
Nodes (15): Proses(), ICON, ResiStepper(), SHORT, SHORT_MODA, maskName(), MODA_KATA, PUBLIC_STEPS (+7 more)

### Community 23 - "seed.ts"
Cohesion: 0.11
Nodes (19): routes(), Place, Repo, RouteService, ShipmentRecord, TrackEvent, buildEvents(), DEMO_SHIPMENTS (+11 more)

### Community 24 - "ongkir/page.tsx"
Cohesion: 0.12
Nodes (9): POST(), metadata, Ongkir(), ASAL, Baris, Catatan, muatDaftarHarga(), cached (+1 more)

### Community 25 - "input-absen/page.tsx"
Cohesion: 0.22
Nodes (8): inputAbsen(), waktuOk(), Cab, dynamic, Hari, metadata, SUMBER, wita()

### Community 26 - "resi.ts"
Cohesion: 0.07
Nodes (45): pindaiManifest(), KodeResi(), ManifestPindai(), Pemindai, PemindaiPublik(), BULAN, CaraMasuk, explainResi() (+37 more)

### Community 27 - "Panduan untuk Pak Kamil (cukup lewat HP)"
Cohesion: 0.12
Nodes (15): Animasi proses, Aplikasi petugas (alamat: `/masuk`), Bagaimana sistem ini dijalankan, Cara minta perubahan (selalu lewat chat dengan Claude), Dashboard Pemilik (hanya memantau), Hal yang perlu diketahui, Invoice dan pembayaran, Lowongan kerja, konten website, dan akun baru (+7 more)

### Community 28 - "OwnerDashboard.tsx"
Cohesion: 0.13
Nodes (25): Fin, Keuangan(), metadata, AreaChart(), BarChart(), BULAN, CountUp(), Donut() (+17 more)

### Community 29 - "Login dengan Gmail (Google)"
Cohesion: 0.25
Nodes (7): 1. Buat kunci di Google Cloud, 2. Aktifkan di Supabase, 3. Alamat kembali, 4. Matikan pendaftaran bebas (penting), 5. Nyalakan tombol, Cara pakai, Login dengan Gmail (Google)

### Community 30 - "fake-supabase.mjs"
Cohesion: 0.05
Nodes (35): hapusLamaran(), ubahLamaran(), Lamaran, LamaranKartu(), b64(), here, jwt(), pool (+27 more)

### Community 31 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, incremental, isolatedModules, jsx, lib, paths, plugins (+4 more)

### Community 32 - "Kamil Logistik Express"
Cohesion: 0.17
Nodes (11): Berikutnya, Catatan data (perlu konfirmasi Fase 0), Fitur inti, Fitur tambahan (migrasi 014-018), Identitas visual (dari materi promosi), Kamil Logistik Express, Keamanan dan uji penetrasi, Pricelist dan data (+3 more)

### Community 33 - "publicRpc.ts"
Cohesion: 0.13
Nodes (14): kirimNilai(), NilaiHasil, kirimVendor(), dynamic, Info, metadata, MODA, Vendor() (+6 more)

### Community 34 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noEmit, noUncheckedIndexedAccess, resolveJsonModule, skipLibCheck (+2 more)

### Community 35 - "core.py"
Cohesion: 0.05
Nodes (33): BM25, _contains_phrase(), detect_domain(), _domain_keywords(), _exact_match_diagnostic(), _exact_row_identity(), _exact_stack_identifier(), _file_signature() (+25 more)

### Community 36 - "StaffHome.tsx"
Cohesion: 0.15
Nodes (15): metadata, Pratinjau(), ArahKartu(), ArahLencana(), Posisi, POSISI_META, URUT, Pending (+7 more)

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

### Community 47 - "Memuat"
Cohesion: 0.31
Nodes (5): Loading(), Loading(), Loading(), Loading(), Memuat()

### Community 48 - "layanan/[slug]/page.tsx"
Cohesion: 0.17
Nodes (15): LayananIndex(), metadata, generateMetadata(), LayananHalaman(), LANGSUNG, Menu, PERUSAHAAN, WilNav (+7 more)

### Community 49 - "validate_data.py"
Cohesion: 0.09
Nodes (38): _css_font(), _catalog_date(), _check_app_interface_contract(), _check_catalog_contract(), _check_catalog_summary(), _check_chart_contract(), _check_color_contract(), _check_core_data_contract() (+30 more)

### Community 52 - "Peta 25 fitur untuk tiap akun"
Cohesion: 0.13
Nodes (14): 1. Pemilik (hanya memantau), 2. Kepala gudang (Manajer), 3. Kasir (mitra), 4. Kurir, 5. Staf gudang, 6. Sopir kontainer, 7. HRD, 8. Admin konten (+6 more)

### Community 53 - "laporan/page.tsx"
Cohesion: 0.20
Nodes (16): iso(), Komisi(), metadata, Row, akhirBulan(), awalBulan(), bulanIni(), EKSPOR (+8 more)

### Community 54 - "rekrutmen/page.tsx"
Cohesion: 0.13
Nodes (13): GET(), KOLOM, sel(), tgl(), tglOk(), metadata, aturPosisi(), D (+5 more)

### Community 55 - "Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik"
Cohesion: 0.10
Nodes (20): 0. Ringkasan untuk rapat (1 halaman), 10. Keputusan yang dibutuhkan dari tim, 11. Yang belum saya verifikasi dari kode, 1. Peran dan jobdesk MV, 2.1 Atribut wajib tiap pengiriman, 2.2 Masalah yang ditemukan di kode saat ini, 2.3 Matriks akses modul MV, 2.4 Penjualan per cabang: terkelompok dan filter pintar (+12 more)

### Community 57 - "breadcrumbLd"
Cohesion: 0.14
Nodes (21): Jadwal(), metadata, revalidate, metadata, Privasi(), Klaim(), metadata, metadata (+13 more)

### Community 58 - "(publik)/page.tsx"
Cohesion: 0.18
Nodes (21): Home(), JANGKAUAN, KIRIM, LANGKAH, LAYANAN, metadata, revalidate, USP (+13 more)

### Community 59 - "next"
Cohesion: 0.11
Nodes (14): metadata, PublikLayout(), TABS, AutoLabel(), Aksi, AWAL, ChatBot(), Pesan (+6 more)

### Community 60 - "resi/[id]/page.tsx"
Cohesion: 0.06
Nodes (41): back(), buatResi(), catatTerima(), lanjut(), num(), periksa(), serahkan(), terbitkanInvoice() (+33 more)

### Community 61 - "skenario.cjs"
Cohesion: 0.23
Nodes (11): act(), { chromium }, direction(), fs, login(), ok(), periksaDulu(), pick() (+3 more)

### Community 62 - "Icon.tsx"
Cohesion: 0.17
Nodes (8): HppOtomatis(), P, kecilkan(), PodForm(), pilihFoto(), RuteFilter(), RuteItem, react

### Community 63 - "Toast.tsx"
Cohesion: 0.19
Nodes (10): JENIS, kirimCalonMitra(), MitraHasil, s(), MitraForm(), TargetForm(), Api, Ctx (+2 more)

### Community 64 - "design_system.py"
Cohesion: 0.07
Nodes (21): ansi_ljust(), build_design_tokens(), _css_font_family(), _detect_page_type(), format_ascii_box(), add_wrapped(), wrap_text(), format_markdown() (+13 more)

### Community 65 - "preview.py"
Cohesion: 0.09
Nodes (18): _button_outline_text_color(), _contrast_ratio(), _palette_is_dark(), _relative_luminance(), resolve_preview_locale(), safe_slug(), _write_persisted_file(), _attr() (+10 more)

### Community 66 - "Analisis kekurangan aplikasi (November 2026)"
Cohesion: 0.50
Nodes (3): Analisis kekurangan aplikasi (November 2026), Prioritas berikutnya, Sudah ditutup di putaran ini

### Community 68 - "panduan-lanjutan.tsx"
Cohesion: 0.29
Nodes (6): DATA_A, ARTIKEL_LANJUTAN, DATA_B, Bagian, Data, LAYANAN

### Community 69 - "StaffShell.tsx"
Cohesion: 0.24
Nodes (11): Ctx, NavIndukProvider(), StaffHeader(), Me, StaffShell(), Tab, grupPusat(), tabsGrup() (+3 more)

### Community 70 - "Icon"
Cohesion: 0.10
Nodes (64): CalonMitra(), Cari(), Cod(), HapusResiPage(), HargaPublik(), JemputAntrean(), PengaturanAbsen(), KaryawanHalaman() (+56 more)

### Community 71 - "arus/page.tsx"
Cohesion: 0.13
Nodes (8): IKON_FASE, metadata, MODA, MODA_KEY, Param, PERAN_ARUS, Row, TUGAS

### Community 72 - "web/package.json"
Cohesion: 0.21
Nodes (12): devDependencies, @types/node@^22, @types/react@^19, @types/react-dom@^19, typescript@^5.6.0, typescript, name, private (+4 more)

### Community 73 - "AbsenForm.tsx"
Cohesion: 0.25
Nodes (13): absenCatat(), absenPortal(), ajukanCuti(), cek(), HasilAbsen, HasilPortal, Absen(), dynamic (+5 more)

### Community 74 - "laba-rugi/page.tsx"
Cohesion: 0.32
Nodes (7): Grup, LabaRugi(), Lap, metadata, MODA, tglOk(), wita()

### Community 75 - "DesignSystemGenerator"
Cohesion: 0.13
Nodes (3): DesignSystemGenerator, _filter_anti_patterns_for_mode(), _resolve_dial()

### Community 77 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, bwip-js@^4.11.4, @kamil/core@*, next@^15.1.0, react@^19.0.0, react-dom@^19.0.0, @supabase/supabase-js@^2.119.0, @zxing/library@^0.23.0 (+5 more)

### Community 78 - "status.ts"
Cohesion: 0.06
Nodes (37): 1. Dua jalur masuk dan dua arah, 2. Sembilan tahap dan pengecualian, 3. State machine dan sinkronisasi, 4. Fitur penunjang, 5. Peran, hak akses, audit, 6. Rencana perbaikan, Audit spesifikasi vs implementasi (Kamil Logistik), Pembaruan setelah perbaikan (migrasi 028 sampai 030) (+29 more)

### Community 79 - "karyawan/actions.ts"
Cohesion: 0.19
Nodes (17): HasilKaryawan, koreksiAbsen(), OFFSET, resetPin(), segarkan(), simpanCabang(), simpanKaryawan(), ubahAktif() (+9 more)

### Community 80 - "berita-acara/page.tsx"
Cohesion: 0.18
Nodes (8): B, dynamic, metadata, Baris, Ekspor, GET(), sel(), wkt()

### Community 81 - "pentest.cjs"
Cohesion: 0.22
Nodes (8): as(), { chromium }, DB, denied(), fs, { Pool }, rows, rpc()

### Community 82 - "UI/UX Pro Max - Design Intelligence"
Cohesion: 0.11
Nodes (18): Before Delivering App UI, Example Workflow, If a search returns 0 results, Output Formats, Query Contract, Rule Categories by Priority, Running the search tool, Step 1: Analyze User Requirements (+10 more)

### Community 83 - "timbang/page.tsx"
Cohesion: 0.24
Nodes (9): cariBarangTimbang(), num(), timbangBarang(), dynamic, Info, metadata, angka(), fmt() (+1 more)

### Community 84 - "arus/page.tsx"
Cohesion: 0.11
Nodes (25): Arus(), Hit, Man, metadata, Manifest(), metadata, Row, TABS (+17 more)

### Community 85 - "lib/repo.ts"
Cohesion: 0.14
Nodes (22): ASAL_HARGA, AsalHarga, Baris, cariHarga(), cariHargaBalik(), CATATAN_BALIK, CATATAN_KELOMPOK, DAFTAR_HARGA (+14 more)

### Community 86 - "LamarForm.tsx"
Cohesion: 0.23
Nodes (7): kirimLamaran(), LamarHasil, s(), bacaPdf(), kecilkan(), LamarForm(), pilihBerkas()

### Community 87 - "laporan.cjs"
Cohesion: 0.22
Nodes (5): { chromium, devices }, PAGES, bwip, { chromium }, fs

### Community 88 - "vitest"
Cohesion: 0.06
Nodes (20): dependencies, zod@^3.23.0, devDependencies, typescript@^5.6.0, vitest@^2.1.0, typescript, main, name (+12 more)

### Community 89 - "KlaimKartu.tsx"
Cohesion: 0.17
Nodes (15): ST, ubahCalonMitra(), ST, ubahKlaim(), usulKlaim(), CalonMitra, CalonMitraKartu(), JENIS (+7 more)

### Community 90 - "pegawai/page.tsx"
Cohesion: 0.07
Nodes (41): keluar(), ke(), ubahProfil(), Akun(), hpTampil(), inisial(), metadata, Profil (+33 more)

### Community 91 - "Pemindai.tsx"
Cohesion: 0.18
Nodes (7): @zxing/browser@^0.2.1, bunyi(), HasilCari, HINTS, Pemindai(), Props, @zxing/browser

### Community 92 - "PanduanAwal.tsx"
Cohesion: 0.36
Nodes (7): lihat(), PanduanAwal(), AKUN, KUNCI_TUR(), LangkahTur, PINDAI, TUR

### Community 93 - "Pre-Delivery Checklist (canonical — the only one)"
Cohesion: 0.15
Nodes (12): Accessibility, Common Rules for Professional UI + Pre-Delivery Checklist, Icons & Visual Elements, Interaction, Interaction (App), Layout, Layout & Spacing, Light/Dark Mode (+4 more)

### Community 94 - "Quick Reference"
Cohesion: 0.15
Nodes (12): 10. Charts & Data (LOW), 1. Accessibility (CRITICAL), 2. Touch & Interaction (CRITICAL), 3. Performance (HIGH), 4. Style Selection (HIGH), 5. Layout & Responsive (HIGH), 6. Typography & Color (MEDIUM), 7. Animation (MEDIUM) (+4 more)

### Community 95 - "reasoning_contract.py"
Cohesion: 0.19
Nodes (5): apply_decision_rules(), _object_without_duplicates(), parse_decision_rules(), _validate_action(), _check_reasoning_contract()

### Community 96 - "ui-ux-designer.md"
Cohesion: 0.29
Nodes (6): Aturan tetap proyek, Cara bekerja, Kecerdasan desain: skill ui-ux-pro-max, Prinsip menu bawah (tombol navbar), Sistem tata letak (pakai ulang, jangan membuat gaya baru tanpa alasan), Yang kamu hindari

### Community 97 - "ringkasan/page.tsx"
Cohesion: 0.11
Nodes (21): Catatan(), metadata, NAMA, Row, dynamic, Lane, LANE_LABEL, metadata (+13 more)

### Community 98 - "app/jemput/page.tsx"
Cohesion: 0.26
Nodes (8): catatJemput(), ST, ubahJemput(), metadata, Jemput, JemputKartu(), LAYANAN, STATUS_JEMPUT

### Community 99 - "TabBar.tsx"
Cohesion: 0.31
Nodes (7): Sidebar(), Tab, DenganParam(), IsiTab(), Tab, TabBar(), isActive()

### Community 100 - "resi/[id]/cetak/page.tsx"
Cohesion: 0.24
Nodes (8): D, dynamic, metadata, Label(), LabelData, LabelStudio(), Ukuran, UKURAN

### Community 101 - "manifest/[id]/cetak/page.tsx"
Cohesion: 0.15
Nodes (16): gantiQr(), dynamic, metadata, QrAbsen(), CetakManifest(), dynamic, M, metadata (+8 more)

### Community 102 - "audit-semua-peran.cjs"
Cohesion: 0.29
Nodes (5): AKUN, { chromium, devices }, fs, PUBLIK, TAUTAN

### Community 103 - "arus.ts"
Cohesion: 0.23
Nodes (14): Aksi, aksiBerikut(), ArahArus, arahArus(), BarisArus, FASE_KELUAR, FASE_MASUK, FaseArus (+6 more)

### Community 105 - "CariPilih"
Cohesion: 0.40
Nodes (9): CariPilih(), ambil(), buka(), pasang(), pasangChip(), pindai(), sinkron(), Item (+1 more)

### Community 106 - "laporan.cjs"
Cohesion: 0.38
Nodes (6): { chromium }, data, esc(), fs, img(), sections

### Community 107 - "KendalaPanel.tsx"
Cohesion: 0.26
Nodes (8): back(), done(), laporKendala(), selesaikanKendala(), kecilkan(), tambah(), Issue, JENIS

### Community 108 - "alokasi/page.tsx"
Cohesion: 0.12
Nodes (18): Dok, KIR, LANJUT, LinkV, metadata, MODA, Riwayat, FormDokumen() (+10 more)

### Community 109 - "invoice/[token]/page.tsx"
Cohesion: 0.33
Nodes (6): Pratinjau(), dynamic, metadata, PublicInvoice(), InvoiceActions(), InvoiceView

### Community 110 - "BiayaManifest.tsx"
Cohesion: 0.39
Nodes (6): hapusBiaya(), selesai(), tambahBiaya(), tujuan(), Biaya, JENIS_BIAYA

### Community 111 - "jemput/aksi.ts"
Cohesion: 0.50
Nodes (5): JemputHasil, kirimJemput(), s(), JemputForm(), LAYANAN_JEMPUT

### Community 112 - "app/baru/page.tsx"
Cohesion: 0.10
Nodes (17): modaTersedia(), Baru(), metadata, CaraMasukField(), DataKendaraan(), V, MetodeBayar(), ModaField() (+9 more)

### Community 113 - "owner.ts"
Cohesion: 0.39
Nodes (6): buildInsights(), idr(), Insight, OwnerDashboard, percentChange(), rupiahRingkas()

### Community 114 - "klaim/aksi.ts"
Cohesion: 0.50
Nodes (5): kirimKlaim(), KlaimHasil, s(), KlaimForm(), JENIS_KLAIM

### Community 115 - "HubDashboard.tsx"
Cohesion: 0.28
Nodes (7): Agenda, HubDashboard(), HubData, jam(), PERAN, STMAN, wkt()

### Community 116 - "RevisiPanel.tsx"
Cohesion: 0.29
Nodes (7): back(), batalkanResi(), FIELD, ubahResi(), D, NAMA, Rev

### Community 117 - "src/app/layout.tsx"
Cohesion: 0.21
Nodes (9): metadata, RootLayout(), viewport, Bar(), NavProgress(), hariIni(), PromptEvent, PwaRegister() (+1 more)

### Community 118 - "Calculator.tsx"
Cohesion: 0.32
Nodes (7): Calculator(), hitung(), emptyItem(), Item, num(), Result, Route

### Community 119 - "kehadiran/route.ts"
Cohesion: 0.83
Nodes (3): GET(), ok(), sel()

### Community 120 - "_resolve_color_mode"
Cohesion: 0.33
Nodes (3): _query_wants_dark(), _resolve_color_mode(), _style_is_dark_primary()

### Community 121 - "koreksi/page.tsx"
Cohesion: 0.38
Nodes (5): ke(), koreksiStatus(), dynamic, metadata, STATUS

### Community 122 - "cod/actions.ts"
Cohesion: 0.31
Nodes (8): catatCod(), go(), konfirmasiCod(), num(), tolakCod(), metadata, Row, ST

### Community 124 - "margin/page.tsx"
Cohesion: 0.47
Nodes (5): Lap, Margin(), metadata, tglOk(), wita()

### Community 125 - "middleware.ts"
Cohesion: 0.40
Nodes (3): @supabase/ssr@^0.6.1, config, @supabase/ssr

### Community 126 - "index.ts"
Cohesion: 0.09
Nodes (18): dynamic, POST(), GET(), alt, contentType, dynamic, Og(), size (+10 more)

### Community 127 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, start, typecheck

### Community 128 - "harga-publik/actions.ts"
Cohesion: 0.30
Nodes (8): back(), segarkan(), simpanCatatan(), simpanHarga(), tambahHarga(), ASAL, Baris, metadata

### Community 129 - "cabang/page.tsx"
Cohesion: 0.40
Nodes (4): C, dynamic, metadata, ZONA

### Community 130 - "ResiForm.tsx"
Cohesion: 0.60
Nodes (3): Lacak(), metadata, ResiForm()

### Community 133 - "pusat/page.tsx"
Cohesion: 0.19
Nodes (11): AppLayout(), dynamic, metadata, Hari, metadata, Pusat(), MenuKaca(), RingkasanHari (+3 more)

### Community 134 - "app/mitra/page.tsx"
Cohesion: 0.40
Nodes (5): Form(), JENIS, metadata, Mitra(), P

### Community 136 - "auth.ts"
Cohesion: 0.07
Nodes (27): metadata, Baris, metadata, STATUS, PilihSemua(), metadata, Row, metadata (+19 more)

## Knowledge Gaps
- **9 isolated node(s):** `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 973 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `harga-publik/actions.ts`, `cabang/page.tsx`, `mv.ts`, `FollowupCard.tsx`, `mv/actions.ts`, `pusat/page.tsx`, `app/mitra/page.tsx`, `rupiah`, `auth.ts`, `PeranDashboard.tsx`, `owner/page.tsx`, `konten/actions.ts`, `brand.ts`, `abs`, `manifest/[id]/page.tsx`, `getRoutePairs`, `lib/seo.ts`, `kehadiran/page.tsx`, `ResiForm.tsx`, `admin-actions.ts`, `[resi]/page.tsx`, `server.ts`, `publicView.ts`, `ongkir/page.tsx`, `input-absen/page.tsx`, `(publik)/[slug]/page.tsx`, `resi.ts`, `OwnerDashboard.tsx`, `fake-supabase.mjs`, `publicRpc.ts`, `StaffHome.tsx`, `layanan/[slug]/page.tsx`, `laporan/page.tsx`, `rekrutmen/page.tsx`, `breadcrumbLd`, `(publik)/page.tsx`, `resi/[id]/page.tsx`, `Icon.tsx`, `panduan-lanjutan.tsx`, `StaffShell.tsx`, `Icon`, `arus/page.tsx`, `web/package.json`, `AbsenForm.tsx`, `laba-rugi/page.tsx`, `dependencies`, `karyawan/actions.ts`, `berita-acara/page.tsx`, `timbang/page.tsx`, `arus/page.tsx`, `KlaimKartu.tsx`, `pegawai/page.tsx`, `PanduanAwal.tsx`, `ringkasan/page.tsx`, `app/jemput/page.tsx`, `TabBar.tsx`, `resi/[id]/cetak/page.tsx`, `manifest/[id]/cetak/page.tsx`, `KendalaPanel.tsx`, `alokasi/page.tsx`, `invoice/[token]/page.tsx`, `BiayaManifest.tsx`, `app/baru/page.tsx`, `HubDashboard.tsx`, `RevisiPanel.tsx`, `src/app/layout.tsx`, `koreksi/page.tsx`, `cod/actions.ts`, `margin/page.tsx`, `middleware.ts`, `index.ts`?**
  _High betweenness centrality (0.132) - this node is a cross-community bridge._
- **What connects `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `mv.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06623376623376623 - nodes in this community are weakly interconnected._
- **Why does `staffRpc()` connect `admin-actions.ts` to `harga-publik/actions.ts`, `cabang/page.tsx`, `mv.ts`, `FollowupCard.tsx`, `mv/actions.ts`, `pusat/page.tsx`, `app/mitra/page.tsx`, `rupiah`, `auth.ts`, `PeranDashboard.tsx`, `konten/actions.ts`, `manifest/[id]/page.tsx`, `kehadiran/page.tsx`, `server.ts`, `input-absen/page.tsx`, `OwnerDashboard.tsx`, `fake-supabase.mjs`, `StaffHome.tsx`, `laporan/page.tsx`, `rekrutmen/page.tsx`, `resi/[id]/page.tsx`, `Icon`, `arus/page.tsx`, `laba-rugi/page.tsx`, `karyawan/actions.ts`, `berita-acara/page.tsx`, `timbang/page.tsx`, `arus/page.tsx`, `KlaimKartu.tsx`, `pegawai/page.tsx`, `ringkasan/page.tsx`, `app/jemput/page.tsx`, `resi/[id]/cetak/page.tsx`, `manifest/[id]/cetak/page.tsx`, `KendalaPanel.tsx`, `alokasi/page.tsx`, `BiayaManifest.tsx`, `app/baru/page.tsx`, `RevisiPanel.tsx`, `kehadiran/route.ts`, `koreksi/page.tsx`, `cod/actions.ts`, `margin/page.tsx`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Should `pusat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09486166007905138 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Icon.tsx` to `FollowupCard.tsx`, `ResiForm.tsx`, `mv.ts`, `pusat/page.tsx`, `auth.ts`, `lib/seo.ts`, `brand.ts`, `konten/actions.ts`, `abs`, `PeranDashboard.tsx`, `getRoutePairs`, `KondisiForm.tsx`, `[resi]/page.tsx`, `server.ts`, `publicView.ts`, `resi.ts`, `OwnerDashboard.tsx`, `fake-supabase.mjs`, `publicRpc.ts`, `StaffHome.tsx`, `layanan/[slug]/page.tsx`, `rekrutmen/page.tsx`, `(publik)/page.tsx`, `next`, `resi/[id]/page.tsx`, `Toast.tsx`, `StaffShell.tsx`, `Icon`, `web/package.json`, `AbsenForm.tsx`, `dependencies`, `karyawan/actions.ts`, `timbang/page.tsx`, `LamarForm.tsx`, `KlaimKartu.tsx`, `Pemindai.tsx`, `PanduanAwal.tsx`, `app/jemput/page.tsx`, `TabBar.tsx`, `resi/[id]/cetak/page.tsx`, `CariPilih`, `KendalaPanel.tsx`, `alokasi/page.tsx`, `invoice/[token]/page.tsx`, `jemput/aksi.ts`, `app/baru/page.tsx`, `klaim/aksi.ts`, `src/app/layout.tsx`, `Calculator.tsx`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `(publik)/[slug]/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11193339500462535 - nodes in this community are weakly interconnected._