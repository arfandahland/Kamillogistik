# Graph Report - Kamillogistik  (2026-12-04)

## Corpus Check
- 1628 files · ~540,816 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 41 file(s) not represented in the graph (top: .csv 35, (none) 3, .example 1)

## Summary
- 2530 nodes · 6517 edges · 126 communities (109 shown, 17 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d8e5dfaf`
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
- karir/page.tsx
- konten/actions.ts
- HitungVolume.tsx
- wilayah.ts
- manifest/[id]/page.tsx
- fake-supabase.mjs
- [resi]/page.tsx
- kehadiran/page.tsx
- tariff.ts
- admin-actions.ts
- steps
- masuk/page.tsx
- publicView.ts
- seed.ts
- ongkir/page.tsx
- input-absen/actions.ts
- chat.ts
- Panduan untuk Pak Kamil (cukup lewat HP)
- OwnerDashboard.tsx
- Login dengan Gmail (Google)
- index.ts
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
- laporan/page.tsx
- rekrutmen/page.tsx
- Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik
- vercel.json
- brand.ts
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
- tanggalWaktu
- akun/page.tsx
- web/package.json
- AbsenForm.tsx
- Audit spesifikasi vs implementasi (Kamil Logistik)
- DesignSystemGenerator
- chat.test.ts
- mitra/aksi.ts
- status.ts
- cod/page.tsx
- package.json
- pentest.cjs
- UI/UX Pro Max - Design Intelligence
- format_ascii_box
- Icon
- lib/repo.ts
- supabaseRepo.test.ts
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
- owner.ts
- TabBar.tsx
- inspection.ts
- resi/[id]/cetak/page.tsx
- keuangan/page.tsx
- arus.ts
- sw.js
- vitest
- laporan.cjs
- KendalaPanel.tsx
- jemput/aksi.ts
- followup.test.ts
- BiayaManifest.tsx
- Peta arsitektur
- app/baru/page.tsx
- ResiForm.tsx
- Keputusan bisnis dan utang teknis
- HubDashboard.tsx
- owner/page.tsx
- react
- kehadiran/route.ts
- _resolve_color_mode
- arus/page.tsx
- harga-publik/actions.ts
- _flatten_tokens
- pusat/page.tsx
- auth.ts

## God Nodes (most connected - your core abstractions)
1. `staffRpc()` - 212 edges
2. `next` - 181 edges
3. `Icon()` - 133 edges
4. `requireRole()` - 103 edges
5. `react` - 86 edges
6. `BackLink()` - 75 edges
7. `tanggalWaktu()` - 63 edges
8. `SubmitButton()` - 51 edges
9. `waLink()` - 49 edges
10. `rupiah()` - 48 edges

## Surprising Connections (you probably didn't know these)
- `Dokumen proyek (baca sebelum mengubah)` --references--> `requireRole()`  [INFERRED]
  CLAUDE.md → apps/web/src/lib/auth.ts
- `1. Dua jalur masuk dan dua arah` --references--> `nextStatus()`  [INFERRED]
  docs/AUDIT-SPESIFIKASI.md → packages/core/src/status.ts
- `Matriks peran × halaman` --references--> `requireRole()`  [INFERRED]
  docs/MATRIKS-PERAN.md → apps/web/src/lib/auth.ts
- `Alur data` --references--> `requireRole()`  [INFERRED]
  docs/PETA-ARSITEKTUR.md → apps/web/src/lib/auth.ts
- `Alur data` --references--> `publicRpc()`  [INFERRED]
  docs/PETA-ARSITEKTUR.md → apps/web/src/lib/publicRpc.ts

## Import Cycles
- None detected.

## Communities (126 total, 17 thin omitted)

### Community 0 - "CLAUDE.md"
Cohesion: 0.33
Nodes (5): Agen desain UI/UX, Dokumen proyek (baca sebelum mengubah), graphify, Skill UI/UX Pro Max, Tema Malam Kamil (arahan pemilik, 23 Nov 2026)

### Community 1 - "FollowupCard.tsx"
Cohesion: 0.22
Nodes (14): tandaiDihubungi(), FollowupCard(), FOLLOWUP_LABEL, FollowupItem, FollowupKind, followupLink(), followupMessage(), rp() (+6 more)

### Community 2 - "mv.ts"
Cohesion: 0.06
Nodes (72): metadata, SJDariMV(), Alokasi(), Dok, KIR, LANJUT, LinkV, metadata (+64 more)

### Community 3 - "pusat.ts"
Cohesion: 0.09
Nodes (23): Aksi, AKUN, ARUS, CARI, CODM, DIHUBUNGI, G(), grupPusatAsli() (+15 more)

### Community 4 - "mv/actions.ts"
Cohesion: 0.27
Nodes (27): angka(), balik(), buatLinkVendor(), cabutLinkVendor(), daftarSJ(), desimal(), flag(), go() (+19 more)

### Community 5 - "(publik)/[slug]/page.tsx"
Cohesion: 0.15
Nodes (28): dynamicParams, find(), generateMetadata(), generateStaticParams(), revalidate, RoutePage(), harga(), serviceLd() (+20 more)

### Community 6 - "flow.cjs"
Cohesion: 0.17
Nodes (11): act(), { chromium }, ctxFor(), invoiceKasir(), login(), noOverflow(), ok(), pilihTujuan() (+3 more)

### Community 7 - "rupiah"
Cohesion: 0.06
Nodes (53): angka(), daftarKorporat(), hapusTarifKhusus(), portalAksi(), simpanArgs(), simpanTarifKhusus(), ubahBasisTagih(), ubahKorporat() (+45 more)

### Community 8 - "PeranDashboard.tsx"
Cohesion: 0.21
Nodes (26): Beranda(), KendalaBadge(), Spark(), Angka(), DepoDash(), DepoData, GudangDash(), GudangData (+18 more)

### Community 9 - "lib/seo.ts"
Cohesion: 0.13
Nodes (23): metadata, Kontak(), metadata, TABS, KOMITMEN, metadata, Tentang(), AngkaHitung() (+15 more)

### Community 10 - "karir/page.tsx"
Cohesion: 0.18
Nodes (13): Karir(), metadata, LANGKAH, MANFAAT, metadata, Buka, LamarCtx, LamarProvider() (+5 more)

### Community 11 - "konten/actions.ts"
Cohesion: 0.08
Nodes (37): geserKonten(), hapusKonten(), Hasil, muatBawaan(), segar(), simpanKonten(), Konten(), metadata (+29 more)

### Community 12 - "HitungVolume.tsx"
Cohesion: 0.36
Nodes (5): FAQ, metadata, f(), HitungVolume(), n()

### Community 13 - "wilayah.ts"
Cohesion: 0.19
Nodes (12): PublicRoute, KETERANGAN_TARIF, KOTA, KOTA_KE_WILAYAH, posisiHarga(), ringkasanWilayah(), Wilayah, WILAYAH (+4 more)

### Community 14 - "manifest/[id]/page.tsx"
Cohesion: 0.06
Nodes (49): back(), berangkatManifest(), bongkarSemuaLengkap(), buatManifest(), bukaSegel(), hapusManifest(), hasil(), isiModa() (+41 more)

### Community 15 - "fake-supabase.mjs"
Cohesion: 0.18
Nodes (6): b64(), here, jwt(), pool, session(), userJson()

### Community 16 - "[resi]/page.tsx"
Cohesion: 0.11
Nodes (21): dynamic, POST(), GET(), alt, contentType, dynamic, Og(), size (+13 more)

### Community 17 - "kehadiran/page.tsx"
Cohesion: 0.24
Nodes (11): Cab, dynamic, fmtMenit(), Hari, Kehadiran(), metadata, ok(), Peg (+3 more)

### Community 18 - "tariff.ts"
Cohesion: 0.15
Nodes (14): DEMO_ROUTES, applyRounding(), assertPositiveFinite(), calculateTariff(), DEFAULT_VOLUMETRIC_DIVISOR, Dimensions, PieceInput, RoundingMode (+6 more)

### Community 19 - "admin-actions.ts"
Cohesion: 0.07
Nodes (30): GET(), aturHubTransit(), aturTempo(), batalkanBayar(), buatPetugas(), catatBayar(), flag(), go() (+22 more)

### Community 20 - "steps"
Cohesion: 0.11
Nodes (17): SITE_URL, jobs, uji, name, on, pull_request, push, branches (+9 more)

### Community 21 - "masuk/page.tsx"
Cohesion: 0.16
Nodes (11): dynamic, Masuk, metadata, PESAN, LoginHelp(), Opsi, OPSI, Scene3D() (+3 more)

### Community 22 - "publicView.ts"
Cohesion: 0.17
Nodes (14): Proses(), ICON, ResiStepper(), SHORT, SHORT_MODA, maskName(), MODA_KATA, PUBLIC_STEPS (+6 more)

### Community 23 - "seed.ts"
Cohesion: 0.14
Nodes (17): Place, RouteService, ShipmentRecord, TrackEvent, buildEvents(), DEMO_SHIPMENTS, ev(), JKT (+9 more)

### Community 24 - "ongkir/page.tsx"
Cohesion: 0.09
Nodes (15): POST(), metadata, Ongkir(), Calculator(), hitung(), emptyItem(), Item, num() (+7 more)

### Community 26 - "chat.ts"
Cohesion: 0.08
Nodes (40): KodeResi(), PemindaiPublik(), BULAN, CaraMasuk, explainResi(), formatResi(), isManifestCode(), MANIFEST_STATUS_LABEL (+32 more)

### Community 27 - "Panduan untuk Pak Kamil (cukup lewat HP)"
Cohesion: 0.12
Nodes (15): Animasi proses, Aplikasi petugas (alamat: `/masuk`), Bagaimana sistem ini dijalankan, Cara minta perubahan (selalu lewat chat dengan Claude), Dashboard Pemilik (hanya memantau), Hal yang perlu diketahui, Invoice dan pembayaran, Lowongan kerja, konten website, dan akun baru (+7 more)

### Community 28 - "OwnerDashboard.tsx"
Cohesion: 0.15
Nodes (20): AreaChart(), BarChart(), BULAN, CountUp(), Donut(), HBars(), niceMax(), Series (+12 more)

### Community 29 - "Login dengan Gmail (Google)"
Cohesion: 0.25
Nodes (7): 1. Buat kunci di Google Cloud, 2. Aktifkan di Supabase, 3. Alamat kembali, 4. Matikan pendaftaran bebas (penting), 5. Nyalakan tombol, Cara pakai, Login dengan Gmail (Google)

### Community 30 - "index.ts"
Cohesion: 0.17
Nodes (15): hapusLamaran(), ubahLamaran(), LamaranKartu(), HRD_WA, HRD_WA_TAMPIL, KELOMPOK_POSISI, LABEL_STATUS_LAMARAN, pesanKeHrd() (+7 more)

### Community 31 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, incremental, isolatedModules, jsx, lib, paths, plugins (+4 more)

### Community 32 - "Kamil Logistik Express"
Cohesion: 0.17
Nodes (11): Berikutnya, Catatan data (perlu konfirmasi Fase 0), Fitur inti, Fitur tambahan (migrasi 014-018), Identitas visual (dari materi promosi), Kamil Logistik Express, Keamanan dan uji penetrasi, Pricelist dan data (+3 more)

### Community 33 - "publicRpc.ts"
Cohesion: 0.16
Nodes (13): kirimNilai(), NilaiHasil, kirimVendor(), dynamic, Info, metadata, MODA, Vendor() (+5 more)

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
Nodes (33): GET(), revalidate, GET(), revalidate, metadata, revalidate, metadata, revalidate (+25 more)

### Community 49 - "validate_data.py"
Cohesion: 0.09
Nodes (38): _catalog_date(), _check_app_interface_contract(), _check_catalog_contract(), _check_catalog_summary(), _check_chart_contract(), _check_color_contract(), _check_core_data_contract(), _check_file() (+30 more)

### Community 52 - "Peta 25 fitur untuk tiap akun"
Cohesion: 0.13
Nodes (14): 1. Pemilik (hanya memantau), 2. Kepala gudang (Manajer), 3. Kasir (mitra), 4. Kurir, 5. Staf gudang, 6. Sopir kontainer, 7. HRD, 8. Admin konten (+6 more)

### Community 53 - "laporan/page.tsx"
Cohesion: 0.28
Nodes (12): akhirBulan(), awalBulan(), bulanIni(), EKSPOR, geser(), iso(), Laporan, LaporanPemilik() (+4 more)

### Community 54 - "rekrutmen/page.tsx"
Cohesion: 0.08
Nodes (21): GET(), KOLOM, sel(), tgl(), tglOk(), metadata, aturPosisi(), D (+13 more)

### Community 55 - "Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik"
Cohesion: 0.10
Nodes (20): 0. Ringkasan untuk rapat (1 halaman), 10. Keputusan yang dibutuhkan dari tim, 11. Yang belum saya verifikasi dari kode, 1. Peran dan jobdesk MV, 2.1 Atribut wajib tiap pengiriman, 2.2 Masalah yang ditemukan di kode saat ini, 2.3 Matriks akses modul MV, 2.4 Penjualan per cabang: terkelompok dan filter pintar (+12 more)

### Community 57 - "brand.ts"
Cohesion: 0.14
Nodes (29): NotFound(), BeratVolumetrik(), Jadwal(), metadata, revalidate, Jemput(), metadata, metadata (+21 more)

### Community 58 - "(publik)/page.tsx"
Cohesion: 0.18
Nodes (21): Home(), JANGKAUAN, KIRIM, LANGKAH, LAYANAN, metadata, revalidate, USP (+13 more)

### Community 59 - "next"
Cohesion: 0.07
Nodes (21): metadata, Hub(), metadata, revalidate, PublikLayout(), AutoLabel(), Aksi, AWAL (+13 more)

### Community 60 - "resi/[id]/page.tsx"
Cohesion: 0.06
Nodes (32): back(), buatResi(), catatTerima(), keluar(), lanjut(), modaTersedia(), num(), periksa() (+24 more)

### Community 61 - "skenario.cjs"
Cohesion: 0.23
Nodes (11): act(), { chromium }, direction(), fs, login(), ok(), periksaDulu(), pick() (+3 more)

### Community 62 - "Icon.tsx"
Cohesion: 0.14
Nodes (11): Baru(), ManifestUdara(), metadata, Unggahan, CaraMasukField(), DataKendaraan(), V, P (+3 more)

### Community 63 - "Toast.tsx"
Cohesion: 0.18
Nodes (11): kirimKlaim(), KlaimHasil, s(), KlaimForm(), TargetForm(), Api, Ctx, T (+3 more)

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
Cohesion: 0.19
Nodes (13): Ctx, NavIndukProvider(), Me, StaffShell(), Tab, TabTopik(), Topik, grupPusat() (+5 more)

### Community 70 - "tanggalWaktu"
Cohesion: 0.11
Nodes (27): Cod(), HapusResiPage(), B, BeritaAcara(), dynamic, metadata, ManifestDetail(), Petugas() (+19 more)

### Community 71 - "akun/page.tsx"
Cohesion: 0.26
Nodes (10): ke(), ubahProfil(), Akun(), hpTampil(), inisial(), metadata, Profil, tgl() (+2 more)

### Community 72 - "web/package.json"
Cohesion: 0.07
Nodes (35): dependencies, bwip-js@^4.11.4, @kamil/core@*, next@^15.1.0, react@^19.0.0, react-dom@^19.0.0, @supabase/ssr@^0.6.1, @supabase/supabase-js@^2.119.0 (+27 more)

### Community 73 - "AbsenForm.tsx"
Cohesion: 0.25
Nodes (13): absenCatat(), absenPortal(), ajukanCuti(), cek(), HasilAbsen, HasilPortal, Absen(), dynamic (+5 more)

### Community 74 - "Audit spesifikasi vs implementasi (Kamil Logistik)"
Cohesion: 0.22
Nodes (8): 1. Dua jalur masuk dan dua arah, 2. Sembilan tahap dan pengecualian, 3. State machine dan sinkronisasi, 4. Fitur penunjang, 5. Peran, hak akses, audit, 6. Rencana perbaikan, Audit spesifikasi vs implementasi (Kamil Logistik), Pembaruan setelah perbaikan (migrasi 028 sampai 030)

### Community 75 - "DesignSystemGenerator"
Cohesion: 0.11
Nodes (4): DesignSystemGenerator, _filter_anti_patterns_for_mode(), _resolve_dial(), apply_decision_rules()

### Community 77 - "mitra/aksi.ts"
Cohesion: 0.48
Nodes (5): JENIS, kirimCalonMitra(), MitraHasil, s(), MitraForm()

### Community 78 - "status.ts"
Cohesion: 0.09
Nodes (29): ACTION_LABEL, CAN_CREATE_ORDER, CAN_PRINT_LABEL, NextAction, nextAction(), OWNER_ROLE, OWNER_VIEW, PERAN_BARU (+21 more)

### Community 79 - "cod/page.tsx"
Cohesion: 0.52
Nodes (5): catatCod(), go(), konfirmasiCod(), num(), tolakCod()

### Community 80 - "package.json"
Cohesion: 0.15
Nodes (13): devDependencies, pg@^8.23.1, name, private, scripts, build, dev, e2e (+5 more)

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
Nodes (58): Arus(), Cari(), Hit, Man, metadata, HargaPublik(), JemputAntrean(), PengaturanAbsen() (+50 more)

### Community 85 - "lib/repo.ts"
Cohesion: 0.09
Nodes (31): GET(), isValidResi(), ASAL_HARGA, AsalHarga, Baris, cariHarga(), cariHargaBalik(), CATATAN_BALIK (+23 more)

### Community 87 - "laporan.cjs"
Cohesion: 0.13
Nodes (10): { chromium, devices }, PAGES, AKUN, { chromium, devices }, fs, PUBLIK, TAUTAN, bwip (+2 more)

### Community 88 - "vitest"
Cohesion: 0.13
Nodes (16): dependencies, zod@^3.23.0, devDependencies, typescript@^5.6.0, vitest@^2.1.0, typescript, main, name (+8 more)

### Community 89 - "KlaimKartu.tsx"
Cohesion: 0.11
Nodes (22): ST, ubahCalonMitra(), catatJemput(), ST, ubahJemput(), ST, ubahKlaim(), usulKlaim() (+14 more)

### Community 90 - "pegawai/page.tsx"
Cohesion: 0.10
Nodes (30): absen(), ajukanCuti(), aturShift(), hapusDokumen(), kembali(), putusCuti(), putusCutiPegawai(), selesai() (+22 more)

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
Cohesion: 0.05
Nodes (43): metadata, metadata, Row, ST, hapusResi(), Baris, metadata, STATUS (+35 more)

### Community 98 - "owner.ts"
Cohesion: 0.39
Nodes (6): buildInsights(), idr(), Insight, OwnerDashboard, percentChange(), rupiahRingkas()

### Community 99 - "TabBar.tsx"
Cohesion: 0.36
Nodes (7): Sidebar(), Tab, DenganParam(), IsiTab(), Tab, TabBar(), isActive()

### Community 100 - "inspection.ts"
Cohesion: 0.29
Nodes (6): Inspection, InspectionStage, isProblem(), KEMASAN_LABEL, KONDISI_LABEL, STAGE_LABEL

### Community 101 - "resi/[id]/cetak/page.tsx"
Cohesion: 0.08
Nodes (29): gantiQr(), dynamic, metadata, QrAbsen(), CetakManifest(), dynamic, M, metadata (+21 more)

### Community 102 - "keuangan/page.tsx"
Cohesion: 0.47
Nodes (5): Fin, Keuangan(), metadata, MoneyArea(), MoneyHBars()

### Community 103 - "arus.ts"
Cohesion: 0.26
Nodes (13): Aksi, aksiBerikut(), ArahArus, arahArus(), BarisArus, FASE_KELUAR, FASE_MASUK, FaseArus (+5 more)

### Community 106 - "laporan.cjs"
Cohesion: 0.38
Nodes (6): { chromium }, data, esc(), fs, img(), sections

### Community 107 - "KendalaPanel.tsx"
Cohesion: 0.27
Nodes (9): back(), done(), laporKendala(), selesaikanKendala(), kecilkan(), KendalaLaporForm(), tambah(), Issue (+1 more)

### Community 108 - "jemput/aksi.ts"
Cohesion: 0.50
Nodes (5): JemputHasil, kirimJemput(), s(), JemputForm(), LAYANAN_JEMPUT

### Community 110 - "BiayaManifest.tsx"
Cohesion: 0.39
Nodes (6): hapusBiaya(), selesai(), tambahBiaya(), tujuan(), Biaya, JENIS_BIAYA

### Community 111 - "Peta arsitektur"
Cohesion: 0.18
Nodes (8): publicRpcCached(), Alur data, Gambaran besar, Peta arsitektur, Peta folder, Tabel penting, Tampilan, Variabel lingkungan

### Community 112 - "app/baru/page.tsx"
Cohesion: 0.17
Nodes (12): back(), batalkanResi(), FIELD, ubahResi(), D, NAMA, Rev, Area (+4 more)

### Community 113 - "ResiForm.tsx"
Cohesion: 0.60
Nodes (3): Lacak(), metadata, ResiForm()

### Community 114 - "Keputusan bisnis dan utang teknis"
Cohesion: 0.40
Nodes (4): Gagasan yang disetujui untuk dipertimbangkan (belum dikerjakan), Keputusan bisnis dan utang teknis, Keputusan yang berlaku, Utang teknis dan hal yang belum selesai

### Community 115 - "HubDashboard.tsx"
Cohesion: 0.28
Nodes (7): Agenda, HubDashboard(), HubData, jam(), PERAN, STMAN, wkt()

### Community 117 - "react"
Cohesion: 0.06
Nodes (42): HasilKaryawan, koreksiAbsen(), OFFSET, resetPin(), segarkan(), simpanCabang(), simpanKaryawan(), ubahAktif() (+34 more)

### Community 119 - "kehadiran/route.ts"
Cohesion: 0.83
Nodes (3): GET(), ok(), sel()

### Community 120 - "_resolve_color_mode"
Cohesion: 0.33
Nodes (3): _query_wants_dark(), _resolve_color_mode(), _style_is_dark_primary()

### Community 121 - "arus/page.tsx"
Cohesion: 0.09
Nodes (13): IKON_FASE, metadata, MODA, MODA_KEY, Param, PERAN_ARUS, Row, TUGAS (+5 more)

### Community 128 - "harga-publik/actions.ts"
Cohesion: 0.30
Nodes (8): back(), segarkan(), simpanCatatan(), simpanHarga(), tambahHarga(), ASAL, Baris, metadata

### Community 133 - "pusat/page.tsx"
Cohesion: 0.20
Nodes (9): AppLayout(), dynamic, metadata, Hari, metadata, RingkasanHari, PERAN_PUSAT, PusatItem (+1 more)

### Community 136 - "auth.ts"
Cohesion: 0.05
Nodes (49): CalonMitra(), metadata, Catatan(), metadata, NAMA, Row, Cabang, dynamic (+41 more)

## Knowledge Gaps
- **10 isolated node(s):** `PGTZ`, `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL`, `SUPABASE_PUBLISHABLE_KEY` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 999 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `harga-publik/actions.ts`, `FollowupCard.tsx`, `mv.ts`, `mv/actions.ts`, `pusat/page.tsx`, `(publik)/[slug]/page.tsx`, `rupiah`, `auth.ts`, `PeranDashboard.tsx`, `karir/page.tsx`, `konten/actions.ts`, `HitungVolume.tsx`, `lib/seo.ts`, `manifest/[id]/page.tsx`, `[resi]/page.tsx`, `kehadiran/page.tsx`, `admin-actions.ts`, `masuk/page.tsx`, `publicView.ts`, `ongkir/page.tsx`, `input-absen/actions.ts`, `OwnerDashboard.tsx`, `index.ts`, `publicRpc.ts`, `StaffHome.tsx`, `getRoutePairs`, `laporan/page.tsx`, `rekrutmen/page.tsx`, `brand.ts`, `(publik)/page.tsx`, `resi/[id]/page.tsx`, `Icon.tsx`, `panduan-lanjutan.tsx`, `StaffShell.tsx`, `tanggalWaktu`, `akun/page.tsx`, `web/package.json`, `AbsenForm.tsx`, `cod/page.tsx`, `Icon`, `KlaimKartu.tsx`, `pegawai/page.tsx`, `PanduanAwal.tsx`, `server.ts`, `TabBar.tsx`, `resi/[id]/cetak/page.tsx`, `keuangan/page.tsx`, `KendalaPanel.tsx`, `BiayaManifest.tsx`, `app/baru/page.tsx`, `ResiForm.tsx`, `HubDashboard.tsx`, `owner/page.tsx`, `react`, `arus/page.tsx`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `requireRole()` (e.g. with `Dokumen proyek (baca sebelum mengubah)` and `Matriks peran × halaman`) actually correct?**
  _`requireRole()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PGTZ`, `../../tsconfig.base.json`, `NODE_PATH` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `mv.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05590386624869383 - nodes in this community are weakly interconnected._
- **Why does `staffRpc()` connect `admin-actions.ts` to `harga-publik/actions.ts`, `FollowupCard.tsx`, `mv.ts`, `mv/actions.ts`, `pusat/page.tsx`, `rupiah`, `auth.ts`, `PeranDashboard.tsx`, `konten/actions.ts`, `manifest/[id]/page.tsx`, `kehadiran/page.tsx`, `input-absen/actions.ts`, `index.ts`, `laporan/page.tsx`, `rekrutmen/page.tsx`, `resi/[id]/page.tsx`, `Icon.tsx`, `tanggalWaktu`, `akun/page.tsx`, `cod/page.tsx`, `Icon`, `KlaimKartu.tsx`, `pegawai/page.tsx`, `server.ts`, `resi/[id]/cetak/page.tsx`, `keuangan/page.tsx`, `KendalaPanel.tsx`, `BiayaManifest.tsx`, `app/baru/page.tsx`, `react`, `kehadiran/route.ts`, `arus/page.tsx`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `pusat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09057971014492754 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `FollowupCard.tsx`, `mv.ts`, `pusat/page.tsx`, `rupiah`, `auth.ts`, `lib/seo.ts`, `karir/page.tsx`, `konten/actions.ts`, `HitungVolume.tsx`, `manifest/[id]/page.tsx`, `[resi]/page.tsx`, `masuk/page.tsx`, `publicView.ts`, `ongkir/page.tsx`, `chat.ts`, `OwnerDashboard.tsx`, `index.ts`, `publicRpc.ts`, `StaffHome.tsx`, `getRoutePairs`, `rekrutmen/page.tsx`, `(publik)/page.tsx`, `next`, `resi/[id]/page.tsx`, `Icon.tsx`, `Toast.tsx`, `StaffShell.tsx`, `tanggalWaktu`, `web/package.json`, `AbsenForm.tsx`, `mitra/aksi.ts`, `KlaimKartu.tsx`, `PanduanAwal.tsx`, `server.ts`, `TabBar.tsx`, `resi/[id]/cetak/page.tsx`, `KendalaPanel.tsx`, `jemput/aksi.ts`, `app/baru/page.tsx`, `ResiForm.tsx`, `HubDashboard.tsx`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._