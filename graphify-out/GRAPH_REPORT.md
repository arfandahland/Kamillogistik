# Graph Report - Kamillogistik  (2026-12-02)

## Corpus Check
- 1624 files · ~539,656 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 41 file(s) not represented in the graph (top: .csv 35, (none) 3, .example 1)

## Summary
- 2524 nodes · 6495 edges · 128 communities (115 shown, 13 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b6c73c52`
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
- resi/[id]/page.tsx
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
- input-absen/page.tsx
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
- layanan/[slug]/page.tsx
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
- app/actions.ts
- skenario.cjs
- Icon.tsx
- Toast.tsx
- design_system.py
- preview.py
- Analisis kekurangan aplikasi (November 2026)
- panduan.tsx
- StaffShell.tsx
- Icon
- LamarForm.tsx
- web/package.json
- AbsenForm.tsx
- resi/[id]/cetak/page.tsx
- DesignSystemGenerator
- llms-full.txt/route.ts
- calon-mitra/page.tsx
- status.ts
- cod/page.tsx
- package.json
- pentest.cjs
- UI/UX Pro Max - Design Intelligence
- format_ascii_box
- arus/page.tsx
- lib/repo.ts
- ringkasan/page.tsx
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
- hapus-resi/page.tsx
- surat-jalan/page.tsx
- unduh/route.ts
- arus.ts
- sw.js
- vitest
- laporan.cjs
- KendalaPanel.tsx
- jemput/aksi.ts
- klaim/aksi.ts
- BiayaManifest.tsx
- Peta arsitektur
- app/baru/page.tsx
- InvoiceForm.tsx
- Keputusan bisnis dan utang teknis
- HubDashboard.tsx
- ModaField.tsx
- react
- TeruskanPanel.tsx
- kehadiran/route.ts
- _resolve_color_mode
- koreksi/page.tsx
- harga-publik/actions.ts
- _flatten_tokens
- pusat/page.tsx
- korporat/[id]/page.tsx
- BackLink.tsx

## God Nodes (most connected - your core abstractions)
1. `staffRpc()` - 211 edges
2. `next` - 180 edges
3. `Icon()` - 132 edges
4. `requireRole()` - 101 edges
5. `react` - 86 edges
6. `BackLink()` - 74 edges
7. `tanggalWaktu()` - 61 edges
8. `SubmitButton()` - 51 edges
9. `waLink()` - 49 edges
10. `rupiah()` - 48 edges

## Surprising Connections (you probably didn't know these)
- `Dokumen proyek (baca sebelum mengubah)` --references--> `requireRole()`  [INFERRED]
  CLAUDE.md → apps/web/src/lib/auth.ts
- `Matriks peran × halaman` --references--> `requireRole()`  [INFERRED]
  docs/MATRIKS-PERAN.md → apps/web/src/lib/auth.ts
- `Alur data` --references--> `requireRole()`  [INFERRED]
  docs/PETA-ARSITEKTUR.md → apps/web/src/lib/auth.ts
- `Alur data` --references--> `publicRpc()`  [INFERRED]
  docs/PETA-ARSITEKTUR.md → apps/web/src/lib/publicRpc.ts
- `Alur data` --references--> `publicRpcCached()`  [INFERRED]
  docs/PETA-ARSITEKTUR.md → apps/web/src/lib/publicRpc.ts

## Import Cycles
- None detected.

## Communities (128 total, 13 thin omitted)

### Community 0 - "CLAUDE.md"
Cohesion: 0.33
Nodes (5): Agen desain UI/UX, Dokumen proyek (baca sebelum mengubah), graphify, Skill UI/UX Pro Max, Tema Malam Kamil (arahan pemilik, 23 Nov 2026)

### Community 1 - "FollowupCard.tsx"
Cohesion: 0.22
Nodes (14): tandaiDihubungi(), FollowupCard(), FOLLOWUP_LABEL, FollowupItem, FollowupKind, followupLink(), followupMessage(), rp() (+6 more)

### Community 2 - "mv.ts"
Cohesion: 0.07
Nodes (55): BelumDitagih(), metadata, Row, Alokasi(), Item, KIRIMAN_JENIS, metadata, BerandaMV() (+47 more)

### Community 3 - "pusat.ts"
Cohesion: 0.09
Nodes (22): Aksi, AKUN, ARUS, CARI, CODM, DIHUBUNGI, G(), grupPusatAsli() (+14 more)

### Community 4 - "mv/actions.ts"
Cohesion: 0.12
Nodes (45): angka(), balik(), buatLinkVendor(), cabutLinkVendor(), daftarSJ(), desimal(), flag(), go() (+37 more)

### Community 5 - "(publik)/[slug]/page.tsx"
Cohesion: 0.11
Nodes (40): dynamicParams, find(), generateMetadata(), generateStaticParams(), revalidate, RoutePage(), harga(), serviceLd() (+32 more)

### Community 6 - "flow.cjs"
Cohesion: 0.17
Nodes (11): act(), { chromium }, ctxFor(), invoiceKasir(), login(), noOverflow(), ok(), pilihTujuan() (+3 more)

### Community 7 - "rupiah"
Cohesion: 0.17
Nodes (19): KorporatDetail(), TagihanDetail(), Pratinjau(), dynamic, metadata, PublicInvoice(), dynamic, LBL (+11 more)

### Community 8 - "PeranDashboard.tsx"
Cohesion: 0.21
Nodes (26): Beranda(), KendalaBadge(), Spark(), Angka(), DepoDash(), DepoData, GudangDash(), GudangData (+18 more)

### Community 9 - "lib/seo.ts"
Cohesion: 0.16
Nodes (21): metadata, Kontak(), metadata, KOMITMEN, metadata, Tentang(), AngkaHitung(), PATH (+13 more)

### Community 10 - "karir/page.tsx"
Cohesion: 0.18
Nodes (13): Karir(), metadata, LANGKAH, MANFAAT, metadata, Buka, LamarCtx, LamarProvider() (+5 more)

### Community 11 - "konten/actions.ts"
Cohesion: 0.08
Nodes (37): geserKonten(), hapusKonten(), Hasil, muatBawaan(), segar(), simpanKonten(), metadata, BuktiShowcase() (+29 more)

### Community 12 - "HitungVolume.tsx"
Cohesion: 0.60
Nodes (3): f(), HitungVolume(), n()

### Community 14 - "manifest/[id]/page.tsx"
Cohesion: 0.06
Nodes (47): back(), berangkatManifest(), bongkarSemuaLengkap(), buatManifest(), bukaSegel(), hapusManifest(), hasil(), isiModa() (+39 more)

### Community 15 - "fake-supabase.mjs"
Cohesion: 0.18
Nodes (6): b64(), here, jwt(), pool, session(), userJson()

### Community 16 - "[resi]/page.tsx"
Cohesion: 0.20
Nodes (11): GET(), Lacak(), metadata, dynamic, generateMetadata(), P, Track(), ResiForm() (+3 more)

### Community 17 - "kehadiran/page.tsx"
Cohesion: 0.24
Nodes (11): Cab, dynamic, fmtMenit(), Hari, Kehadiran(), metadata, ok(), Peg (+3 more)

### Community 18 - "tariff.ts"
Cohesion: 0.14
Nodes (15): DEMO_ROUTES, applyRounding(), assertPositiveFinite(), calculateTariff(), DEFAULT_VOLUMETRIC_DIVISOR, Dimensions, PieceInput, PricingBasis (+7 more)

### Community 19 - "admin-actions.ts"
Cohesion: 0.11
Nodes (30): GET(), aturHubTransit(), aturTempo(), batalkanBayar(), buatPetugas(), catatBayar(), flag(), go() (+22 more)

### Community 20 - "steps"
Cohesion: 0.11
Nodes (17): SITE_URL, jobs, uji, name, on, pull_request, push, branches (+9 more)

### Community 21 - "masuk/page.tsx"
Cohesion: 0.09
Nodes (23): ganti(), metadata, GET(), dynamic, Masuk, masukGoogle(), metadata, PESAN (+15 more)

### Community 22 - "publicView.ts"
Cohesion: 0.29
Nodes (7): Proses(), ICON, ResiStepper(), SHORT, SHORT_MODA, statusLabel(), stagesFor()

### Community 23 - "seed.ts"
Cohesion: 0.11
Nodes (24): routes(), maskName(), MODA_KATA, PUBLIC_STEPS, stepDetail(), stepTitle(), toPublicTrack(), Place (+16 more)

### Community 24 - "ongkir/page.tsx"
Cohesion: 0.06
Nodes (25): dynamic, POST(), POST(), GET(), alt, contentType, dynamic, size (+17 more)

### Community 25 - "input-absen/page.tsx"
Cohesion: 0.22
Nodes (8): inputAbsen(), waktuOk(), Cab, dynamic, Hari, metadata, SUMBER, wita()

### Community 26 - "chat.ts"
Cohesion: 0.08
Nodes (42): KodeResi(), PemindaiPublik(), BULAN, CaraMasuk, explainResi(), formatResi(), isManifestCode(), isValidResi() (+34 more)

### Community 27 - "Panduan untuk Pak Kamil (cukup lewat HP)"
Cohesion: 0.12
Nodes (15): Animasi proses, Aplikasi petugas (alamat: `/masuk`), Bagaimana sistem ini dijalankan, Cara minta perubahan (selalu lewat chat dengan Claude), Dashboard Pemilik (hanya memantau), Hal yang perlu diketahui, Invoice dan pembayaran, Lowongan kerja, konten website, dan akun baru (+7 more)

### Community 28 - "OwnerDashboard.tsx"
Cohesion: 0.11
Nodes (27): Fin, Keuangan(), metadata, Pratinjau(), sample(), AreaChart(), BarChart(), BULAN (+19 more)

### Community 29 - "Login dengan Gmail (Google)"
Cohesion: 0.25
Nodes (7): 1. Buat kunci di Google Cloud, 2. Aktifkan di Supabase, 3. Alamat kembali, 4. Matikan pendaftaran bebas (penting), 5. Nyalakan tombol, Cara pakai, Login dengan Gmail (Google)

### Community 30 - "index.ts"
Cohesion: 0.16
Nodes (15): hapusLamaran(), ubahLamaran(), LamaranKartu(), HRD_WA, HRD_WA_TAMPIL, KELOMPOK_POSISI, LABEL_STATUS_LAMARAN, pesanKeHrd() (+7 more)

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

### Community 47 - "Memuat"
Cohesion: 0.31
Nodes (5): Loading(), Loading(), Loading(), Loading(), Memuat()

### Community 48 - "layanan/[slug]/page.tsx"
Cohesion: 0.11
Nodes (19): GET(), revalidate, generateMetadata(), metadata, revalidate, E, revalidate, SEGMEN (+11 more)

### Community 49 - "validate_data.py"
Cohesion: 0.09
Nodes (38): _catalog_date(), _check_app_interface_contract(), _check_catalog_contract(), _check_catalog_summary(), _check_chart_contract(), _check_color_contract(), _check_core_data_contract(), _check_file() (+30 more)

### Community 52 - "Peta 25 fitur untuk tiap akun"
Cohesion: 0.13
Nodes (14): 1. Pemilik (hanya memantau), 2. Kepala gudang (Manajer), 3. Kasir (mitra), 4. Kurir, 5. Staf gudang, 6. Sopir kontainer, 7. HRD, 8. Admin konten (+6 more)

### Community 53 - "laporan/page.tsx"
Cohesion: 0.25
Nodes (13): akhirBulan(), awalBulan(), bulanIni(), EKSPOR, geser(), iso(), Laporan, LaporanPemilik() (+5 more)

### Community 54 - "rekrutmen/page.tsx"
Cohesion: 0.12
Nodes (14): GET(), KOLOM, sel(), tgl(), tglOk(), metadata, aturPosisi(), D (+6 more)

### Community 55 - "Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik"
Cohesion: 0.10
Nodes (20): 0. Ringkasan untuk rapat (1 halaman), 10. Keputusan yang dibutuhkan dari tim, 11. Yang belum saya verifikasi dari kode, 1. Peran dan jobdesk MV, 2.1 Atribut wajib tiap pengiriman, 2.2 Masalah yang ditemukan di kode saat ini, 2.3 Matriks akses modul MV, 2.4 Penjualan per cabang: terkelompok dan filter pintar (+12 more)

### Community 57 - "brand.ts"
Cohesion: 0.16
Nodes (28): NotFound(), BeratVolumetrik(), FAQ, metadata, Jadwal(), Jemput(), metadata, metadata (+20 more)

### Community 58 - "(publik)/page.tsx"
Cohesion: 0.19
Nodes (20): Home(), JANGKAUAN, KIRIM, LANGKAH, LAYANAN, metadata, revalidate, USP (+12 more)

### Community 59 - "next"
Cohesion: 0.07
Nodes (27): metadata, Hub(), metadata, revalidate, metadata, revalidate, PublikLayout(), TABS (+19 more)

### Community 60 - "app/actions.ts"
Cohesion: 0.24
Nodes (14): back(), buatResi(), catatTerima(), lanjut(), num(), periksa(), serahkan(), terbitkanInvoice() (+6 more)

### Community 61 - "skenario.cjs"
Cohesion: 0.23
Nodes (11): act(), { chromium }, direction(), fs, login(), ok(), periksaDulu(), pick() (+3 more)

### Community 62 - "Icon.tsx"
Cohesion: 0.11
Nodes (14): B, dynamic, metadata, dynamic, metadata, TandaTerima(), TT, ManifestUdara() (+6 more)

### Community 63 - "Toast.tsx"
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

### Community 68 - "panduan.tsx"
Cohesion: 0.13
Nodes (11): metadata, revalidate, Artikel, ARTIKEL, Ctx, DATA_A, ARTIKEL_LANJUTAN, DATA_B (+3 more)

### Community 69 - "StaffShell.tsx"
Cohesion: 0.17
Nodes (14): Ctx, NavIndukProvider(), StaffHeader(), Me, StaffShell(), Tab, TabTopik(), Topik (+6 more)

### Community 70 - "Icon"
Cohesion: 0.08
Nodes (46): QrAbsen(), Cod(), HapusResiPage(), PengaturanAbsen(), Konten(), Koreksi(), Korporat(), BeritaAcara() (+38 more)

### Community 71 - "LamarForm.tsx"
Cohesion: 0.20
Nodes (7): kirimLamaran(), LamarHasil, s(), bacaPdf(), kecilkan(), LamarForm(), pilihBerkas()

### Community 72 - "web/package.json"
Cohesion: 0.07
Nodes (35): dependencies, bwip-js@^4.11.4, @kamil/core@*, next@^15.1.0, react@^19.0.0, react-dom@^19.0.0, @supabase/ssr@^0.6.1, @supabase/supabase-js@^2.119.0 (+27 more)

### Community 73 - "AbsenForm.tsx"
Cohesion: 0.25
Nodes (13): absenCatat(), absenPortal(), ajukanCuti(), cek(), HasilAbsen, HasilPortal, Absen(), dynamic (+5 more)

### Community 74 - "resi/[id]/cetak/page.tsx"
Cohesion: 0.21
Nodes (8): D, dynamic, metadata, Label(), LabelData, LabelStudio(), Ukuran, UKURAN

### Community 75 - "DesignSystemGenerator"
Cohesion: 0.11
Nodes (4): DesignSystemGenerator, _filter_anti_patterns_for_mode(), _resolve_dial(), apply_decision_rules()

### Community 76 - "llms-full.txt/route.ts"
Cohesion: 0.20
Nodes (7): GET(), revalidate, GET(), revalidate, SEGMEN, HOME_FAQ, SITE_URL

### Community 77 - "calon-mitra/page.tsx"
Cohesion: 0.27
Nodes (8): ST, ubahCalonMitra(), CalonMitra(), metadata, CalonMitra, CalonMitraKartu(), JENIS, STATUS_MITRA

### Community 78 - "status.ts"
Cohesion: 0.06
Nodes (37): 1. Dua jalur masuk dan dua arah, 2. Sembilan tahap dan pengecualian, 3. State machine dan sinkronisasi, 4. Fitur penunjang, 5. Peran, hak akses, audit, 6. Rencana perbaikan, Audit spesifikasi vs implementasi (Kamil Logistik), Pembaruan setelah perbaikan (migrasi 028 sampai 030) (+29 more)

### Community 79 - "cod/page.tsx"
Cohesion: 0.31
Nodes (8): catatCod(), go(), konfirmasiCod(), num(), tolakCod(), metadata, Row, ST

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

### Community 84 - "arus/page.tsx"
Cohesion: 0.06
Nodes (42): Arus(), IKON_FASE, metadata, MODA, MODA_KEY, Param, PERAN_ARUS, Row (+34 more)

### Community 85 - "lib/repo.ts"
Cohesion: 0.11
Nodes (26): Og(), ASAL_HARGA, AsalHarga, Baris, cariHarga(), cariHargaBalik(), CATATAN_BALIK, CATATAN_KELOMPOK (+18 more)

### Community 86 - "ringkasan/page.tsx"
Cohesion: 0.11
Nodes (20): Catatan(), metadata, NAMA, Row, dynamic, Lane, LANE_LABEL, metadata (+12 more)

### Community 87 - "laporan.cjs"
Cohesion: 0.13
Nodes (10): { chromium, devices }, PAGES, AKUN, { chromium, devices }, fs, PUBLIK, TAUTAN, bwip (+2 more)

### Community 88 - "vitest"
Cohesion: 0.13
Nodes (16): dependencies, zod@^3.23.0, devDependencies, typescript@^5.6.0, vitest@^2.1.0, typescript, main, name (+8 more)

### Community 89 - "KlaimKartu.tsx"
Cohesion: 0.15
Nodes (17): catatJemput(), ST, ubahJemput(), metadata, ST, ubahKlaim(), usulKlaim(), Jemput (+9 more)

### Community 90 - "pegawai/page.tsx"
Cohesion: 0.07
Nodes (41): keluar(), ke(), ubahProfil(), Akun(), hpTampil(), inisial(), metadata, Profil (+33 more)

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
Nodes (18): gantiQr(), dynamic, metadata, hapusResi(), BaruManifest(), metadata, metadata, Row (+10 more)

### Community 98 - "owner.ts"
Cohesion: 0.39
Nodes (6): buildInsights(), idr(), Insight, OwnerDashboard, percentChange(), rupiahRingkas()

### Community 99 - "TabBar.tsx"
Cohesion: 0.36
Nodes (7): Sidebar(), Tab, DenganParam(), IsiTab(), Tab, TabBar(), isActive()

### Community 100 - "hapus-resi/page.tsx"
Cohesion: 0.33
Nodes (4): Baris, metadata, STATUS, PilihSemua()

### Community 101 - "surat-jalan/page.tsx"
Cohesion: 0.21
Nodes (10): CetakManifest(), dynamic, M, metadata, dynamic, M, metadata, Cetak() (+2 more)

### Community 102 - "unduh/route.ts"
Cohesion: 0.32
Nodes (5): Baris, Ekspor, GET(), sel(), wkt()

### Community 103 - "arus.ts"
Cohesion: 0.23
Nodes (14): Aksi, aksiBerikut(), ArahArus, arahArus(), BarisArus, FASE_KELUAR, FASE_MASUK, FaseArus (+6 more)

### Community 105 - "vitest"
Cohesion: 0.06
Nodes (5): deps, repo, base, CASES, vitest

### Community 106 - "laporan.cjs"
Cohesion: 0.38
Nodes (6): { chromium }, data, esc(), fs, img(), sections

### Community 107 - "KendalaPanel.tsx"
Cohesion: 0.16
Nodes (12): C, dynamic, metadata, ZONA, back(), done(), laporKendala(), selesaikanKendala() (+4 more)

### Community 108 - "jemput/aksi.ts"
Cohesion: 0.50
Nodes (5): JemputHasil, kirimJemput(), s(), JemputForm(), LAYANAN_JEMPUT

### Community 109 - "klaim/aksi.ts"
Cohesion: 0.50
Nodes (5): kirimKlaim(), KlaimHasil, s(), KlaimForm(), JENIS_KLAIM

### Community 110 - "BiayaManifest.tsx"
Cohesion: 0.39
Nodes (6): hapusBiaya(), selesai(), tambahBiaya(), tujuan(), Biaya, JENIS_BIAYA

### Community 111 - "Peta arsitektur"
Cohesion: 0.25
Nodes (7): Alur data, Gambaran besar, Peta arsitektur, Peta folder, Tabel penting, Tampilan, Variabel lingkungan

### Community 112 - "app/baru/page.tsx"
Cohesion: 0.10
Nodes (20): Baru(), metadata, back(), batalkanResi(), FIELD, ubahResi(), DataKendaraan(), V (+12 more)

### Community 113 - "InvoiceForm.tsx"
Cohesion: 0.50
Nodes (4): Baris, InvoiceForm(), rp(), SARAN

### Community 114 - "Keputusan bisnis dan utang teknis"
Cohesion: 0.40
Nodes (4): Gagasan yang disetujui untuk dipertimbangkan (belum dikerjakan), Keputusan bisnis dan utang teknis, Keputusan yang berlaku, Utang teknis dan hal yang belum selesai

### Community 115 - "HubDashboard.tsx"
Cohesion: 0.24
Nodes (8): Agenda, HubDashboard(), HubData, jam(), PERAN, STMAN, wkt(), StatItem

### Community 116 - "ModaField.tsx"
Cohesion: 0.67
Nodes (3): modaTersedia(), ModaField(), SEMUA

### Community 117 - "react"
Cohesion: 0.05
Nodes (53): HasilKaryawan, koreksiAbsen(), OFFSET, resetPin(), segarkan(), simpanCabang(), simpanKaryawan(), ubahAktif() (+45 more)

### Community 118 - "TeruskanPanel.tsx"
Cohesion: 0.50
Nodes (3): Hub, Leg, MODA

### Community 119 - "kehadiran/route.ts"
Cohesion: 0.83
Nodes (3): GET(), ok(), sel()

### Community 120 - "_resolve_color_mode"
Cohesion: 0.33
Nodes (3): _query_wants_dark(), _resolve_color_mode(), _style_is_dark_primary()

### Community 121 - "koreksi/page.tsx"
Cohesion: 0.38
Nodes (5): ke(), koreksiStatus(), dynamic, metadata, STATUS

### Community 128 - "harga-publik/actions.ts"
Cohesion: 0.30
Nodes (8): back(), segarkan(), simpanCatatan(), simpanHarga(), tambahHarga(), ASAL, Baris, metadata

### Community 133 - "pusat/page.tsx"
Cohesion: 0.20
Nodes (9): AppLayout(), dynamic, metadata, Hari, metadata, RingkasanHari, PERAN_PUSAT, PusatItem (+1 more)

### Community 134 - "korporat/[id]/page.tsx"
Cohesion: 0.13
Nodes (23): angka(), daftarKorporat(), hapusTarifKhusus(), portalAksi(), simpanArgs(), simpanTarifKhusus(), ubahBasisTagih(), ubahKorporat() (+15 more)

### Community 136 - "BackLink.tsx"
Cohesion: 0.08
Nodes (37): HargaPublik(), JemputAntrean(), KaryawanHalaman(), Kendala(), metadata, Row, InputAbsen(), D (+29 more)

## Knowledge Gaps
- **9 isolated node(s):** `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 995 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `harga-publik/actions.ts`, `FollowupCard.tsx`, `mv.ts`, `mv/actions.ts`, `pusat/page.tsx`, `korporat/[id]/page.tsx`, `rupiah`, `BackLink.tsx`, `PeranDashboard.tsx`, `karir/page.tsx`, `konten/actions.ts`, `lib/seo.ts`, `resi/[id]/page.tsx`, `manifest/[id]/page.tsx`, `[resi]/page.tsx`, `kehadiran/page.tsx`, `admin-actions.ts`, `masuk/page.tsx`, `publicView.ts`, `ongkir/page.tsx`, `input-absen/page.tsx`, `(publik)/[slug]/page.tsx`, `OwnerDashboard.tsx`, `index.ts`, `publicRpc.ts`, `StaffHome.tsx`, `layanan/[slug]/page.tsx`, `laporan/page.tsx`, `rekrutmen/page.tsx`, `brand.ts`, `(publik)/page.tsx`, `app/actions.ts`, `Icon.tsx`, `panduan.tsx`, `StaffShell.tsx`, `Icon`, `web/package.json`, `AbsenForm.tsx`, `resi/[id]/cetak/page.tsx`, `llms-full.txt/route.ts`, `calon-mitra/page.tsx`, `cod/page.tsx`, `arus/page.tsx`, `ringkasan/page.tsx`, `KlaimKartu.tsx`, `pegawai/page.tsx`, `PanduanAwal.tsx`, `server.ts`, `TabBar.tsx`, `hapus-resi/page.tsx`, `surat-jalan/page.tsx`, `KendalaPanel.tsx`, `BiayaManifest.tsx`, `app/baru/page.tsx`, `HubDashboard.tsx`, `react`, `koreksi/page.tsx`?**
  _High betweenness centrality (0.139) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `requireRole()` (e.g. with `Dokumen proyek (baca sebelum mengubah)` and `Matriks peran × halaman`) actually correct?**
  _`requireRole()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `mv.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07451923076923077 - nodes in this community are weakly interconnected._
- **Why does `staffRpc()` connect `admin-actions.ts` to `harga-publik/actions.ts`, `FollowupCard.tsx`, `mv.ts`, `mv/actions.ts`, `pusat/page.tsx`, `korporat/[id]/page.tsx`, `rupiah`, `BackLink.tsx`, `PeranDashboard.tsx`, `konten/actions.ts`, `resi/[id]/page.tsx`, `manifest/[id]/page.tsx`, `kehadiran/page.tsx`, `masuk/page.tsx`, `input-absen/page.tsx`, `OwnerDashboard.tsx`, `index.ts`, `laporan/page.tsx`, `rekrutmen/page.tsx`, `app/actions.ts`, `Icon.tsx`, `Icon`, `resi/[id]/cetak/page.tsx`, `calon-mitra/page.tsx`, `cod/page.tsx`, `arus/page.tsx`, `ringkasan/page.tsx`, `KlaimKartu.tsx`, `pegawai/page.tsx`, `server.ts`, `hapus-resi/page.tsx`, `surat-jalan/page.tsx`, `unduh/route.ts`, `KendalaPanel.tsx`, `BiayaManifest.tsx`, `app/baru/page.tsx`, `react`, `kehadiran/route.ts`, `koreksi/page.tsx`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `pusat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09486166007905138 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `FollowupCard.tsx`, `mv/actions.ts`, `pusat/page.tsx`, `rupiah`, `BackLink.tsx`, `lib/seo.ts`, `karir/page.tsx`, `konten/actions.ts`, `HitungVolume.tsx`, `manifest/[id]/page.tsx`, `[resi]/page.tsx`, `masuk/page.tsx`, `publicView.ts`, `chat.ts`, `OwnerDashboard.tsx`, `index.ts`, `publicRpc.ts`, `StaffHome.tsx`, `layanan/[slug]/page.tsx`, `rekrutmen/page.tsx`, `(publik)/page.tsx`, `next`, `Icon.tsx`, `Toast.tsx`, `panduan.tsx`, `StaffShell.tsx`, `Icon`, `LamarForm.tsx`, `web/package.json`, `AbsenForm.tsx`, `resi/[id]/cetak/page.tsx`, `calon-mitra/page.tsx`, `KlaimKartu.tsx`, `PanduanAwal.tsx`, `server.ts`, `TabBar.tsx`, `KendalaPanel.tsx`, `jemput/aksi.ts`, `klaim/aksi.ts`, `app/baru/page.tsx`, `InvoiceForm.tsx`, `ModaField.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._