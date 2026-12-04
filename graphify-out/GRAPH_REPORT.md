# Graph Report - Kamillogistik  (2026-12-04)

## Corpus Check
- 1628 files · ~540,858 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 41 file(s) not represented in the graph (top: .csv 35, (none) 3, .example 1)

## Summary
- 2531 nodes · 6517 edges · 121 communities (109 shown, 12 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6221eb7d`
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
- auth.ts
- abs
- Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik
- vercel.json
- (publik)/layout.tsx
- (publik)/page.tsx
- SubmitButton.tsx
- resi/[id]/page.tsx
- skenario.cjs
- Icon
- react
- design_system.py
- preview.py
- Analisis kekurangan aplikasi (November 2026)
- panduan-lanjutan.tsx
- StaffShell.tsx
- tanggalWaktu
- fake-supabase.mjs
- web/package.json
- AbsenForm.tsx
- laba-rugi/page.tsx
- DesignSystemGenerator
- klaim/aksi.ts
- package.json
- staffText.ts
- cod/page.tsx
- Audit spesifikasi vs implementasi (Kamil Logistik)
- pentest.cjs
- UI/UX Pro Max - Design Intelligence
- format_ascii_box
- Icon
- lib/repo.ts
- margin/page.tsx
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
- resi/[id]/cetak/page.tsx
- PemindaiPublik.tsx
- status.ts
- sw.js
- vitest
- laporan.cjs
- KendalaPanel.tsx
- hapus-resi/page.tsx
- koreksi/page.tsx
- TabTopik.tsx
- app/baru/page.tsx
- Keputusan bisnis dan utang teknis
- HubDashboard.tsx
- src/app/layout.tsx
- kehadiran/route.ts
- _resolve_color_mode
- arus/page.tsx
- _flatten_tokens
- next

## God Nodes (most connected - your core abstractions)
1. `staffRpc()` - 212 edges
2. `next` - 181 edges
3. `Icon()` - 132 edges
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
- `Alur data` --references--> `publicRpc()`  [INFERRED]
  docs/PETA-ARSITEKTUR.md → apps/web/src/lib/publicRpc.ts
- `Matriks peran × halaman` --references--> `requireRole()`  [INFERRED]
  docs/MATRIKS-PERAN.md → apps/web/src/lib/auth.ts
- `Alur data` --references--> `requireRole()`  [INFERRED]
  docs/PETA-ARSITEKTUR.md → apps/web/src/lib/auth.ts

## Import Cycles
- None detected.

## Communities (121 total, 12 thin omitted)

### Community 0 - "CLAUDE.md"
Cohesion: 0.33
Nodes (5): Agen desain UI/UX, Dokumen proyek (baca sebelum mengubah), graphify, Skill UI/UX Pro Max, Tema Malam Kamil (arahan pemilik, 23 Nov 2026)

### Community 1 - "FollowupCard.tsx"
Cohesion: 0.23
Nodes (14): tandaiDihubungi(), FollowupCard(), FOLLOWUP_LABEL, FollowupItem, FollowupKind, followupLink(), followupMessage(), rp() (+6 more)

### Community 2 - "alokasi/page.tsx"
Cohesion: 0.05
Nodes (100): angka(), balik(), buatLinkVendor(), cabutLinkVendor(), daftarSJ(), desimal(), flag(), go() (+92 more)

### Community 3 - "pusat.ts"
Cohesion: 0.09
Nodes (26): Aksi, AKUN, ARUS, CARI, CODM, DIHUBUNGI, G(), grupPusat() (+18 more)

### Community 4 - "laporan/page.tsx"
Cohesion: 0.10
Nodes (30): akhirBulan(), awalBulan(), bulanIni(), EKSPOR, geser(), iso(), Laporan, LaporanPemilik() (+22 more)

### Community 5 - "(publik)/[slug]/page.tsx"
Cohesion: 0.11
Nodes (40): dynamicParams, find(), generateMetadata(), generateStaticParams(), revalidate, RoutePage(), WilayahPage(), faqLd() (+32 more)

### Community 6 - "flow.cjs"
Cohesion: 0.17
Nodes (11): act(), { chromium }, ctxFor(), invoiceKasir(), login(), noOverflow(), ok(), pilihTujuan() (+3 more)

### Community 7 - "korporat/[id]/page.tsx"
Cohesion: 0.12
Nodes (22): angka(), daftarKorporat(), hapusTarifKhusus(), portalAksi(), simpanArgs(), simpanTarifKhusus(), ubahBasisTagih(), ubahKorporat() (+14 more)

### Community 8 - "PeranDashboard.tsx"
Cohesion: 0.18
Nodes (27): Beranda(), KendalaBadge(), Spark(), Angka(), DepoDash(), DepoData, GudangDash(), GudangData (+19 more)

### Community 9 - "lib/seo.ts"
Cohesion: 0.10
Nodes (42): Jadwal(), Jemput(), metadata, metadata, Privasi(), Klaim(), metadata, Kontak() (+34 more)

### Community 10 - "karir/page.tsx"
Cohesion: 0.18
Nodes (13): Karir(), metadata, LANGKAH, MANFAAT, metadata, Buka, LamarCtx, LamarProvider() (+5 more)

### Community 11 - "konten/actions.ts"
Cohesion: 0.14
Nodes (25): geserKonten(), hapusKonten(), Hasil, muatBawaan(), segar(), simpanKonten(), KontenBaris(), Item (+17 more)

### Community 12 - "timbang/page.tsx"
Cohesion: 0.13
Nodes (13): cariKode(), metadata, Pindai(), cariBarangTimbang(), num(), timbangBarang(), dynamic, Info (+5 more)

### Community 13 - "ringkasan/page.tsx"
Cohesion: 0.15
Nodes (17): dynamic, Lane, LANE_LABEL, metadata, Node, Peta(), Day, Delta() (+9 more)

### Community 14 - "manifest/[id]/page.tsx"
Cohesion: 0.13
Nodes (32): back(), berangkatManifest(), bongkarSemuaLengkap(), buatManifest(), bukaSegel(), hapusManifest(), hasil(), isiModa() (+24 more)

### Community 15 - "karyawan/actions.ts"
Cohesion: 0.25
Nodes (13): HasilKaryawan, koreksiAbsen(), OFFSET, resetPin(), segarkan(), simpanCabang(), simpanKaryawan(), ubahAktif() (+5 more)

### Community 16 - "[resi]/page.tsx"
Cohesion: 0.10
Nodes (19): dynamic, GET(), alt, contentType, dynamic, Og(), size, dynamic (+11 more)

### Community 17 - "kehadiran/page.tsx"
Cohesion: 0.24
Nodes (11): Cab, dynamic, fmtMenit(), Hari, Kehadiran(), metadata, ok(), Peg (+3 more)

### Community 18 - "tariff.ts"
Cohesion: 0.15
Nodes (14): DEMO_ROUTES, applyRounding(), assertPositiveFinite(), calculateTariff(), DEFAULT_VOLUMETRIC_DIVISOR, Dimensions, PieceInput, RoundingMode (+6 more)

### Community 19 - "staffRpc"
Cohesion: 0.11
Nodes (31): GET(), aturHubTransit(), aturTempo(), batalkanBayar(), buatPetugas(), catatBayar(), flag(), go() (+23 more)

### Community 20 - "steps"
Cohesion: 0.11
Nodes (17): SITE_URL, jobs, uji, name, on, pull_request, push, branches (+9 more)

### Community 21 - "masuk/page.tsx"
Cohesion: 0.12
Nodes (18): dynamic, Masuk, metadata, PESAN, NotFound(), LoginHelp(), Opsi, OPSI (+10 more)

### Community 22 - "publicView.ts"
Cohesion: 0.16
Nodes (14): Proses(), ICON, ResiStepper(), SHORT, SHORT_MODA, maskName(), MODA_KATA, PUBLIC_STEPS (+6 more)

### Community 23 - "seed.ts"
Cohesion: 0.11
Nodes (19): Place, Repo, RouteService, ShipmentRecord, TrackEvent, buildEvents(), DEMO_SHIPMENTS, ev() (+11 more)

### Community 24 - "ongkir/page.tsx"
Cohesion: 0.09
Nodes (17): POST(), metadata, Ongkir(), Calculator(), hitung(), emptyItem(), Item, num() (+9 more)

### Community 25 - "input-absen/page.tsx"
Cohesion: 0.24
Nodes (7): inputAbsen(), waktuOk(), Cab, dynamic, Hari, metadata, SUMBER

### Community 26 - "chat.ts"
Cohesion: 0.08
Nodes (42): POST(), KodeResi(), BULAN, CaraMasuk, explainResi(), formatResi(), isManifestCode(), isValidResi() (+34 more)

### Community 27 - "Panduan untuk Pak Kamil (cukup lewat HP)"
Cohesion: 0.12
Nodes (15): Animasi proses, Aplikasi petugas (alamat: `/masuk`), Bagaimana sistem ini dijalankan, Cara minta perubahan (selalu lewat chat dengan Claude), Dashboard Pemilik (hanya memantau), Hal yang perlu diketahui, Invoice dan pembayaran, Lowongan kerja, konten website, dan akun baru (+7 more)

### Community 28 - "OwnerDashboard.tsx"
Cohesion: 0.11
Nodes (27): Fin, Keuangan(), metadata, Pratinjau(), sample(), AreaChart(), BarChart(), BULAN (+19 more)

### Community 29 - "Login dengan Gmail (Google)"
Cohesion: 0.25
Nodes (7): 1. Buat kunci di Google Cloud, 2. Aktifkan di Supabase, 3. Alamat kembali, 4. Matikan pendaftaran bebas (penting), 5. Nyalakan tombol, Cara pakai, Login dengan Gmail (Google)

### Community 30 - "rekrutmen/page.tsx"
Cohesion: 0.05
Nodes (36): GET(), KOLOM, sel(), tgl(), tglOk(), hapusLamaran(), ubahLamaran(), metadata (+28 more)

### Community 31 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, incremental, isolatedModules, jsx, lib, paths, plugins (+4 more)

### Community 32 - "Kamil Logistik Express"
Cohesion: 0.17
Nodes (11): Berikutnya, Catatan data (perlu konfirmasi Fase 0), Fitur inti, Fitur tambahan (migrasi 014-018), Identitas visual (dari materi promosi), Kamil Logistik Express, Keamanan dan uji penetrasi, Pricelist dan data (+3 more)

### Community 33 - "publicRpc.ts"
Cohesion: 0.09
Nodes (21): kirimNilai(), NilaiHasil, kirimVendor(), dynamic, Info, metadata, MODA, Vendor() (+13 more)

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

### Community 43 - "test/run.sh"
Cohesion: 0.67
Nodes (3): PGTZ, psql_run(), run.sh script

### Community 47 - "Memuat"
Cohesion: 0.31
Nodes (5): Loading(), Loading(), Loading(), Loading(), Memuat()

### Community 48 - "getRoutePairs"
Cohesion: 0.07
Nodes (34): GET(), revalidate, revalidate, Hub(), metadata, revalidate, metadata, revalidate (+26 more)

### Community 49 - "validate_data.py"
Cohesion: 0.09
Nodes (38): _catalog_date(), _check_app_interface_contract(), _check_catalog_contract(), _check_catalog_summary(), _check_chart_contract(), _check_color_contract(), _check_core_data_contract(), _check_file() (+30 more)

### Community 52 - "Peta 25 fitur untuk tiap akun"
Cohesion: 0.13
Nodes (14): 1. Pemilik (hanya memantau), 2. Kepala gudang (Manajer), 3. Kasir (mitra), 4. Kurir, 5. Staf gudang, 6. Sopir kontainer, 7. HRD, 8. Admin konten (+6 more)

### Community 53 - "auth.ts"
Cohesion: 0.10
Nodes (18): Konten(), metadata, AppLayout(), dynamic, metadata, metadata, Row, TABS (+10 more)

### Community 54 - "abs"
Cohesion: 0.16
Nodes (12): GET(), BeratVolumetrik(), FAQ, metadata, GET(), revalidate, SEGMEN, f() (+4 more)

### Community 55 - "Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik"
Cohesion: 0.10
Nodes (20): 0. Ringkasan untuk rapat (1 halaman), 10. Keputusan yang dibutuhkan dari tim, 11. Yang belum saya verifikasi dari kode, 1. Peran dan jobdesk MV, 2.1 Atribut wajib tiap pengiriman, 2.2 Masalah yang ditemukan di kode saat ini, 2.3 Matriks akses modul MV, 2.4 Penjualan per cabang: terkelompok dan filter pintar (+12 more)

### Community 57 - "(publik)/layout.tsx"
Cohesion: 0.14
Nodes (14): PublikLayout(), TABS, Aksi, AWAL, ChatBot(), Pesan, GoogleTag(), Window (+6 more)

### Community 58 - "(publik)/page.tsx"
Cohesion: 0.11
Nodes (30): Home(), JANGKAUAN, KIRIM, LANGKAH, LAYANAN, metadata, revalidate, USP (+22 more)

### Community 59 - "SubmitButton.tsx"
Cohesion: 0.14
Nodes (12): C, dynamic, metadata, ZONA, metadata, hapusBiaya(), selesai(), tambahBiaya() (+4 more)

### Community 60 - "resi/[id]/page.tsx"
Cohesion: 0.06
Nodes (37): back(), buatResi(), catatTerima(), keluar(), lanjut(), modaTersedia(), num(), periksa() (+29 more)

### Community 61 - "skenario.cjs"
Cohesion: 0.23
Nodes (11): act(), { chromium }, direction(), fs, login(), ok(), periksaDulu(), pick() (+3 more)

### Community 62 - "Icon"
Cohesion: 0.11
Nodes (33): Baru(), CalonMitra(), Catatan(), HargaPublik(), JemputAntrean(), KaryawanHalaman(), Kendala(), BelumDitagih() (+25 more)

### Community 63 - "react"
Cohesion: 0.11
Nodes (19): JemputHasil, kirimJemput(), s(), JENIS, kirimCalonMitra(), MitraHasil, s(), JemputForm() (+11 more)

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
Cohesion: 0.15
Nodes (13): AutoLabel(), Gerak(), Ctx, NavIndukProvider(), useNavInduk(), StaffHeader(), Me, StaffShell() (+5 more)

### Community 70 - "tanggalWaktu"
Cohesion: 0.12
Nodes (23): Cod(), HapusResiPage(), PilihSemua(), PengaturanAbsen(), Koreksi(), BaruManifest(), ManifestDetail(), MarginManifest() (+15 more)

### Community 71 - "fake-supabase.mjs"
Cohesion: 0.18
Nodes (6): b64(), here, jwt(), pool, session(), userJson()

### Community 72 - "web/package.json"
Cohesion: 0.05
Nodes (39): dependencies, bwip-js@^4.11.4, @kamil/core@*, next@^15.1.0, react@^19.0.0, react-dom@^19.0.0, @supabase/ssr@^0.6.1, @supabase/supabase-js@^2.119.0 (+31 more)

### Community 73 - "AbsenForm.tsx"
Cohesion: 0.25
Nodes (13): absenCatat(), absenPortal(), ajukanCuti(), cek(), HasilAbsen, HasilPortal, Absen(), dynamic (+5 more)

### Community 74 - "laba-rugi/page.tsx"
Cohesion: 0.32
Nodes (7): Grup, LabaRugi(), Lap, metadata, MODA, tglOk(), wita()

### Community 75 - "DesignSystemGenerator"
Cohesion: 0.11
Nodes (4): DesignSystemGenerator, _filter_anti_patterns_for_mode(), _resolve_dial(), apply_decision_rules()

### Community 76 - "klaim/aksi.ts"
Cohesion: 0.50
Nodes (5): kirimKlaim(), KlaimHasil, s(), KlaimForm(), JENIS_KLAIM

### Community 77 - "package.json"
Cohesion: 0.15
Nodes (13): devDependencies, pg@^8.23.1, name, private, scripts, build, dev, e2e (+5 more)

### Community 78 - "staffText.ts"
Cohesion: 0.11
Nodes (22): buildInsights(), idr(), Insight, OwnerDashboard, percentChange(), rupiahRingkas(), ACTION_LABEL, CAN_CREATE_ORDER (+14 more)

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
Cohesion: 0.09
Nodes (42): Arus(), Cari(), Hit, Man, metadata, iso(), Komisi(), metadata (+34 more)

### Community 85 - "lib/repo.ts"
Cohesion: 0.10
Nodes (28): GET(), ASAL_HARGA, AsalHarga, Baris, cariHarga(), cariHargaBalik(), CATATAN_BALIK, CATATAN_KELOMPOK (+20 more)

### Community 86 - "margin/page.tsx"
Cohesion: 0.47
Nodes (5): Lap, Margin(), metadata, tglOk(), wita()

### Community 87 - "laporan.cjs"
Cohesion: 0.13
Nodes (10): { chromium, devices }, PAGES, AKUN, { chromium, devices }, fs, PUBLIK, TAUTAN, bwip (+2 more)

### Community 88 - "vitest"
Cohesion: 0.13
Nodes (16): dependencies, zod@^3.23.0, devDependencies, typescript@^5.6.0, vitest@^2.1.0, typescript, main, name (+8 more)

### Community 89 - "KlaimKartu.tsx"
Cohesion: 0.14
Nodes (19): ubahCalonMitra(), ubahJemput(), ST, ubahKlaim(), usulKlaim(), CalonMitra, CalonMitraKartu(), JENIS (+11 more)

### Community 90 - "pegawai/page.tsx"
Cohesion: 0.08
Nodes (38): Akun(), hpTampil(), inisial(), metadata, Profil, tgl(), tglJam(), absen() (+30 more)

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
Nodes (14): gantiQr(), dynamic, metadata, metadata, ST, D, dynamic, fmt() (+6 more)

### Community 98 - "harga-publik/page.tsx"
Cohesion: 0.30
Nodes (8): back(), segarkan(), simpanCatatan(), simpanHarga(), tambahHarga(), ASAL, Baris, metadata

### Community 99 - "TabBar.tsx"
Cohesion: 0.36
Nodes (7): Sidebar(), Tab, DenganParam(), IsiTab(), Tab, TabBar(), isActive()

### Community 100 - "inspection.ts"
Cohesion: 0.20
Nodes (10): kecilkan(), KONDISI, KondisiForm(), tambah(), Inspection, InspectionStage, isProblem(), KEMASAN_LABEL (+2 more)

### Community 101 - "resi/[id]/cetak/page.tsx"
Cohesion: 0.09
Nodes (26): QrAbsen(), B, BeritaAcara(), dynamic, metadata, CetakManifest(), dynamic, M (+18 more)

### Community 102 - "PemindaiPublik.tsx"
Cohesion: 0.36
Nodes (5): Lacak(), metadata, Pemindai, PemindaiPublik(), ResiForm()

### Community 103 - "status.ts"
Cohesion: 0.11
Nodes (26): Aksi, aksiBerikut(), ArahArus, arahArus(), BarisArus, FASE_KELUAR, FASE_MASUK, FaseArus (+18 more)

### Community 105 - "vitest"
Cohesion: 0.05
Nodes (6): deps, repo, base, CASES, routesJson, vitest

### Community 106 - "laporan.cjs"
Cohesion: 0.38
Nodes (6): { chromium }, data, esc(), fs, img(), sections

### Community 107 - "KendalaPanel.tsx"
Cohesion: 0.25
Nodes (10): back(), done(), laporKendala(), selesaikanKendala(), kecilkan(), KendalaLaporForm(), tambah(), Issue (+2 more)

### Community 108 - "hapus-resi/page.tsx"
Cohesion: 0.33
Nodes (4): hapusResi(), Baris, metadata, STATUS

### Community 109 - "koreksi/page.tsx"
Cohesion: 0.38
Nodes (5): ke(), koreksiStatus(), dynamic, metadata, STATUS

### Community 112 - "app/baru/page.tsx"
Cohesion: 0.15
Nodes (13): back(), batalkanResi(), FIELD, ubahResi(), V, D, NAMA, Rev (+5 more)

### Community 114 - "Keputusan bisnis dan utang teknis"
Cohesion: 0.33
Nodes (5): Gagasan yang disetujui untuk dipertimbangkan (belum dikerjakan), Keputusan bisnis dan utang teknis, Keputusan yang berlaku, Selesai (Des 2026), Utang teknis dan hal yang belum selesai

### Community 115 - "HubDashboard.tsx"
Cohesion: 0.22
Nodes (7): Agenda, HubDashboard(), HubData, jam(), PERAN, STMAN, wkt()

### Community 117 - "src/app/layout.tsx"
Cohesion: 0.14
Nodes (18): metadata, RootLayout(), viewport, CariPilih(), ambil(), buka(), pasang(), pasangChip() (+10 more)

### Community 119 - "kehadiran/route.ts"
Cohesion: 0.83
Nodes (3): GET(), ok(), sel()

### Community 120 - "_resolve_color_mode"
Cohesion: 0.33
Nodes (3): _query_wants_dark(), _resolve_color_mode(), _style_is_dark_primary()

### Community 121 - "arus/page.tsx"
Cohesion: 0.13
Nodes (8): IKON_FASE, metadata, MODA, MODA_KEY, Param, PERAN_ARUS, Row, TUGAS

### Community 136 - "next"
Cohesion: 0.06
Nodes (32): metadata, metadata, NAMA, Row, catatJemput(), ST, metadata, Cabang (+24 more)

## Knowledge Gaps
- **10 isolated node(s):** `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1000 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `FollowupCard.tsx`, `alokasi/page.tsx`, `laporan/page.tsx`, `(publik)/[slug]/page.tsx`, `korporat/[id]/page.tsx`, `PeranDashboard.tsx`, `lib/seo.ts`, `karir/page.tsx`, `konten/actions.ts`, `timbang/page.tsx`, `ringkasan/page.tsx`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `[resi]/page.tsx`, `kehadiran/page.tsx`, `staffRpc`, `masuk/page.tsx`, `publicView.ts`, `ongkir/page.tsx`, `input-absen/page.tsx`, `OwnerDashboard.tsx`, `rekrutmen/page.tsx`, `publicRpc.ts`, `StaffHome.tsx`, `getRoutePairs`, `auth.ts`, `abs`, `(publik)/layout.tsx`, `(publik)/page.tsx`, `SubmitButton.tsx`, `resi/[id]/page.tsx`, `panduan-lanjutan.tsx`, `StaffShell.tsx`, `web/package.json`, `AbsenForm.tsx`, `laba-rugi/page.tsx`, `cod/page.tsx`, `Icon`, `margin/page.tsx`, `KlaimKartu.tsx`, `pegawai/page.tsx`, `PanduanAwal.tsx`, `server.ts`, `harga-publik/page.tsx`, `TabBar.tsx`, `resi/[id]/cetak/page.tsx`, `PemindaiPublik.tsx`, `KendalaPanel.tsx`, `hapus-resi/page.tsx`, `koreksi/page.tsx`, `TabTopik.tsx`, `app/baru/page.tsx`, `HubDashboard.tsx`, `src/app/layout.tsx`, `arus/page.tsx`?**
  _High betweenness centrality (0.153) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `requireRole()` (e.g. with `Dokumen proyek (baca sebelum mengubah)` and `Matriks peran × halaman`) actually correct?**
  _`requireRole()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `alokasi/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.051274362818590706 - nodes in this community are weakly interconnected._
- **Why does `staffRpc()` connect `staffRpc` to `FollowupCard.tsx`, `alokasi/page.tsx`, `laporan/page.tsx`, `korporat/[id]/page.tsx`, `next`, `PeranDashboard.tsx`, `konten/actions.ts`, `timbang/page.tsx`, `ringkasan/page.tsx`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `kehadiran/page.tsx`, `input-absen/page.tsx`, `OwnerDashboard.tsx`, `rekrutmen/page.tsx`, `auth.ts`, `SubmitButton.tsx`, `resi/[id]/page.tsx`, `Icon`, `tanggalWaktu`, `laba-rugi/page.tsx`, `cod/page.tsx`, `Icon`, `margin/page.tsx`, `KlaimKartu.tsx`, `pegawai/page.tsx`, `server.ts`, `harga-publik/page.tsx`, `resi/[id]/cetak/page.tsx`, `KendalaPanel.tsx`, `hapus-resi/page.tsx`, `koreksi/page.tsx`, `app/baru/page.tsx`, `kehadiran/route.ts`, `arus/page.tsx`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `pusat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08831908831908832 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `FollowupCard.tsx`, `alokasi/page.tsx`, `laporan/page.tsx`, `next`, `lib/seo.ts`, `karir/page.tsx`, `konten/actions.ts`, `PeranDashboard.tsx`, `timbang/page.tsx`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `[resi]/page.tsx`, `masuk/page.tsx`, `publicView.ts`, `ongkir/page.tsx`, `OwnerDashboard.tsx`, `rekrutmen/page.tsx`, `publicRpc.ts`, `StaffHome.tsx`, `getRoutePairs`, `auth.ts`, `abs`, `(publik)/layout.tsx`, `(publik)/page.tsx`, `SubmitButton.tsx`, `resi/[id]/page.tsx`, `Icon`, `StaffShell.tsx`, `tanggalWaktu`, `web/package.json`, `AbsenForm.tsx`, `klaim/aksi.ts`, `KlaimKartu.tsx`, `PanduanAwal.tsx`, `server.ts`, `TabBar.tsx`, `inspection.ts`, `resi/[id]/cetak/page.tsx`, `PemindaiPublik.tsx`, `KendalaPanel.tsx`, `app/baru/page.tsx`, `HubDashboard.tsx`, `src/app/layout.tsx`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._