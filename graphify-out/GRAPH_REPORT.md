# Graph Report - Kamillogistik  (2026-12-04)

## Corpus Check
- 1634 files · ~542,667 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 41 file(s) not represented in the graph (top: .csv 35, (none) 3, .example 1)

## Summary
- 2542 nodes · 6543 edges · 131 communities (114 shown, 17 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bb1c459d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- CLAUDE.md
- FollowupCard.tsx
- alokasi/page.tsx
- pusat.ts
- rupiah
- (publik)/[slug]/page.tsx
- flow.cjs
- seed.ts
- PeranDashboard.tsx
- lib/seo.ts
- waLink
- konten/actions.ts
- timbang/page.tsx
- auth.ts
- manifest/[id]/page.tsx
- karyawan/actions.ts
- [resi]/page.tsx
- kehadiran/page.tsx
- tariff.ts
- staffRpc
- steps
- brand.ts
- publicView.ts
- alokasi/page.tsx
- ongkir/page.tsx
- input-absen/page.tsx
- resi.ts
- Panduan untuk Pak Kamil (cukup lewat HP)
- OwnerDashboard.tsx
- Login dengan Gmail (Google)
- rekrutmen/page.tsx
- compilerOptions
- Kamil Logistik Express
- SJDaftar.tsx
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
- panduan.tsx
- validate_data.py
- web/vercel.json
- Peta 25 fitur untuk tiap akun
- pusat/page.tsx
- breadcrumbLd
- Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik
- vercel.json
- (publik)/layout.tsx
- (publik)/page.tsx
- laporan/page.tsx
- korporat/[id]/page.tsx
- skenario.cjs
- Icon
- LamarForm.tsx
- design_system.py
- BM25
- Analisis kekurangan aplikasi (November 2026)
- panduan-lanjutan.tsx
- StaffShell.tsx
- dependencies
- fake-supabase.mjs
- web/package.json
- AbsenForm.tsx
- resi.test.ts
- DesignSystemGenerator
- package.json
- SubmitButton.tsx
- HubDashboard.tsx
- cod/page.tsx
- Audit spesifikasi vs implementasi (Kamil Logistik)
- pentest.cjs
- UI/UX Pro Max - Design Intelligence
- format_ascii_box
- halamanDari
- lib/repo.ts
- Icon.tsx
- laporan.cjs
- vitest
- publicRpc.ts
- pegawai/page.tsx
- Runbook: menjalankan, menguji, memasang, memulihkan
- PanduanAwal.tsx
- Pre-Delivery Checklist (canonical — the only one)
- Quick Reference
- search.py
- ui-ux-designer.md
- resi/[id]/page.tsx
- harga-publik/page.tsx
- TabBar.tsx
- inspection.ts
- rupiah
- tindak-lanjut/page.tsx
- status.ts
- sw.js
- supabaseServer
- laporan.cjs
- KendalaPanel.tsx
- Scene3D.tsx
- pindai/actions.ts
- Pemindai.tsx
- KlaimKartu.tsx
- app/baru/page.tsx
- Keputusan bisnis dan utang teknis
- resi/[id]/cetak/page.tsx
- chat.ts
- src/app/layout.tsx
- app/app/layout.tsx
- _resolve_color_mode
- arus/page.tsx
- middleware.ts
- scripts
- NavInduk.tsx
- TabTopik.tsx
- Peta arsitektur
- _flatten_tokens
- staffText.ts
- koreksi/page.tsx
- requireRole
- index.ts

## God Nodes (most connected - your core abstractions)
1. `staffRpc()` - 212 edges
2. `next` - 182 edges
3. `Icon()` - 132 edges
4. `requireRole()` - 103 edges
5. `react` - 88 edges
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
- `Alur data` --references--> `publicRpc()`  [INFERRED]
  docs/PETA-ARSITEKTUR.md → apps/web/src/lib/publicRpc.ts

## Import Cycles
- None detected.

## Communities (131 total, 17 thin omitted)

### Community 0 - "CLAUDE.md"
Cohesion: 0.29
Nodes (6): Agen desain UI/UX, Dokumen proyek (baca sebelum mengubah), graphify, Poles tampilan lebih terang (arahan pemilik, Des 2026), Skill UI/UX Pro Max, Tema Malam Kamil (arahan pemilik, 23 Nov 2026)

### Community 1 - "FollowupCard.tsx"
Cohesion: 0.22
Nodes (14): tandaiDihubungi(), FollowupCard(), FOLLOWUP_LABEL, FollowupItem, FollowupKind, followupLink(), followupMessage(), rp() (+6 more)

### Community 2 - "alokasi/page.tsx"
Cohesion: 0.06
Nodes (66): Alokasi(), Dok, KIR, LANJUT, LinkV, metadata, MODA, Riwayat (+58 more)

### Community 3 - "pusat.ts"
Cohesion: 0.09
Nodes (23): Aksi, AKUN, ARUS, CARI, CODM, DIHUBUNGI, G(), grupPusatAsli() (+15 more)

### Community 4 - "rupiah"
Cohesion: 0.12
Nodes (28): Detail, metadata, STATUS, TagihanDetail(), LABEL, metadata, Row, TABS (+20 more)

### Community 5 - "(publik)/[slug]/page.tsx"
Cohesion: 0.11
Nodes (41): dynamicParams, find(), generateMetadata(), generateStaticParams(), revalidate, RoutePage(), WilayahPage(), faqLd() (+33 more)

### Community 6 - "flow.cjs"
Cohesion: 0.17
Nodes (11): act(), { chromium }, ctxFor(), invoiceKasir(), login(), noOverflow(), ok(), pilihTujuan() (+3 more)

### Community 7 - "seed.ts"
Cohesion: 0.13
Nodes (18): Place, Repo, RouteService, ShipmentRecord, TrackEvent, buildEvents(), DEMO_SHIPMENTS, ev() (+10 more)

### Community 8 - "PeranDashboard.tsx"
Cohesion: 0.20
Nodes (25): Beranda(), KendalaBadge(), Spark(), Angka(), DepoDash(), DepoData, GudangDash(), GudangData (+17 more)

### Community 9 - "lib/seo.ts"
Cohesion: 0.09
Nodes (39): GET(), revalidate, GET(), revalidate, Kontak(), metadata, metadata, generateMetadata() (+31 more)

### Community 10 - "waLink"
Cohesion: 0.10
Nodes (23): NotFound(), BeratVolumetrik(), FAQ, metadata, Karir(), metadata, LayananIndex(), LANGKAH (+15 more)

### Community 11 - "konten/actions.ts"
Cohesion: 0.08
Nodes (36): geserKonten(), hapusKonten(), Hasil, muatBawaan(), segar(), simpanKonten(), metadata, BuktiShowcase() (+28 more)

### Community 12 - "timbang/page.tsx"
Cohesion: 0.27
Nodes (9): cariBarangTimbang(), num(), timbangBarang(), dynamic, Info, metadata, angka(), fmt() (+1 more)

### Community 13 - "auth.ts"
Cohesion: 0.06
Nodes (36): metadata, Catatan(), metadata, NAMA, Row, hapusResi(), Baris, metadata (+28 more)

### Community 14 - "manifest/[id]/page.tsx"
Cohesion: 0.09
Nodes (39): back(), berangkatManifest(), bongkarSemuaLengkap(), buatManifest(), bukaSegel(), hapusManifest(), hasil(), isiModa() (+31 more)

### Community 15 - "karyawan/actions.ts"
Cohesion: 0.18
Nodes (17): HasilKaryawan, koreksiAbsen(), OFFSET, resetPin(), segarkan(), simpanCabang(), simpanKaryawan(), ubahAktif() (+9 more)

### Community 16 - "[resi]/page.tsx"
Cohesion: 0.09
Nodes (24): GET(), GET(), alt, contentType, dynamic, Og(), size, dynamic (+16 more)

### Community 17 - "kehadiran/page.tsx"
Cohesion: 0.24
Nodes (11): Cab, dynamic, fmtMenit(), Hari, Kehadiran(), metadata, ok(), Peg (+3 more)

### Community 18 - "tariff.ts"
Cohesion: 0.15
Nodes (14): DEMO_ROUTES, applyRounding(), assertPositiveFinite(), calculateTariff(), DEFAULT_VOLUMETRIC_DIVISOR, Dimensions, PieceInput, RoundingMode (+6 more)

### Community 19 - "staffRpc"
Cohesion: 0.06
Nodes (39): GET(), gantiQr(), aturHubTransit(), aturTempo(), batalkanBayar(), buatPetugas(), catatBayar(), flag() (+31 more)

### Community 20 - "steps"
Cohesion: 0.11
Nodes (17): SITE_URL, jobs, uji, name, on, pull_request, push, branches (+9 more)

### Community 21 - "brand.ts"
Cohesion: 0.16
Nodes (12): dynamic, Masuk, metadata, PESAN, LoginHelp(), Opsi, OPSI, Scene3D() (+4 more)

### Community 22 - "publicView.ts"
Cohesion: 0.17
Nodes (14): Proses(), ICON, ResiStepper(), SHORT, SHORT_MODA, maskName(), MODA_KATA, PUBLIC_STEPS (+6 more)

### Community 23 - "alokasi/page.tsx"
Cohesion: 0.27
Nodes (27): angka(), balik(), buatLinkVendor(), cabutLinkVendor(), daftarSJ(), desimal(), flag(), go() (+19 more)

### Community 24 - "ongkir/page.tsx"
Cohesion: 0.07
Nodes (15): POST(), metadata, Ongkir(), Calculator(), hitung(), emptyItem(), Item, num() (+7 more)

### Community 25 - "input-absen/page.tsx"
Cohesion: 0.22
Nodes (8): inputAbsen(), waktuOk(), Cab, dynamic, Hari, metadata, SUMBER, wita()

### Community 26 - "resi.ts"
Cohesion: 0.10
Nodes (28): Lacak(), metadata, KodeResi(), Pemindai, PemindaiPublik(), ResiForm(), BULAN, CaraMasuk (+20 more)

### Community 27 - "Panduan untuk Pak Kamil (cukup lewat HP)"
Cohesion: 0.12
Nodes (15): Animasi proses, Aplikasi petugas (alamat: `/masuk`), Bagaimana sistem ini dijalankan, Cara minta perubahan (selalu lewat chat dengan Claude), Dashboard Pemilik (hanya memantau), Hal yang perlu diketahui, Invoice dan pembayaran, Lowongan kerja, konten website, dan akun baru (+7 more)

### Community 28 - "OwnerDashboard.tsx"
Cohesion: 0.12
Nodes (27): Fin, Keuangan(), metadata, Pratinjau(), sample(), AreaChart(), BarChart(), BULAN (+19 more)

### Community 29 - "Login dengan Gmail (Google)"
Cohesion: 0.25
Nodes (7): 1. Buat kunci di Google Cloud, 2. Aktifkan di Supabase, 3. Alamat kembali, 4. Matikan pendaftaran bebas (penting), 5. Nyalakan tombol, Cara pakai, Login dengan Gmail (Google)

### Community 30 - "rekrutmen/page.tsx"
Cohesion: 0.12
Nodes (13): GET(), KOLOM, sel(), tgl(), tglOk(), metadata, aturPosisi(), D (+5 more)

### Community 31 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, incremental, isolatedModules, jsx, lib, paths, plugins (+4 more)

### Community 32 - "Kamil Logistik Express"
Cohesion: 0.17
Nodes (11): Berikutnya, Catatan data (perlu konfirmasi Fase 0), Fitur inti, Fitur tambahan (migrasi 014-018), Identitas visual (dari materi promosi), Kamil Logistik Express, Keamanan dan uji penetrasi, Pricelist dan data (+3 more)

### Community 33 - "SJDaftar.tsx"
Cohesion: 0.24
Nodes (10): FormDokumen(), FotoDokumen(), Hasil, keJpeg(), posisi(), sisa(), SJDaftar(), tgl() (+2 more)

### Community 34 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noEmit, noUncheckedIndexedAccess, resolveJsonModule, skipLibCheck (+2 more)

### Community 35 - "core.py"
Cohesion: 0.06
Nodes (32): _contains_phrase(), detect_domain(), _domain_keywords(), _exact_match_diagnostic(), _exact_row_identity(), _exact_stack_identifier(), _file_signature(), _get_bm25() (+24 more)

### Community 36 - "StaffHome.tsx"
Cohesion: 0.25
Nodes (8): ArahKartu(), ArahLencana(), Posisi, POSISI_META, URUT, StaffHome(), Stat(), statusMeta()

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

### Community 48 - "panduan.tsx"
Cohesion: 0.14
Nodes (11): metadata, Panduan(), E, revalidate, SEGMEN, sitemap(), u(), Artikel (+3 more)

### Community 49 - "validate_data.py"
Cohesion: 0.09
Nodes (38): _catalog_date(), _check_app_interface_contract(), _check_catalog_contract(), _check_catalog_summary(), _check_chart_contract(), _check_color_contract(), _check_core_data_contract(), _check_file() (+30 more)

### Community 52 - "Peta 25 fitur untuk tiap akun"
Cohesion: 0.13
Nodes (14): 1. Pemilik (hanya memantau), 2. Kepala gudang (Manajer), 3. Kasir (mitra), 4. Kurir, 5. Staf gudang, 6. Sopir kontainer, 7. HRD, 8. Admin konten (+6 more)

### Community 53 - "pusat/page.tsx"
Cohesion: 0.33
Nodes (5): Hari, metadata, RingkasanHari, PERAN_PUSAT, PusatItem

### Community 54 - "breadcrumbLd"
Cohesion: 0.09
Nodes (30): Hub(), metadata, revalidate, Jadwal(), metadata, revalidate, Jemput(), metadata (+22 more)

### Community 55 - "Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik"
Cohesion: 0.10
Nodes (20): 0. Ringkasan untuk rapat (1 halaman), 10. Keputusan yang dibutuhkan dari tim, 11. Yang belum saya verifikasi dari kode, 1. Peran dan jobdesk MV, 2.1 Atribut wajib tiap pengiriman, 2.2 Masalah yang ditemukan di kode saat ini, 2.3 Matriks akses modul MV, 2.4 Penjualan per cabang: terkelompok dan filter pintar (+12 more)

### Community 57 - "(publik)/layout.tsx"
Cohesion: 0.09
Nodes (18): metadata, PublikLayout(), TABS, AutoLabel(), Aksi, AWAL, ChatBot(), Pesan (+10 more)

### Community 58 - "(publik)/page.tsx"
Cohesion: 0.18
Nodes (21): Home(), JANGKAUAN, KIRIM, LANGKAH, LAYANAN, metadata, revalidate, USP (+13 more)

### Community 59 - "laporan/page.tsx"
Cohesion: 0.28
Nodes (12): akhirBulan(), awalBulan(), bulanIni(), EKSPOR, geser(), iso(), Laporan, LaporanPemilik() (+4 more)

### Community 60 - "korporat/[id]/page.tsx"
Cohesion: 0.17
Nodes (17): angka(), daftarKorporat(), hapusTarifKhusus(), portalAksi(), simpanArgs(), simpanTarifKhusus(), ubahBasisTagih(), ubahKorporat() (+9 more)

### Community 61 - "skenario.cjs"
Cohesion: 0.23
Nodes (11): act(), { chromium }, direction(), fs, login(), ok(), periksaDulu(), pick() (+3 more)

### Community 62 - "Icon"
Cohesion: 0.11
Nodes (29): QrAbsen(), Cod(), KorporatDetail(), KorporatFields(), BeritaAcara(), ManifestDetail(), Kiriman(), TandaTerima() (+21 more)

### Community 63 - "LamarForm.tsx"
Cohesion: 0.05
Nodes (40): JemputHasil, kirimJemput(), s(), kirimLamaran(), LamarHasil, s(), kirimKlaim(), KlaimHasil (+32 more)

### Community 64 - "design_system.py"
Cohesion: 0.05
Nodes (35): build_design_tokens(), _button_outline_text_color(), _contrast_ratio(), _css_font_family(), _derive_dark_palette(), _detect_page_type(), format_markdown(), format_master_md() (+27 more)

### Community 66 - "Analisis kekurangan aplikasi (November 2026)"
Cohesion: 0.50
Nodes (3): Analisis kekurangan aplikasi (November 2026), Prioritas berikutnya, Sudah ditutup di putaran ini

### Community 68 - "panduan-lanjutan.tsx"
Cohesion: 0.29
Nodes (6): DATA_A, ARTIKEL_LANJUTAN, DATA_B, Bagian, Data, LAYANAN

### Community 69 - "StaffShell.tsx"
Cohesion: 0.20
Nodes (13): NavIndukProvider(), PolesUI(), rapikan(), StaffHeader(), Me, StaffShell(), Tab, grupPusat() (+5 more)

### Community 70 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, bwip-js@^4.11.4, @kamil/core@*, next@^15.1.0, react@^19.0.0, react-dom@^19.0.0, @supabase/supabase-js@^2.119.0, @zxing/browser@^0.2.1 (+4 more)

### Community 71 - "fake-supabase.mjs"
Cohesion: 0.18
Nodes (6): b64(), here, jwt(), pool, session(), userJson()

### Community 72 - "web/package.json"
Cohesion: 0.21
Nodes (12): devDependencies, @types/node@^22, @types/react@^19, @types/react-dom@^19, typescript@^5.6.0, typescript, name, private (+4 more)

### Community 73 - "AbsenForm.tsx"
Cohesion: 0.25
Nodes (13): absenCatat(), absenPortal(), ajukanCuti(), cek(), HasilAbsen, HasilPortal, Absen(), dynamic (+5 more)

### Community 75 - "DesignSystemGenerator"
Cohesion: 0.09
Nodes (7): DesignSystemGenerator, _filter_anti_patterns_for_mode(), _resolve_dial(), apply_decision_rules(), _object_without_duplicates(), parse_decision_rules(), _validate_action()

### Community 76 - "package.json"
Cohesion: 0.15
Nodes (13): devDependencies, pg@^8.23.1, name, private, scripts, build, dev, e2e (+5 more)

### Community 77 - "SubmitButton.tsx"
Cohesion: 0.18
Nodes (9): C, dynamic, metadata, ZONA, Baris, InvoiceForm(), rp(), SARAN (+1 more)

### Community 78 - "HubDashboard.tsx"
Cohesion: 0.11
Nodes (13): Pratinjau(), Agenda, HubDashboard(), HubData, jam(), PERAN, STMAN, wkt() (+5 more)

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

### Community 84 - "halamanDari"
Cohesion: 0.11
Nodes (26): Arus(), Cari(), Hit, Man, metadata, iso(), Komisi(), metadata (+18 more)

### Community 85 - "lib/repo.ts"
Cohesion: 0.14
Nodes (22): ASAL_HARGA, AsalHarga, Baris, cariHarga(), cariHargaBalik(), CATATAN_BALIK, CATATAN_KELOMPOK, DAFTAR_HARGA (+14 more)

### Community 86 - "Icon.tsx"
Cohesion: 0.10
Nodes (21): modaTersedia(), Baru(), metadata, CaraMasukField(), DataKendaraan(), V, P, JenisKiriman() (+13 more)

### Community 87 - "laporan.cjs"
Cohesion: 0.13
Nodes (10): { chromium, devices }, PAGES, AKUN, { chromium, devices }, fs, PUBLIK, TAUTAN, bwip (+2 more)

### Community 88 - "vitest"
Cohesion: 0.06
Nodes (20): dependencies, zod@^3.23.0, devDependencies, typescript@^5.6.0, vitest@^2.1.0, typescript, main, name (+12 more)

### Community 89 - "publicRpc.ts"
Cohesion: 0.14
Nodes (15): ST, ubahCalonMitra(), catatJemput(), ST, ubahJemput(), metadata, CalonMitra, CalonMitraKartu() (+7 more)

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

### Community 95 - "search.py"
Cohesion: 0.18
Nodes (3): format_output(), dump(), rows()

### Community 96 - "ui-ux-designer.md"
Cohesion: 0.29
Nodes (6): Aturan tetap proyek, Cara bekerja, Kecerdasan desain: skill ui-ux-pro-max, Prinsip menu bawah (tombol navbar), Sistem tata letak (pakai ulang, jangan membuat gaya baru tanpa alasan), Yang kamu hindari

### Community 97 - "resi/[id]/page.tsx"
Cohesion: 0.10
Nodes (19): back(), buatResi(), catatTerima(), lanjut(), num(), periksa(), serahkan(), terbitkanInvoice() (+11 more)

### Community 98 - "harga-publik/page.tsx"
Cohesion: 0.30
Nodes (8): back(), segarkan(), simpanCatatan(), simpanHarga(), tambahHarga(), ASAL, Baris, metadata

### Community 99 - "TabBar.tsx"
Cohesion: 0.36
Nodes (7): Sidebar(), Tab, DenganParam(), IsiTab(), Tab, TabBar(), isActive()

### Community 100 - "inspection.ts"
Cohesion: 0.20
Nodes (9): kecilkan(), KONDISI, tambah(), Inspection, InspectionStage, isProblem(), KEMASAN_LABEL, KONDISI_LABEL (+1 more)

### Community 101 - "rupiah"
Cohesion: 0.11
Nodes (21): Grup, LabaRugi(), Lap, metadata, MODA, tglOk(), wita(), Lap (+13 more)

### Community 103 - "status.ts"
Cohesion: 0.10
Nodes (29): Aksi, aksiBerikut(), ArahArus, arahArus(), BarisArus, FASE_KELUAR, FASE_MASUK, FaseArus (+21 more)

### Community 105 - "supabaseServer"
Cohesion: 0.28
Nodes (7): keluar(), ganti(), metadata, GET(), masukGoogle(), supabaseConfigured, supabaseServer()

### Community 106 - "laporan.cjs"
Cohesion: 0.38
Nodes (6): { chromium }, data, esc(), fs, img(), sections

### Community 107 - "KendalaPanel.tsx"
Cohesion: 0.36
Nodes (6): back(), done(), laporKendala(), selesaikanKendala(), kecilkan(), tambah()

### Community 108 - "Scene3D.tsx"
Cohesion: 0.29
Nodes (6): AMBER, Box, BOXES, MINT, SUN, TEAL

### Community 110 - "Pemindai.tsx"
Cohesion: 0.18
Nodes (7): @zxing/library@^0.23.0, bunyi(), HasilCari, HINTS, Pemindai(), Props, @zxing/library

### Community 111 - "KlaimKartu.tsx"
Cohesion: 0.33
Nodes (7): ST, ubahKlaim(), usulKlaim(), JENIS, Klaim, KlaimKartu(), STATUS_KLAIM

### Community 112 - "app/baru/page.tsx"
Cohesion: 0.17
Nodes (12): back(), batalkanResi(), FIELD, ubahResi(), D, NAMA, Rev, Area (+4 more)

### Community 114 - "Keputusan bisnis dan utang teknis"
Cohesion: 0.33
Nodes (5): Gagasan yang disetujui untuk dipertimbangkan (belum dikerjakan), Keputusan bisnis dan utang teknis, Keputusan yang berlaku, Selesai (Des 2026), Utang teknis dan hal yang belum selesai

### Community 115 - "resi/[id]/cetak/page.tsx"
Cohesion: 0.08
Nodes (29): dynamic, metadata, B, dynamic, metadata, CetakManifest(), dynamic, M (+21 more)

### Community 116 - "chat.ts"
Cohesion: 0.13
Nodes (22): dynamic, POST(), MODA_LABEL, PEMBAGI_VOLUME, angka(), ChatCtx, ChatDeps, ChatReply (+14 more)

### Community 117 - "src/app/layout.tsx"
Cohesion: 0.14
Nodes (18): metadata, RootLayout(), viewport, CariPilih(), ambil(), buka(), pasang(), pasangChip() (+10 more)

### Community 119 - "app/app/layout.tsx"
Cohesion: 0.50
Nodes (4): AppLayout(), dynamic, metadata, getPending

### Community 120 - "_resolve_color_mode"
Cohesion: 0.33
Nodes (3): _query_wants_dark(), _resolve_color_mode(), _style_is_dark_primary()

### Community 121 - "arus/page.tsx"
Cohesion: 0.13
Nodes (8): IKON_FASE, metadata, MODA, MODA_KEY, Param, PERAN_ARUS, Row, TUGAS

### Community 124 - "middleware.ts"
Cohesion: 0.40
Nodes (3): @supabase/ssr@^0.6.1, config, @supabase/ssr

### Community 125 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, start, typecheck

### Community 128 - "Peta arsitektur"
Cohesion: 0.18
Nodes (8): publicRpcCached(), Alur data, Gambaran besar, Peta arsitektur, Peta folder, Tabel penting, Tampilan, Variabel lingkungan

### Community 134 - "staffText.ts"
Cohesion: 0.11
Nodes (19): buildInsights(), idr(), Insight, OwnerDashboard, percentChange(), rupiahRingkas(), ACTION_LABEL, CAN_CREATE_ORDER (+11 more)

### Community 136 - "koreksi/page.tsx"
Cohesion: 0.32
Nodes (6): ke(), koreksiStatus(), dynamic, Koreksi(), metadata, STATUS

### Community 137 - "requireRole"
Cohesion: 0.09
Nodes (45): CalonMitra(), HapusResiPage(), PilihSemua(), HargaPublik(), JemputAntrean(), PengaturanAbsen(), KaryawanHalaman(), Kendala() (+37 more)

### Community 145 - "index.ts"
Cohesion: 0.15
Nodes (16): hapusLamaran(), ubahLamaran(), LamaranKartu(), waNumber(), HRD_WA, HRD_WA_TAMPIL, KELOMPOK_POSISI, LABEL_STATUS_LAMARAN (+8 more)

## Knowledge Gaps
- **10 isolated node(s):** `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1003 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `(publik)/layout.tsx` to `FollowupCard.tsx`, `alokasi/page.tsx`, `rupiah`, `(publik)/[slug]/page.tsx`, `koreksi/page.tsx`, `requireRole`, `PeranDashboard.tsx`, `konten/actions.ts`, `timbang/page.tsx`, `auth.ts`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `waLink`, `kehadiran/page.tsx`, `index.ts`, `staffRpc`, `[resi]/page.tsx`, `brand.ts`, `publicView.ts`, `alokasi/page.tsx`, `ongkir/page.tsx`, `input-absen/page.tsx`, `resi.ts`, `OwnerDashboard.tsx`, `rekrutmen/page.tsx`, `StaffHome.tsx`, `lib/seo.ts`, `panduan.tsx`, `pusat/page.tsx`, `breadcrumbLd`, `(publik)/page.tsx`, `laporan/page.tsx`, `korporat/[id]/page.tsx`, `LamarForm.tsx`, `panduan-lanjutan.tsx`, `StaffShell.tsx`, `dependencies`, `web/package.json`, `AbsenForm.tsx`, `SubmitButton.tsx`, `HubDashboard.tsx`, `cod/page.tsx`, `halamanDari`, `Icon.tsx`, `publicRpc.ts`, `pegawai/page.tsx`, `PanduanAwal.tsx`, `resi/[id]/page.tsx`, `harga-publik/page.tsx`, `TabBar.tsx`, `rupiah`, `tindak-lanjut/page.tsx`, `supabaseServer`, `KendalaPanel.tsx`, `pindai/actions.ts`, `KlaimKartu.tsx`, `app/baru/page.tsx`, `resi/[id]/cetak/page.tsx`, `chat.ts`, `src/app/layout.tsx`, `app/app/layout.tsx`, `arus/page.tsx`, `middleware.ts`, `TabTopik.tsx`?**
  _High betweenness centrality (0.124) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `requireRole()` (e.g. with `Dokumen proyek (baca sebelum mengubah)` and `Matriks peran × halaman`) actually correct?**
  _`requireRole()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `alokasi/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06134371957156767 - nodes in this community are weakly interconnected._
- **Why does `staffRpc()` connect `staffRpc` to `FollowupCard.tsx`, `alokasi/page.tsx`, `rupiah`, `koreksi/page.tsx`, `requireRole`, `PeranDashboard.tsx`, `konten/actions.ts`, `timbang/page.tsx`, `auth.ts`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `kehadiran/page.tsx`, `index.ts`, `alokasi/page.tsx`, `input-absen/page.tsx`, `OwnerDashboard.tsx`, `rekrutmen/page.tsx`, `pusat/page.tsx`, `laporan/page.tsx`, `korporat/[id]/page.tsx`, `Icon`, `SubmitButton.tsx`, `cod/page.tsx`, `halamanDari`, `Icon.tsx`, `publicRpc.ts`, `pegawai/page.tsx`, `resi/[id]/page.tsx`, `harga-publik/page.tsx`, `rupiah`, `tindak-lanjut/page.tsx`, `supabaseServer`, `KendalaPanel.tsx`, `pindai/actions.ts`, `KlaimKartu.tsx`, `app/baru/page.tsx`, `resi/[id]/cetak/page.tsx`, `app/app/layout.tsx`, `arus/page.tsx`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `pusat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09057971014492754 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Icon.tsx` to `FollowupCard.tsx`, `alokasi/page.tsx`, `rupiah`, `PeranDashboard.tsx`, `lib/seo.ts`, `waLink`, `konten/actions.ts`, `timbang/page.tsx`, `auth.ts`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `[resi]/page.tsx`, `index.ts`, `staffRpc`, `brand.ts`, `publicView.ts`, `ongkir/page.tsx`, `resi.ts`, `OwnerDashboard.tsx`, `rekrutmen/page.tsx`, `SJDaftar.tsx`, `panduan.tsx`, `pusat/page.tsx`, `(publik)/layout.tsx`, `(publik)/page.tsx`, `Icon`, `LamarForm.tsx`, `StaffShell.tsx`, `dependencies`, `web/package.json`, `AbsenForm.tsx`, `SubmitButton.tsx`, `HubDashboard.tsx`, `publicRpc.ts`, `PanduanAwal.tsx`, `TabBar.tsx`, `inspection.ts`, `KendalaPanel.tsx`, `Scene3D.tsx`, `Pemindai.tsx`, `KlaimKartu.tsx`, `app/baru/page.tsx`, `resi/[id]/cetak/page.tsx`, `src/app/layout.tsx`, `NavInduk.tsx`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._