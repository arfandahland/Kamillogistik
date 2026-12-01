# Graph Report - Kamillogistik  (2026-12-01)

## Corpus Check
- 1611 files · ~528,085 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 41 file(s) not represented in the graph (top: .csv 35, (none) 3, .example 1)

## Summary
- 2469 nodes · 6406 edges · 127 communities (111 shown, 16 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9201db49`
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
- korporat/[id]/page.tsx
- PeranDashboard.tsx
- lib/seo.ts
- chat.ts
- KontenForm.tsx
- core/package.json
- ekspedisi/page.tsx
- manifest/[id]/page.tsx
- laporan/page.tsx
- [resi]/page.tsx
- kehadiran/page.tsx
- staffRpc
- abs
- steps
- brand.ts
- publicView.ts
- seed.ts
- Calculator.tsx
- input-absen/page.tsx
- resi.ts
- Panduan untuk Pak Kamil (cukup lewat HP)
- OwnerDashboard.tsx
- Login dengan Gmail (Google)
- fake-supabase.mjs
- compilerOptions
- Kamil Logistik Express
- tariff.ts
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
- konten/actions.ts
- rekrutmen/page.tsx
- Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik
- vercel.json
- brand.ts
- (publik)/page.tsx
- layanan/[slug]/page.tsx
- resi/[id]/page.tsx
- skenario.cjs
- CariPilih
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
- jemput/aksi.ts
- pegawai/page.tsx
- staffText.ts
- karyawan/actions.ts
- dependencies
- pentest.cjs
- UI/UX Pro Max - Design Intelligence
- staffText.ts
- arus/page.tsx
- lib/repo.ts
- timbang/page.tsx
- laporan.cjs
- vitest
- KlaimKartu.tsx
- Scene3D.tsx
- Pemindai.tsx
- PanduanAwal.tsx
- Pre-Delivery Checklist (canonical — the only one)
- Quick Reference
- reasoning_contract.py
- ui-ux-designer.md
- ringkasan/page.tsx
- owner/page.tsx
- TabBar.tsx
- LamarForm.tsx
- manifest/[id]/cetak/page.tsx
- audit-semua-peran.cjs
- PosisiBaris.tsx
- sw.js
- klaim/aksi.ts
- laporan.cjs
- publicRpc.ts
- testimoni.ts
- resi/[id]/cetak/page.tsx
- hapus-resi/page.tsx
- Audit spesifikasi vs implementasi (Kamil Logistik)
- HubDashboard.tsx
- RevisiPanel.tsx
- src/app/layout.tsx
- kehadiran/route.ts
- _resolve_color_mode
- bangun.py
- middleware.ts
- scripts
- lib/repo.ts
- kehadiran/[id]/page.tsx
- offline/page.tsx
- _select_palette_for_mode
- _flatten_tokens
- inspection.ts
- next

## God Nodes (most connected - your core abstractions)
1. `staffRpc()` - 206 edges
2. `next` - 177 edges
3. `Icon()` - 132 edges
4. `requireRole()` - 96 edges
5. `react` - 87 edges
6. `BackLink()` - 73 edges
7. `tanggalWaktu()` - 61 edges
8. `waLink()` - 51 edges
9. `SubmitButton()` - 50 edges
10. `rupiah()` - 48 edges

## Surprising Connections (you probably didn't know these)
- `1. Dua jalur masuk dan dua arah` --references--> `nextStatus()`  [INFERRED]
  docs/AUDIT-SPESIFIKASI.md → packages/core/src/status.ts
- `ResiDetail()` --indirect_call--> `isProblem()`  [INFERRED]
  apps/web/src/app/app/resi/[id]/page.tsx → packages/core/src/inspection.ts
- `harga()` --calls--> `priceLabel()`  [EXTRACTED]
  apps/web/src/lib/panduan.tsx → packages/core/src/service/seo.ts
- `POST()` --calls--> `handleQuote()`  [EXTRACTED]
  apps/web/src/app/api/ongkir/route.ts → packages/core/src/service/handlers.ts
- `GET()` --calls--> `handleRoutes()`  [EXTRACTED]
  apps/web/src/app/api/rute/route.ts → packages/core/src/service/handlers.ts

## Import Cycles
- None detected.

## Communities (127 total, 16 thin omitted)

### Community 0 - "CLAUDE.md"
Cohesion: 0.40
Nodes (4): Agen desain UI/UX, graphify, Skill UI/UX Pro Max, Tema Malam Kamil (arahan pemilik, 23 Nov 2026)

### Community 1 - "FollowupCard.tsx"
Cohesion: 0.23
Nodes (14): tandaiDihubungi(), FollowupCard(), FOLLOWUP_LABEL, FollowupItem, FollowupKind, followupLink(), followupMessage(), rp() (+6 more)

### Community 2 - "mv.ts"
Cohesion: 0.06
Nodes (47): metadata, Row, metadata, Item, KIRIMAN_JENIS, metadata, metadata, Baris (+39 more)

### Community 3 - "pusat.ts"
Cohesion: 0.08
Nodes (25): MenuKaca(), RingkasanHari, Aksi, AKUN, ARUS, CARI, CODM, DIHUBUNGI (+17 more)

### Community 4 - "mv/actions.ts"
Cohesion: 0.13
Nodes (42): angka(), balik(), buatLinkVendor(), cabutLinkVendor(), daftarSJ(), desimal(), flag(), go() (+34 more)

### Community 5 - "(publik)/[slug]/page.tsx"
Cohesion: 0.12
Nodes (37): dynamicParams, find(), generateMetadata(), generateStaticParams(), revalidate, RoutePage(), WilayahPage(), getRoutePairs() (+29 more)

### Community 6 - "flow.cjs"
Cohesion: 0.17
Nodes (11): act(), { chromium }, ctxFor(), invoiceKasir(), login(), noOverflow(), ok(), pilihTujuan() (+3 more)

### Community 7 - "korporat/[id]/page.tsx"
Cohesion: 0.05
Nodes (60): aturHubTransit(), aturTempo(), batalkanBayar(), buatPetugas(), catatBayar(), flag(), go(), hardcopyDiterima() (+52 more)

### Community 8 - "PeranDashboard.tsx"
Cohesion: 0.19
Nodes (27): Beranda(), KendalaBadge(), Spark(), Angka(), DepoDash(), DepoData, GudangDash(), GudangData (+19 more)

### Community 9 - "lib/seo.ts"
Cohesion: 0.18
Nodes (19): Kontak(), metadata, KOMITMEN, metadata, Tentang(), AngkaHitung(), PATH, Sosmed() (+11 more)

### Community 10 - "chat.ts"
Cohesion: 0.13
Nodes (22): dynamic, POST(), publicRepo, MODA_LABEL, angka(), ChatCtx, ChatDeps, ChatReply (+14 more)

### Community 11 - "KontenForm.tsx"
Cohesion: 0.22
Nodes (17): Item, JENIS, KontenForm(), pilih(), KOTA, pecah(), deteksiDesain(), difusi() (+9 more)

### Community 12 - "core/package.json"
Cohesion: 0.13
Nodes (16): dependencies, zod@^3.23.0, devDependencies, typescript@^5.6.0, vitest@^2.1.0, typescript, main, name (+8 more)

### Community 13 - "ekspedisi/page.tsx"
Cohesion: 0.13
Nodes (10): Hub(), metadata, revalidate, alt, contentType, Og(), revalidate, size (+2 more)

### Community 14 - "manifest/[id]/page.tsx"
Cohesion: 0.10
Nodes (38): back(), berangkatManifest(), bongkarSemuaLengkap(), buatManifest(), bukaSegel(), hapusManifest(), hasil(), isiModa() (+30 more)

### Community 15 - "laporan/page.tsx"
Cohesion: 0.28
Nodes (12): akhirBulan(), awalBulan(), bulanIni(), EKSPOR, geser(), iso(), Laporan, LaporanPemilik() (+4 more)

### Community 16 - "[resi]/page.tsx"
Cohesion: 0.14
Nodes (15): GET(), kirimNilai(), NilaiHasil, Lacak(), metadata, dynamic, generateMetadata(), P (+7 more)

### Community 17 - "kehadiran/page.tsx"
Cohesion: 0.24
Nodes (11): Cab, dynamic, fmtMenit(), Hari, Kehadiran(), metadata, ok(), Peg (+3 more)

### Community 18 - "staffRpc"
Cohesion: 0.05
Nodes (35): GET(), ke(), ubahProfil(), ST, ubahCalonMitra(), back(), done(), laporKendala() (+27 more)

### Community 19 - "abs"
Cohesion: 0.08
Nodes (25): GET(), revalidate, GET(), revalidate, Artikel(), revalidate, metadata, PetaSitus() (+17 more)

### Community 20 - "steps"
Cohesion: 0.11
Nodes (17): SITE_URL, jobs, uji, name, on, pull_request, push, branches (+9 more)

### Community 21 - "brand.ts"
Cohesion: 0.10
Nodes (23): dynamic, Masuk, metadata, PESAN, NotFound(), PublikLayout(), TABS, Aksi (+15 more)

### Community 22 - "publicView.ts"
Cohesion: 0.14
Nodes (16): Proses(), ICON, ResiStepper(), SHORT, SHORT_MODA, maskName(), MODA_KATA, PUBLIC_STEPS (+8 more)

### Community 23 - "seed.ts"
Cohesion: 0.11
Nodes (19): routes(), Place, Repo, RouteService, ShipmentRecord, TrackEvent, buildEvents(), DEMO_SHIPMENTS (+11 more)

### Community 24 - "Calculator.tsx"
Cohesion: 0.13
Nodes (15): metadata, Ongkir(), Calculator(), hitung(), emptyItem(), Item, num(), Result (+7 more)

### Community 25 - "input-absen/page.tsx"
Cohesion: 0.22
Nodes (8): inputAbsen(), waktuOk(), Cab, dynamic, Hari, metadata, SUMBER, wita()

### Community 26 - "resi.ts"
Cohesion: 0.11
Nodes (26): KodeResi(), Pemindai, PemindaiPublik(), BULAN, CaraMasuk, explainResi(), formatResi(), isManifestCode() (+18 more)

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

### Community 33 - "tariff.ts"
Cohesion: 0.15
Nodes (14): DEMO_ROUTES, applyRounding(), assertPositiveFinite(), calculateTariff(), DEFAULT_VOLUMETRIC_DIVISOR, Dimensions, PieceInput, RoundingMode (+6 more)

### Community 34 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noEmit, noUncheckedIndexedAccess, resolveJsonModule, skipLibCheck (+2 more)

### Community 35 - "core.py"
Cohesion: 0.05
Nodes (33): BM25, _contains_phrase(), detect_domain(), _domain_keywords(), _exact_match_diagnostic(), _exact_row_identity(), _exact_stack_identifier(), _file_signature() (+25 more)

### Community 36 - "StaffHome.tsx"
Cohesion: 0.17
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

### Community 47 - "Memuat"
Cohesion: 0.31
Nodes (5): Loading(), Loading(), Loading(), Loading(), Memuat()

### Community 48 - "layanan/[slug]/page.tsx"
Cohesion: 0.18
Nodes (14): metadata, generateMetadata(), LayananHalaman(), LANGSUNG, Menu, PERUSAHAAN, SiteNav(), WilNav (+6 more)

### Community 49 - "validate_data.py"
Cohesion: 0.09
Nodes (38): _css_font(), _catalog_date(), _check_app_interface_contract(), _check_catalog_contract(), _check_catalog_summary(), _check_chart_contract(), _check_color_contract(), _check_core_data_contract() (+30 more)

### Community 52 - "Peta 25 fitur untuk tiap akun"
Cohesion: 0.13
Nodes (14): 1. Pemilik (hanya memantau), 2. Kepala gudang (Manajer), 3. Kasir (mitra), 4. Kurir, 5. Staf gudang, 6. Sopir kontainer, 7. HRD, 8. Admin konten (+6 more)

### Community 53 - "konten/actions.ts"
Cohesion: 0.32
Nodes (8): geserKonten(), hapusKonten(), Hasil, muatBawaan(), segar(), simpanKonten(), KontenBaris(), MuatBawaan()

### Community 54 - "rekrutmen/page.tsx"
Cohesion: 0.23
Nodes (4): metadata, D, metadata, WARNA

### Community 55 - "Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik"
Cohesion: 0.10
Nodes (20): 0. Ringkasan untuk rapat (1 halaman), 10. Keputusan yang dibutuhkan dari tim, 11. Yang belum saya verifikasi dari kode, 1. Peran dan jobdesk MV, 2.1 Atribut wajib tiap pengiriman, 2.2 Masalah yang ditemukan di kode saat ini, 2.3 Matriks akses modul MV, 2.4 Penjualan per cabang: terkelompok dan filter pintar (+12 more)

### Community 57 - "brand.ts"
Cohesion: 0.09
Nodes (35): Jadwal(), metadata, revalidate, Jemput(), metadata, Karir(), metadata, metadata (+27 more)

### Community 58 - "(publik)/page.tsx"
Cohesion: 0.18
Nodes (21): Home(), JANGKAUAN, KIRIM, LANGKAH, LAYANAN, metadata, revalidate, USP (+13 more)

### Community 59 - "layanan/[slug]/page.tsx"
Cohesion: 0.31
Nodes (7): BeratVolumetrik(), FAQ, metadata, f(), HitungVolume(), n(), faqLd()

### Community 60 - "resi/[id]/page.tsx"
Cohesion: 0.05
Nodes (41): back(), buatResi(), catatTerima(), keluar(), lanjut(), modaTersedia(), num(), periksa() (+33 more)

### Community 61 - "skenario.cjs"
Cohesion: 0.23
Nodes (11): act(), { chromium }, direction(), fs, login(), ok(), periksaDulu(), pick() (+3 more)

### Community 62 - "CariPilih"
Cohesion: 0.40
Nodes (9): CariPilih(), ambil(), buka(), pasang(), pasangChip(), pindai(), sinkron(), Item (+1 more)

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
Cohesion: 0.14
Nodes (15): AutoLabel(), Gerak(), Ctx, NavIndukProvider(), useNavInduk(), StaffHeader(), Me, StaffShell() (+7 more)

### Community 70 - "Icon"
Cohesion: 0.08
Nodes (71): QrAbsen(), CalonMitra(), Cod(), HapusResiPage(), JemputAntrean(), PengaturanAbsen(), KaryawanHalaman(), Kendala() (+63 more)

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

### Community 76 - "jemput/aksi.ts"
Cohesion: 0.50
Nodes (5): JemputHasil, kirimJemput(), s(), JemputForm(), LAYANAN_JEMPUT

### Community 77 - "pegawai/page.tsx"
Cohesion: 0.08
Nodes (38): Akun(), hpTampil(), inisial(), metadata, Profil, tgl(), tglJam(), absen() (+30 more)

### Community 78 - "staffText.ts"
Cohesion: 0.11
Nodes (19): buildInsights(), idr(), Insight, OwnerDashboard, percentChange(), rupiahRingkas(), ACTION_LABEL, CAN_CREATE_ORDER (+11 more)

### Community 79 - "karyawan/actions.ts"
Cohesion: 0.14
Nodes (18): HasilKaryawan, koreksiAbsen(), OFFSET, resetPin(), segarkan(), simpanCabang(), simpanKaryawan(), ubahAktif() (+10 more)

### Community 80 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, bwip-js@^4.11.4, @kamil/core@*, next@^15.1.0, react@^19.0.0, react-dom@^19.0.0, @supabase/supabase-js@^2.119.0, bwip-js (+3 more)

### Community 81 - "pentest.cjs"
Cohesion: 0.22
Nodes (8): as(), { chromium }, DB, denied(), fs, { Pool }, rows, rpc()

### Community 82 - "UI/UX Pro Max - Design Intelligence"
Cohesion: 0.11
Nodes (18): Before Delivering App UI, Example Workflow, If a search returns 0 results, Output Formats, Query Contract, Rule Categories by Priority, Running the search tool, Step 1: Analyze User Requirements (+10 more)

### Community 83 - "staffText.ts"
Cohesion: 0.10
Nodes (29): Aksi, aksiBerikut(), ArahArus, arahArus(), BarisArus, FASE_KELUAR, FASE_MASUK, FaseArus (+21 more)

### Community 84 - "arus/page.tsx"
Cohesion: 0.08
Nodes (38): Arus(), Cari(), Hit, Man, metadata, iso(), Komisi(), metadata (+30 more)

### Community 85 - "lib/repo.ts"
Cohesion: 0.17
Nodes (19): ASAL_HARGA, AsalHarga, Baris, cariHarga(), cariHargaBalik(), CATATAN_BALIK, DAFTAR_HARGA, etaTengah() (+11 more)

### Community 86 - "timbang/page.tsx"
Cohesion: 0.21
Nodes (11): cariBarangTimbang(), num(), timbangBarang(), dynamic, Info, metadata, Timbang(), HasilCari (+3 more)

### Community 87 - "laporan.cjs"
Cohesion: 0.22
Nodes (5): { chromium, devices }, PAGES, bwip, { chromium }, fs

### Community 88 - "vitest"
Cohesion: 0.05
Nodes (6): deps, repo, base, CASES, routesJson, vitest

### Community 89 - "KlaimKartu.tsx"
Cohesion: 0.11
Nodes (22): catatJemput(), ST, ubahJemput(), ST, ubahKlaim(), usulKlaim(), lama(), Rekrutmen() (+14 more)

### Community 90 - "Scene3D.tsx"
Cohesion: 0.29
Nodes (6): AMBER, Box, BOXES, MINT, SUN, TEAL

### Community 91 - "Pemindai.tsx"
Cohesion: 0.17
Nodes (8): @zxing/browser@^0.2.1, @zxing/library@^0.23.0, bunyi(), HINTS, Pemindai(), Props, @zxing/browser, @zxing/library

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
Cohesion: 0.27
Nodes (10): Day, Delta(), dynamic, geser(), iso(), metadata, nowWita(), P (+2 more)

### Community 99 - "TabBar.tsx"
Cohesion: 0.36
Nodes (7): Sidebar(), Tab, DenganParam(), IsiTab(), Tab, TabBar(), isActive()

### Community 100 - "LamarForm.tsx"
Cohesion: 0.23
Nodes (7): kirimLamaran(), LamarHasil, s(), bacaPdf(), kecilkan(), LamarForm(), pilihBerkas()

### Community 101 - "manifest/[id]/cetak/page.tsx"
Cohesion: 0.11
Nodes (12): gantiQr(), dynamic, metadata, B, dynamic, metadata, dynamic, M (+4 more)

### Community 102 - "audit-semua-peran.cjs"
Cohesion: 0.29
Nodes (5): AKUN, { chromium, devices }, fs, PUBLIK, TAUTAN

### Community 105 - "klaim/aksi.ts"
Cohesion: 0.50
Nodes (5): kirimKlaim(), KlaimHasil, s(), KlaimForm(), JENIS_KLAIM

### Community 106 - "laporan.cjs"
Cohesion: 0.38
Nodes (6): { chromium }, data, esc(), fs, img(), sections

### Community 108 - "publicRpc.ts"
Cohesion: 0.17
Nodes (10): kirimVendor(), dynamic, Info, metadata, MODA, Vendor(), JENIS, VendorForm() (+2 more)

### Community 109 - "testimoni.ts"
Cohesion: 0.21
Nodes (9): BuktiShowcase(), JENIS, jenisDari(), pecahRute(), POIN, Baris, BAWAAN, BAWAAN_FILES (+1 more)

### Community 111 - "resi/[id]/cetak/page.tsx"
Cohesion: 0.14
Nodes (15): dynamic, M, metadata, SuratJalan(), Cetak(), D, dynamic, metadata (+7 more)

### Community 112 - "hapus-resi/page.tsx"
Cohesion: 0.28
Nodes (5): hapusResi(), Baris, metadata, STATUS, PilihSemua()

### Community 114 - "Audit spesifikasi vs implementasi (Kamil Logistik)"
Cohesion: 0.22
Nodes (8): 1. Dua jalur masuk dan dua arah, 2. Sembilan tahap dan pengecualian, 3. State machine dan sinkronisasi, 4. Fitur penunjang, 5. Peran, hak akses, audit, 6. Rencana perbaikan, Audit spesifikasi vs implementasi (Kamil Logistik), Pembaruan setelah perbaikan (migrasi 028 sampai 030)

### Community 115 - "HubDashboard.tsx"
Cohesion: 0.13
Nodes (12): GET(), KOLOM, sel(), tgl(), tglOk(), Agenda, HubDashboard(), HubData (+4 more)

### Community 116 - "RevisiPanel.tsx"
Cohesion: 0.15
Nodes (13): back(), batalkanResi(), FIELD, ubahResi(), V, D, NAMA, Rev (+5 more)

### Community 117 - "src/app/layout.tsx"
Cohesion: 0.21
Nodes (9): metadata, RootLayout(), viewport, Bar(), NavProgress(), hariIni(), PromptEvent, PwaRegister() (+1 more)

### Community 119 - "kehadiran/route.ts"
Cohesion: 0.83
Nodes (3): GET(), ok(), sel()

### Community 120 - "_resolve_color_mode"
Cohesion: 0.33
Nodes (3): _query_wants_dark(), _resolve_color_mode(), _style_is_dark_primary()

### Community 124 - "middleware.ts"
Cohesion: 0.40
Nodes (3): @supabase/ssr@^0.6.1, config, @supabase/ssr

### Community 125 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, start, typecheck

### Community 126 - "lib/repo.ts"
Cohesion: 0.16
Nodes (13): POST(), GET(), alt, contentType, dynamic, Og(), size, repo (+5 more)

### Community 127 - "kehadiran/[id]/page.tsx"
Cohesion: 0.36
Nodes (7): D, dynamic, fmt(), KehadiranPegawai(), metadata, ok(), tgl()

### Community 135 - "inspection.ts"
Cohesion: 0.29
Nodes (6): Inspection, InspectionStage, isProblem(), KEMASAN_LABEL, KONDISI_LABEL, STAGE_LABEL

### Community 136 - "next"
Cohesion: 0.04
Nodes (59): Baru(), metadata, metadata, Catatan(), metadata, NAMA, Row, metadata (+51 more)

## Knowledge Gaps
- **9 isolated node(s):** `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 959 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `offline/page.tsx`, `mv.ts`, `FollowupCard.tsx`, `mv/actions.ts`, `(publik)/[slug]/page.tsx`, `pusat.ts`, `korporat/[id]/page.tsx`, `PeranDashboard.tsx`, `lib/seo.ts`, `chat.ts`, `ekspedisi/page.tsx`, `manifest/[id]/page.tsx`, `laporan/page.tsx`, `[resi]/page.tsx`, `kehadiran/page.tsx`, `staffRpc`, `abs`, `brand.ts`, `publicView.ts`, `Calculator.tsx`, `input-absen/page.tsx`, `resi.ts`, `OwnerDashboard.tsx`, `fake-supabase.mjs`, `StaffHome.tsx`, `layanan/[slug]/page.tsx`, `konten/actions.ts`, `rekrutmen/page.tsx`, `brand.ts`, `(publik)/page.tsx`, `layanan/[slug]/page.tsx`, `resi/[id]/page.tsx`, `panduan-lanjutan.tsx`, `StaffShell.tsx`, `Icon`, `arus/page.tsx`, `web/package.json`, `AbsenForm.tsx`, `laba-rugi/page.tsx`, `pegawai/page.tsx`, `karyawan/actions.ts`, `dependencies`, `arus/page.tsx`, `timbang/page.tsx`, `KlaimKartu.tsx`, `PanduanAwal.tsx`, `ringkasan/page.tsx`, `owner/page.tsx`, `TabBar.tsx`, `manifest/[id]/cetak/page.tsx`, `publicRpc.ts`, `resi/[id]/cetak/page.tsx`, `hapus-resi/page.tsx`, `HubDashboard.tsx`, `RevisiPanel.tsx`, `src/app/layout.tsx`, `middleware.ts`, `lib/repo.ts`, `kehadiran/[id]/page.tsx`?**
  _High betweenness centrality (0.132) - this node is a cross-community bridge._
- **What connects `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `mv.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05573770491803279 - nodes in this community are weakly interconnected._
- **Why does `staffRpc()` connect `staffRpc` to `FollowupCard.tsx`, `mv.ts`, `mv/actions.ts`, `korporat/[id]/page.tsx`, `next`, `PeranDashboard.tsx`, `manifest/[id]/page.tsx`, `laporan/page.tsx`, `kehadiran/page.tsx`, `input-absen/page.tsx`, `OwnerDashboard.tsx`, `fake-supabase.mjs`, `konten/actions.ts`, `rekrutmen/page.tsx`, `resi/[id]/page.tsx`, `Icon`, `arus/page.tsx`, `laba-rugi/page.tsx`, `pegawai/page.tsx`, `karyawan/actions.ts`, `arus/page.tsx`, `timbang/page.tsx`, `KlaimKartu.tsx`, `ringkasan/page.tsx`, `manifest/[id]/cetak/page.tsx`, `PosisiBaris.tsx`, `resi/[id]/cetak/page.tsx`, `hapus-resi/page.tsx`, `HubDashboard.tsx`, `RevisiPanel.tsx`, `kehadiran/route.ts`, `kehadiran/[id]/page.tsx`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `pusat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08262108262108261 - nodes in this community are weakly interconnected._
- **Why does `bwip-js` connect `dependencies` to `web/package.json`, `laporan.cjs`, `resi/[id]/cetak/page.tsx`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `mv/actions.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13120567375886524 - nodes in this community are weakly interconnected._