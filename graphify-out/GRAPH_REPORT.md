# Graph Report - Kamillogistik  (2026-12-08)

## Corpus Check
- 1676 files · ~596,245 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 42 file(s) not represented in the graph (top: .csv 35, (none) 4, .example 1)

## Summary
- 2721 nodes · 6984 edges · 146 communities (130 shown, 16 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e89b2e23`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- CLAUDE.md
- FollowupCard.tsx
- alokasi/page.tsx
- pusat.ts
- tagihan/[id]/page.tsx
- (publik)/[slug]/page.tsx
- flow.cjs
- seed.ts
- preview.py
- lib/seo.ts
- next
- konten/actions.ts
- Icon.tsx
- Naskah Narasi: Alur Kerja Kamil Logistik Express
- manifest/[id]/page.tsx
- karyawan/actions.ts
- panduan.tsx
- kehadiran/page.tsx
- tariff.ts
- auth.ts
- steps
- brand.ts
- publicView.ts
- alokasi/page.tsx
- ongkir/page.tsx
- input-absen/page.tsx
- chat.ts
- Panduan untuk Pak Kamil (cukup lewat HP)
- PeranDashboard.tsx
- Login dengan Gmail (Google)
- resi/[id]/page.tsx
- compilerOptions
- Kamil Logistik Express
- alokasi/page.tsx
- compilerOptions
- core.py
- JemputKartu.tsx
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
- waNumber
- KondisiForm.tsx
- Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik
- vercel.json
- Baru
- (publik)/page.tsx
- laporan/page.tsx
- staffRpc
- skenario.cjs
- Per peran
- AbsenForm.tsx
- design_system.py
- tinjau/page.tsx
- Analisis kekurangan aplikasi (November 2026)
- auth.ts
- StaffShell.tsx
- web/package.json
- brand.ts
- tanda-terima/[id]/page.tsx
- tanggalWaktu
- timbang/page.tsx
- DesignSystemGenerator
- LamarForm.tsx
- dependencies
- index.ts
- cod/page.tsx
- Audit spesifikasi vs implementasi (Kamil Logistik)
- pentest.cjs
- UI/UX Pro Max - Design Intelligence
- format_ascii_box
- halamanDari
- lib/repo.ts
- vendor/[token]/page.tsx
- ref_playwright
- core/package.json
- Pemindai.tsx
- pegawai/page.tsx
- Runbook: menjalankan, menguji, memasang, memulihkan
- PanduanAwal.tsx
- Pre-Delivery Checklist (canonical — the only one)
- Quick Reference
- json
- ui-ux-designer.md
- SJDaftar.tsx
- arus/page.tsx
- harga-publik/page.tsx
- server.ts
- ringkasan/page.tsx
- audit-tampilan.cjs
- status.ts
- sw.js
- karir.ts
- laporan.cjs
- package.json
- panduan-lanjutan.tsx
- BiayaManifest.tsx
- resi.test.ts
- hapus-resi/page.tsx
- app/baru/page.tsx
- vitest
- Keputusan bisnis dan utang teknis
- BackLink.tsx
- index.ts
- src/app/layout.tsx
- kehadiran/[id]/page.tsx
- audit-semua-peran.cjs
- _resolve_color_mode
- koreksi/page.tsx
- qr/page.tsx
- PublikLayout
- kas/page.tsx
- rekrutmen/page.tsx
- middleware.ts
- scripts
- sortir/page.tsx
- Peta arsitektur
- _flatten_tokens
- LoginForm.tsx
- not-found.tsx
- fake-supabase.mjs
- Matriks peran × halaman
- JenisKiriman.tsx
- alur-kasir-keuangan.cjs
- app/app/layout.tsx
- waLink
- staffText.ts
- InvoiceDocument.tsx
- kehadiran/route.ts
- ekspor/[jenis]/route.ts
- LamaranKartu.tsx

## God Nodes (most connected - your core abstractions)
1. `staffRpc()` - 245 edges
2. `next` - 202 edges
3. `Icon()` - 145 edges
4. `requireRole()` - 123 edges
5. `react` - 94 edges
6. `BackLink()` - 84 edges
7. `tanggalWaktu()` - 69 edges
8. `SubmitButton()` - 54 edges
9. `rupiah()` - 52 edges
10. `waLink()` - 49 edges

## Surprising Connections (you probably didn't know these)
- `1. Dua jalur masuk dan dua arah` --references--> `nextStatus()`  [INFERRED]
  docs/AUDIT-SPESIFIKASI.md → packages/core/src/status.ts
- `Kepala gudang dan Staf gudang` --references--> `GudangDash()`  [INFERRED]
  docs/AUDIT-PERAN.md → apps/web/src/components/PeranDashboard.tsx
- `Dokumen proyek (baca sebelum mengubah)` --references--> `requireRole()`  [INFERRED]
  CLAUDE.md → apps/web/src/lib/auth.ts
- `Matriks peran × halaman` --references--> `requireRole()`  [INFERRED]
  docs/MATRIKS-PERAN.md → apps/web/src/lib/auth.ts
- `Alur data` --references--> `requireRole()`  [INFERRED]
  docs/PETA-ARSITEKTUR.md → apps/web/src/lib/auth.ts

## Import Cycles
- None detected.

## Communities (146 total, 16 thin omitted)

### Community 0 - "CLAUDE.md"
Cohesion: 0.25
Nodes (7): Agen desain UI/UX, Dokumen proyek (baca sebelum mengubah), graphify, Poles tampilan lebih terang (arahan pemilik, Des 2026), Skill Taste (design-taste-frontend), Skill UI/UX Pro Max, Tema Malam Kamil (arahan pemilik, 23 Nov 2026)

### Community 1 - "FollowupCard.tsx"
Cohesion: 0.22
Nodes (14): tandaiDihubungi(), FollowupCard(), FOLLOWUP_LABEL, FollowupItem, FollowupKind, followupLink(), followupMessage(), rp() (+6 more)

### Community 2 - "alokasi/page.tsx"
Cohesion: 0.07
Nodes (54): metadata, PksSiap, Row, SUMBER, metadata, Alokasi(), metadata, Baris (+46 more)

### Community 3 - "pusat.ts"
Cohesion: 0.08
Nodes (30): Aksi, AKUN, ARUS, BAYARTUJ, CARI, CODM, DARIDEPO, DIHUBUNGI (+22 more)

### Community 4 - "tagihan/[id]/page.tsx"
Cohesion: 0.16
Nodes (21): Detail, metadata, STATUS, TagihanDetail(), LABEL, metadata, Row, TABS (+13 more)

### Community 5 - "(publik)/[slug]/page.tsx"
Cohesion: 0.11
Nodes (41): dynamicParams, find(), generateMetadata(), generateStaticParams(), revalidate, RoutePage(), WilayahPage(), faqLd() (+33 more)

### Community 6 - "flow.cjs"
Cohesion: 0.18
Nodes (11): act(), { chromium }, ctxFor(), invoiceKasir(), login(), noOverflow(), ok(), pilihTujuan() (+3 more)

### Community 7 - "seed.ts"
Cohesion: 0.16
Nodes (15): Place, Repo, RouteService, ShipmentRecord, TrackEvent, buildEvents(), DEMO_SHIPMENTS, ev() (+7 more)

### Community 8 - "preview.py"
Cohesion: 0.09
Nodes (19): _button_outline_text_color(), _contrast_ratio(), _derive_dark_palette(), _palette_is_dark(), _relative_luminance(), resolve_preview_locale(), safe_slug(), _select_palette_for_mode() (+11 more)

### Community 9 - "lib/seo.ts"
Cohesion: 0.18
Nodes (19): Kontak(), metadata, KOMITMEN, metadata, Tentang(), AngkaHitung(), PATH, Sosmed() (+11 more)

### Community 10 - "next"
Cohesion: 0.15
Nodes (10): metadata, aksiCatatanDepo(), catatBarangLangsung(), metadata, metadata, Catatan, CatatanDepoKartu(), PILL (+2 more)

### Community 11 - "konten/actions.ts"
Cohesion: 0.08
Nodes (36): geserKonten(), hapusKonten(), Hasil, muatBawaan(), segar(), simpanKonten(), metadata, BuktiShowcase() (+28 more)

### Community 12 - "Icon.tsx"
Cohesion: 0.15
Nodes (11): Hari, metadata, HppOtomatis(), P, RingkasanHari, RuteFilter(), RuteItem, PERAN_PUSAT (+3 more)

### Community 13 - "Naskah Narasi: Alur Kerja Kamil Logistik Express"
Cohesion: 0.13
Nodes (14): Bagian 01: Alur Resi Kamil Logistik Express, Bagian 02: Peta Besar, Bagian 03: Sebelum Resi Terbit, Bagian 04: Kasir Menerbitkan Resi, Bagian 05: Gudang Asal, Bagian 06: Urusan Uang, Bagian 07: Manifest dan Keberangkatan, Bagian 08: Perjalanan dan Tiba (+6 more)

### Community 14 - "manifest/[id]/page.tsx"
Cohesion: 0.10
Nodes (38): catatSelisih(), tutupSelisih(), back(), berangkatManifest(), bongkarSemuaLengkap(), buatManifest(), bukaSegel(), hapusManifest() (+30 more)

### Community 15 - "karyawan/actions.ts"
Cohesion: 0.16
Nodes (20): HasilKaryawan, koreksiAbsen(), OFFSET, resetPin(), resetWajah(), segarkan(), simpanCabang(), simpanKaryawan() (+12 more)

### Community 16 - "panduan.tsx"
Cohesion: 0.07
Nodes (33): GET(), revalidate, GET(), revalidate, Hub(), metadata, revalidate, Jadwal() (+25 more)

### Community 17 - "kehadiran/page.tsx"
Cohesion: 0.24
Nodes (11): Cab, dynamic, fmtMenit(), Hari, Kehadiran(), metadata, ok(), Peg (+3 more)

### Community 18 - "tariff.ts"
Cohesion: 0.14
Nodes (15): DEMO_ROUTES, applyRounding(), assertPositiveFinite(), calculateTariff(), DEFAULT_VOLUMETRIC_DIVISOR, Dimensions, PieceInput, PricingBasis (+7 more)

### Community 19 - "auth.ts"
Cohesion: 0.13
Nodes (20): angka(), daftarKorporat(), hapusTarifKhusus(), portalAksi(), simpanArgs(), simpanTarifKhusus(), ubahBasisTagih(), ubahKorporat() (+12 more)

### Community 20 - "steps"
Cohesion: 0.11
Nodes (17): SITE_URL, jobs, uji, name, on, pull_request, push, branches (+9 more)

### Community 21 - "brand.ts"
Cohesion: 0.09
Nodes (23): keluar(), ganti(), GET(), dynamic, Masuk, masukGoogle(), metadata, PESAN (+15 more)

### Community 22 - "publicView.ts"
Cohesion: 0.16
Nodes (14): Proses(), ICON, ResiStepper(), SHORT, SHORT_MODA, maskName(), MODA_KATA, PUBLIC_STEPS (+6 more)

### Community 23 - "alokasi/page.tsx"
Cohesion: 0.27
Nodes (27): angka(), balik(), buatLinkVendor(), cabutLinkVendor(), daftarSJ(), desimal(), flag(), go() (+19 more)

### Community 24 - "ongkir/page.tsx"
Cohesion: 0.10
Nodes (14): POST(), metadata, Ongkir(), Calculator(), hitung(), emptyItem(), Item, num() (+6 more)

### Community 25 - "input-absen/page.tsx"
Cohesion: 0.22
Nodes (8): inputAbsen(), waktuOk(), Cab, dynamic, Hari, metadata, SUMBER, wita()

### Community 26 - "chat.ts"
Cohesion: 0.07
Nodes (45): Lacak(), metadata, KodeResi(), PemindaiPublik(), ResiForm(), BULAN, CaraMasuk, explainResi() (+37 more)

### Community 27 - "Panduan untuk Pak Kamil (cukup lewat HP)"
Cohesion: 0.12
Nodes (15): Animasi proses, Aplikasi petugas (alamat: `/masuk`), Bagaimana sistem ini dijalankan, Cara minta perubahan (selalu lewat chat dengan Claude), Dashboard Pemilik (hanya memantau), Hal yang perlu diketahui, Invoice dan pembayaran, Lowongan kerja, konten website, dan akun baru (+7 more)

### Community 28 - "PeranDashboard.tsx"
Cohesion: 0.05
Nodes (72): Fin, Keuangan(), metadata, Beranda(), KendalaBadge(), Pratinjau(), sample(), Pratinjau() (+64 more)

### Community 29 - "Login dengan Gmail (Google)"
Cohesion: 0.25
Nodes (7): 1. Buat kunci di Google Cloud, 2. Aktifkan di Supabase, 3. Alamat kembali, 4. Matikan pendaftaran bebas (penting), 5. Nyalakan tombol, Cara pakai, Login dengan Gmail (Google)

### Community 30 - "resi/[id]/page.tsx"
Cohesion: 0.05
Nodes (41): back(), buatResi(), catatTerima(), lanjut(), modaTersedia(), num(), periksa(), serahkan() (+33 more)

### Community 31 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, incremental, isolatedModules, jsx, lib, paths, plugins (+4 more)

### Community 32 - "Kamil Logistik Express"
Cohesion: 0.17
Nodes (11): Berikutnya, Catatan data (perlu konfirmasi Fase 0), Fitur inti, Fitur tambahan (migrasi 014-018), Identitas visual (dari materi promosi), Kamil Logistik Express, Keamanan dan uji penetrasi, Pricelist dan data (+3 more)

### Community 33 - "alokasi/page.tsx"
Cohesion: 0.13
Nodes (14): Dok, KIR, LANJUT, LinkV, metadata, MODA, Riwayat, JENIS (+6 more)

### Community 34 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noEmit, noUncheckedIndexedAccess, resolveJsonModule, skipLibCheck (+2 more)

### Community 35 - "core.py"
Cohesion: 0.05
Nodes (33): BM25, _contains_phrase(), detect_domain(), _domain_keywords(), _exact_match_diagnostic(), _exact_row_identity(), _exact_stack_identifier(), _file_signature() (+25 more)

### Community 36 - "JemputKartu.tsx"
Cohesion: 0.22
Nodes (13): batalTugasJemput(), catatJemput(), jejakJemput(), ST, tugaskanJemput(), ubahJemput(), metadata, Jemput (+5 more)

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
Cohesion: 0.13
Nodes (44): QrAbsen(), TinjauAbsen(), ArmadaHalaman(), Arus(), CalonMitra(), DariDepo(), DepoLangsung(), DepoMasuk() (+36 more)

### Community 49 - "validate_data.py"
Cohesion: 0.09
Nodes (38): _catalog_date(), _check_app_interface_contract(), _check_catalog_contract(), _check_catalog_summary(), _check_chart_contract(), _check_color_contract(), _check_core_data_contract(), _check_file() (+30 more)

### Community 52 - "Peta 25 fitur untuk tiap akun"
Cohesion: 0.13
Nodes (14): 1. Pemilik (hanya memantau), 2. Kepala gudang (Manajer), 3. Kasir (mitra), 4. Kurir, 5. Staf gudang, 6. Sopir kontainer, 7. HRD, 8. Admin konten (+6 more)

### Community 53 - "waNumber"
Cohesion: 0.13
Nodes (20): ST, ubahCalonMitra(), laporTugasJemput(), ST, ubahKlaim(), usulKlaim(), metadata, CalonMitra (+12 more)

### Community 54 - "KondisiForm.tsx"
Cohesion: 0.20
Nodes (9): kecilkan(), KONDISI, tambah(), Inspection, InspectionStage, isProblem(), KEMASAN_LABEL, KONDISI_LABEL (+1 more)

### Community 55 - "Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik"
Cohesion: 0.10
Nodes (20): 0. Ringkasan untuk rapat (1 halaman), 10. Keputusan yang dibutuhkan dari tim, 11. Yang belum saya verifikasi dari kode, 1. Peran dan jobdesk MV, 2.1 Atribut wajib tiap pengiriman, 2.2 Masalah yang ditemukan di kode saat ini, 2.3 Matriks akses modul MV, 2.4 Penjualan per cabang: terkelompok dan filter pintar (+12 more)

### Community 57 - "Baru"
Cohesion: 0.18
Nodes (9): cariLangganan(), Langganan, Baru(), CaraMasukField(), MetodeBayar(), PelangganField(), PengirimLangganan(), RincianBarang() (+1 more)

### Community 58 - "(publik)/page.tsx"
Cohesion: 0.18
Nodes (21): Home(), JANGKAUAN, KIRIM, LANGKAH, LAYANAN, metadata, revalidate, USP (+13 more)

### Community 59 - "laporan/page.tsx"
Cohesion: 0.25
Nodes (13): akhirBulan(), awalBulan(), bulanIni(), EKSPOR, geser(), iso(), Laporan, LaporanPemilik() (+5 more)

### Community 60 - "staffRpc"
Cohesion: 0.08
Nodes (23): GET(), aturHubTransit(), aturTempo(), batalkanBayar(), buatPetugas(), catatBayar(), flag(), go() (+15 more)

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
Cohesion: 0.22
Nodes (12): FotoBanding, fotoBanding(), HasilTinjau, putuskanTinjau(), resetWajah(), dynamic, metadata, STATUS (+4 more)

### Community 66 - "Analisis kekurangan aplikasi (November 2026)"
Cohesion: 0.50
Nodes (3): Analisis kekurangan aplikasi (November 2026), Prioritas berikutnya, Sudah ditutup di putaran ini

### Community 68 - "auth.ts"
Cohesion: 0.06
Nodes (29): Armada, metadata, metadata, METODE, Row, metadata, Man, metadata (+21 more)

### Community 69 - "StaffShell.tsx"
Cohesion: 0.12
Nodes (20): Ctx, NavIndukProvider(), useNavInduk(), Sidebar(), Tab, StaffHeader(), Me, StaffShell() (+12 more)

### Community 70 - "web/package.json"
Cohesion: 0.21
Nodes (12): devDependencies, @types/node@^22, @types/react@^19, @types/react-dom@^19, typescript@^5.6.0, typescript, name, private (+4 more)

### Community 71 - "brand.ts"
Cohesion: 0.11
Nodes (25): BeratVolumetrik(), FAQ, metadata, Jemput(), metadata, metadata, Privasi(), Klaim() (+17 more)

### Community 72 - "tanda-terima/[id]/page.tsx"
Cohesion: 0.18
Nodes (10): B, BeritaAcara(), dynamic, metadata, CetakManifest(), dynamic, metadata, TandaTerima() (+2 more)

### Community 73 - "tanggalWaktu"
Cohesion: 0.11
Nodes (31): BayarTujuan(), Cod(), HapusResiPage(), PilihSemua(), Kas(), KorporatDetail(), Korporat(), KorporatFields() (+23 more)

### Community 74 - "timbang/page.tsx"
Cohesion: 0.24
Nodes (9): cariBarangTimbang(), num(), timbangBarang(), dynamic, Info, metadata, angka(), fmt() (+1 more)

### Community 75 - "DesignSystemGenerator"
Cohesion: 0.11
Nodes (4): DesignSystemGenerator, _filter_anti_patterns_for_mode(), _resolve_dial(), apply_decision_rules()

### Community 76 - "LamarForm.tsx"
Cohesion: 0.08
Nodes (28): JemputHasil, kirimJemput(), s(), kirimLamaran(), LamarHasil, s(), kirimKlaim(), KlaimHasil (+20 more)

### Community 77 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, bwip-js@^4.11.4, @kamil/core@*, next@^15.1.0, react@^19.0.0, react-dom@^19.0.0, @supabase/supabase-js@^2.119.0, @zxing/browser@^0.2.1 (+4 more)

### Community 78 - "index.ts"
Cohesion: 0.16
Nodes (15): Karir(), metadata, LANGKAH, MANFAAT, metadata, Mitra(), Buka, LamarCtx (+7 more)

### Community 79 - "cod/page.tsx"
Cohesion: 0.52
Nodes (5): catatCod(), go(), konfirmasiCod(), num(), tolakCod()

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
Cohesion: 0.08
Nodes (35): Cari(), Hit, Man, metadata, iso(), Komisi(), metadata, Row (+27 more)

### Community 85 - "lib/repo.ts"
Cohesion: 0.11
Nodes (27): GET(), ASAL_HARGA, AsalHarga, Baris, cariHarga(), cariHargaBalik(), CATATAN_BALIK, CATATAN_KELOMPOK (+19 more)

### Community 86 - "vendor/[token]/page.tsx"
Cohesion: 0.10
Nodes (20): kirimNilai(), NilaiHasil, dynamic, P, Track(), kirimVendor(), dynamic, Info (+12 more)

### Community 87 - "ref_playwright"
Cohesion: 0.25
Nodes (3): { chromium }, { chromium, devices }, PAGES

### Community 88 - "core/package.json"
Cohesion: 0.13
Nodes (16): dependencies, zod@^3.23.0, devDependencies, typescript@^5.6.0, vitest@^2.1.0, typescript, main, name (+8 more)

### Community 89 - "Pemindai.tsx"
Cohesion: 0.18
Nodes (7): @zxing/library@^0.23.0, bunyi(), HasilCari, HINTS, Pemindai(), Props, @zxing/library

### Community 90 - "pegawai/page.tsx"
Cohesion: 0.07
Nodes (39): ke(), ubahProfil(), Akun(), hpTampil(), inisial(), metadata, Profil, tgl() (+31 more)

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

### Community 97 - "SJDaftar.tsx"
Cohesion: 0.39
Nodes (6): FotoDokumen(), Hasil, keJpeg(), posisi(), sisa(), tgl()

### Community 98 - "arus/page.tsx"
Cohesion: 0.08
Nodes (15): IKON_FASE, metadata, MODA, MODA_KEY, Param, PERAN_ARUS, Row, TUGAS (+7 more)

### Community 99 - "harga-publik/page.tsx"
Cohesion: 0.30
Nodes (8): back(), segarkan(), simpanCatatan(), simpanHarga(), tambahHarga(), ASAL, Baris, metadata

### Community 100 - "server.ts"
Cohesion: 0.08
Nodes (21): metadata, metadata, Row, ST, C, dynamic, metadata, ZONA (+13 more)

### Community 101 - "ringkasan/page.tsx"
Cohesion: 0.11
Nodes (20): Catatan(), metadata, NAMA, Row, dynamic, Lane, LANE_LABEL, metadata (+12 more)

### Community 102 - "audit-tampilan.cjs"
Cohesion: 0.29
Nodes (5): AKUN, { chromium }, fs, PILIH, VP

### Community 103 - "status.ts"
Cohesion: 0.11
Nodes (28): Aksi, aksiBerikut(), ArahArus, arahArus(), BarisArus, FASE_KELUAR, FASE_MASUK, FaseArus (+20 more)

### Community 105 - "karir.ts"
Cohesion: 0.18
Nodes (11): HRD_WA, HRD_WA_TAMPIL, KELOMPOK_POSISI, LABEL_STATUS_LAMARAN, pesanKeHrd(), pesanKePelamar(), Posisi, POSISI (+3 more)

### Community 106 - "laporan.cjs"
Cohesion: 0.38
Nodes (6): { chromium }, data, esc(), fs, img(), sections

### Community 107 - "package.json"
Cohesion: 0.15
Nodes (13): devDependencies, pg@^8.23.1, name, private, scripts, build, dev, e2e (+5 more)

### Community 108 - "panduan-lanjutan.tsx"
Cohesion: 0.29
Nodes (6): DATA_A, ARTIKEL_LANJUTAN, DATA_B, Bagian, Data, LAYANAN

### Community 109 - "BiayaManifest.tsx"
Cohesion: 0.39
Nodes (6): hapusBiaya(), selesai(), tambahBiaya(), tujuan(), Biaya, JENIS_BIAYA

### Community 111 - "hapus-resi/page.tsx"
Cohesion: 0.33
Nodes (4): hapusResi(), Baris, metadata, STATUS

### Community 112 - "app/baru/page.tsx"
Cohesion: 0.17
Nodes (12): back(), batalkanResi(), FIELD, ubahResi(), D, NAMA, Rev, Area (+4 more)

### Community 113 - "vitest"
Cohesion: 0.08
Nodes (5): deps, repo, base, routesJson, vitest

### Community 114 - "Keputusan bisnis dan utang teknis"
Cohesion: 0.33
Nodes (5): Gagasan yang disetujui untuk dipertimbangkan (belum dikerjakan), Keputusan bisnis dan utang teknis, Keputusan yang berlaku, Selesai (Des 2026), Utang teknis dan hal yang belum selesai

### Community 115 - "BackLink.tsx"
Cohesion: 0.10
Nodes (20): Masuk, metadata, dynamic, M, metadata, dynamic, M, metadata (+12 more)

### Community 116 - "index.ts"
Cohesion: 0.13
Nodes (19): dynamic, POST(), GET(), alt, contentType, dynamic, Og(), size (+11 more)

### Community 117 - "src/app/layout.tsx"
Cohesion: 0.14
Nodes (18): metadata, RootLayout(), viewport, CariPilih(), ambil(), buka(), pasang(), pasangChip() (+10 more)

### Community 118 - "kehadiran/[id]/page.tsx"
Cohesion: 0.36
Nodes (7): D, dynamic, fmt(), KehadiranPegawai(), metadata, ok(), tgl()

### Community 119 - "audit-semua-peran.cjs"
Cohesion: 0.17
Nodes (8): AKUN, { chromium, devices }, fs, PUBLIK, TAUTAN, bwip, { chromium }, fs

### Community 120 - "_resolve_color_mode"
Cohesion: 0.33
Nodes (3): _query_wants_dark(), _resolve_color_mode(), _style_is_dark_primary()

### Community 121 - "koreksi/page.tsx"
Cohesion: 0.38
Nodes (5): ke(), koreksiStatus(), dynamic, metadata, STATUS

### Community 123 - "qr/page.tsx"
Cohesion: 0.40
Nodes (4): gantiQr(), Cabang, dynamic, metadata

### Community 124 - "PublikLayout"
Cohesion: 0.18
Nodes (8): PublikLayout(), AutoLabel(), Gerak(), GoogleTag(), Window, PolesUI(), rapikan(), SiteNav()

### Community 126 - "kas/page.tsx"
Cohesion: 0.23
Nodes (11): cocokkan(), cocokkanKas(), go(), num(), selisihKas(), tutupKas(), metadata, PILL (+3 more)

### Community 127 - "rekrutmen/page.tsx"
Cohesion: 0.16
Nodes (8): metadata, aturPosisi(), D, lama(), metadata, WARNA, Lamaran, PosisiBaris()

### Community 128 - "middleware.ts"
Cohesion: 0.40
Nodes (3): @supabase/ssr@^0.6.1, config, @supabase/ssr

### Community 129 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, start, typecheck

### Community 130 - "sortir/page.tsx"
Cohesion: 0.40
Nodes (4): dynamic, metadata, R, Sortir()

### Community 131 - "Peta arsitektur"
Cohesion: 0.29
Nodes (6): Gambaran besar, Peta arsitektur, Peta folder, Tabel penting, Tampilan, Variabel lingkungan

### Community 135 - "fake-supabase.mjs"
Cohesion: 0.18
Nodes (6): b64(), here, jwt(), pool, session(), userJson()

### Community 137 - "JenisKiriman.tsx"
Cohesion: 0.38
Nodes (5): DataKendaraan(), V, JenisKiriman(), Kat, PILIHAN

### Community 138 - "alur-kasir-keuangan.cjs"
Cohesion: 0.18
Nodes (8): asUser(), { chromium }, DB, { execFileSync }, fs, ok(), sepat(), sql()

### Community 139 - "app/app/layout.tsx"
Cohesion: 0.50
Nodes (4): AppLayout(), dynamic, metadata, getPending

### Community 140 - "waLink"
Cohesion: 0.13
Nodes (20): LayananIndex(), metadata, generateMetadata(), LayananHalaman(), Aksi, AWAL, ChatBot(), Pesan (+12 more)

### Community 141 - "staffText.ts"
Cohesion: 0.11
Nodes (22): buildInsights(), idr(), Insight, OwnerDashboard, percentChange(), rupiahRingkas(), ACTION_LABEL, CAN_CREATE_ORDER (+14 more)

### Community 146 - "InvoiceDocument.tsx"
Cohesion: 0.30
Nodes (8): Pratinjau(), dynamic, metadata, PublicInvoice(), InvoiceActions(), InvoiceDocument(), InvoiceView, STATUS

### Community 149 - "kehadiran/route.ts"
Cohesion: 0.83
Nodes (3): GET(), ok(), sel()

### Community 152 - "ekspor/[jenis]/route.ts"
Cohesion: 0.43
Nodes (5): GET(), KOLOM, sel(), tgl(), tglOk()

### Community 153 - "LamaranKartu.tsx"
Cohesion: 0.67
Nodes (4): hapusLamaran(), ubahLamaran(), LamaranKartu(), STATUS_LAMARAN

## Knowledge Gaps
- **10 isolated node(s):** `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1090 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `middleware.ts`, `FollowupCard.tsx`, `alokasi/page.tsx`, `sortir/page.tsx`, `tagihan/[id]/page.tsx`, `(publik)/[slug]/page.tsx`, `not-found.tsx`, `lib/seo.ts`, `konten/actions.ts`, `app/app/layout.tsx`, `Icon.tsx`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `panduan.tsx`, `kehadiran/page.tsx`, `InvoiceDocument.tsx`, `auth.ts`, `waLink`, `brand.ts`, `publicView.ts`, `alokasi/page.tsx`, `ongkir/page.tsx`, `input-absen/page.tsx`, `LamaranKartu.tsx`, `chat.ts`, `PeranDashboard.tsx`, `resi/[id]/page.tsx`, `alokasi/page.tsx`, `JemputKartu.tsx`, `Icon`, `waNumber`, `(publik)/page.tsx`, `laporan/page.tsx`, `staffRpc`, `AbsenForm.tsx`, `tinjau/page.tsx`, `auth.ts`, `StaffShell.tsx`, `web/package.json`, `brand.ts`, `tanda-terima/[id]/page.tsx`, `timbang/page.tsx`, `dependencies`, `index.ts`, `cod/page.tsx`, `halamanDari`, `vendor/[token]/page.tsx`, `pegawai/page.tsx`, `PanduanAwal.tsx`, `arus/page.tsx`, `harga-publik/page.tsx`, `server.ts`, `ringkasan/page.tsx`, `panduan-lanjutan.tsx`, `BiayaManifest.tsx`, `hapus-resi/page.tsx`, `app/baru/page.tsx`, `BackLink.tsx`, `index.ts`, `src/app/layout.tsx`, `kehadiran/[id]/page.tsx`, `koreksi/page.tsx`, `qr/page.tsx`, `PublikLayout`, `kas/page.tsx`, `rekrutmen/page.tsx`?**
  _High betweenness centrality (0.149) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `requireRole()` (e.g. with `Dokumen proyek (baca sebelum mengubah)` and `Matriks peran × halaman`) actually correct?**
  _`requireRole()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `alokasi/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06778846153846153 - nodes in this community are weakly interconnected._
- **Why does `staffRpc()` connect `staffRpc` to `FollowupCard.tsx`, `alokasi/page.tsx`, `sortir/page.tsx`, `tagihan/[id]/page.tsx`, `next`, `konten/actions.ts`, `Icon.tsx`, `app/app/layout.tsx`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `kehadiran/page.tsx`, `auth.ts`, `kehadiran/route.ts`, `brand.ts`, `alokasi/page.tsx`, `ekspor/[jenis]/route.ts`, `input-absen/page.tsx`, `LamaranKartu.tsx`, `PeranDashboard.tsx`, `resi/[id]/page.tsx`, `alokasi/page.tsx`, `JemputKartu.tsx`, `Icon`, `waNumber`, `Baru`, `laporan/page.tsx`, `tinjau/page.tsx`, `auth.ts`, `tanda-terima/[id]/page.tsx`, `tanggalWaktu`, `timbang/page.tsx`, `cod/page.tsx`, `halamanDari`, `pegawai/page.tsx`, `arus/page.tsx`, `harga-publik/page.tsx`, `server.ts`, `ringkasan/page.tsx`, `BiayaManifest.tsx`, `hapus-resi/page.tsx`, `app/baru/page.tsx`, `BackLink.tsx`, `kehadiran/[id]/page.tsx`, `koreksi/page.tsx`, `qr/page.tsx`, `kas/page.tsx`, `rekrutmen/page.tsx`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `pusat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07526881720430108 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Icon.tsx` to `FollowupCard.tsx`, `LoginForm.tsx`, `lib/seo.ts`, `next`, `konten/actions.ts`, `waLink`, `JenisKiriman.tsx`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `panduan.tsx`, `InvoiceDocument.tsx`, `brand.ts`, `publicView.ts`, `ongkir/page.tsx`, `LamaranKartu.tsx`, `chat.ts`, `PeranDashboard.tsx`, `resi/[id]/page.tsx`, `alokasi/page.tsx`, `JemputKartu.tsx`, `waNumber`, `KondisiForm.tsx`, `Baru`, `(publik)/page.tsx`, `AbsenForm.tsx`, `tinjau/page.tsx`, `StaffShell.tsx`, `web/package.json`, `brand.ts`, `tanggalWaktu`, `timbang/page.tsx`, `LamarForm.tsx`, `dependencies`, `index.ts`, `halamanDari`, `vendor/[token]/page.tsx`, `Pemindai.tsx`, `PanduanAwal.tsx`, `SJDaftar.tsx`, `server.ts`, `app/baru/page.tsx`, `BackLink.tsx`, `index.ts`, `src/app/layout.tsx`, `PublikLayout`, `rekrutmen/page.tsx`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._