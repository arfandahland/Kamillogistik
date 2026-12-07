# Graph Report - Kamillogistik  (2026-12-07)

## Corpus Check
- 1668 files · ~572,774 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 42 file(s) not represented in the graph (top: .csv 35, (none) 4, .example 1)

## Summary
- 2681 nodes · 6899 edges · 161 communities (144 shown, 17 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `aac3130a`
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
- HubDashboard.tsx
- lib/seo.ts
- preview.py
- konten/actions.ts
- timbang/page.tsx
- mv.ts
- manifest/[id]/page.tsx
- karyawan/actions.ts
- panduan.tsx
- kehadiran/page.tsx
- tariff.ts
- auth.ts
- steps
- brand.ts
- ResiStepper.tsx
- alokasi/page.tsx
- ongkir/page.tsx
- input-absen/page.tsx
- chat.ts
- Panduan untuk Pak Kamil (cukup lewat HP)
- OwnerDashboard.tsx
- Login dengan Gmail (Google)
- app/actions.ts
- compilerOptions
- Kamil Logistik Express
- getRoutePairs
- compilerOptions
- core.py
- berita-acara/page.tsx
- skenario.sh
- timing.sh
- Laporan uji keamanan dan kecepatan
- e2e/run.sh
- core/tsconfig.json
- test/run.sh
- Keputusan teknologi (dan alasannya)
- setup.sh
- Memuat
- PeranDashboard.tsx
- validate_data.py
- web/vercel.json
- Peta 25 fitur untuk tiap akun
- waNumber
- server.ts
- Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik
- vercel.json
- app/baru/page.tsx
- (publik)/page.tsx
- laporan/page.tsx
- admin-actions.ts
- skenario.cjs
- Per peran
- AbsenForm.tsx
- design_system.py
- arus.ts
- Analisis kekurangan aplikasi (November 2026)
- Icon.tsx
- StaffShell.tsx
- web/package.json
- brand.ts
- SubmitButton.tsx
- tanggalWaktu
- resi.test.ts
- DesignSystemGenerator
- Toast.tsx
- resi/[id]/page.tsx
- HitungVolume.tsx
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
- JemputKartu.tsx
- pegawai/page.tsx
- Runbook: menjalankan, menguji, memasang, memulihkan
- PanduanAwal.tsx
- Pre-Delivery Checklist (canonical — the only one)
- Quick Reference
- json
- ui-ux-designer.md
- StaffHome.tsx
- arus/page.tsx
- harga-publik/page.tsx
- hapus-resi/page.tsx
- ringkasan/page.tsx
- audit-tampilan.cjs
- status.ts
- sw.js
- karir.ts
- laporan.cjs
- CariPilih
- panduan-lanjutan.tsx
- BiayaManifest.tsx
- Pemindai.tsx
- TabBar.tsx
- app/baru/page.tsx
- chat.test.ts
- Keputusan bisnis dan utang teknis
- resi/[id]/cetak/page.tsx
- index.ts
- src/app/layout.tsx
- Daftar.tsx
- audit-semua-peran.cjs
- _resolve_color_mode
- jemput/aksi.ts
- klaim/aksi.ts
- SJDaftar.tsx
- serah/page.tsx
- kas/page.tsx
- rekrutmen/page.tsx
- koreksi/page.tsx
- JenisKiriman.tsx
- pusat/page.tsx
- Peta arsitektur
- _flatten_tokens
- devDependencies
- followup.test.ts
- package.json
- cabang/page.tsx
- Icon
- alur-kasir-keuangan.cjs
- ManifestPindai.tsx
- next
- owner.ts
- LamarForm.tsx
- getMe
- resi/[id]/cetak/page.tsx
- fake-supabase.mjs
- InvoiceDocument.tsx
- laba-rugi/page.tsx
- bayar-tujuan/actions.ts
- kehadiran/route.ts
- SubmitButton.tsx
- Calculator.tsx
- ekspor/[jenis]/route.ts
- LamaranKartu.tsx
- app/mitra/page.tsx
- PengirimLangganan.tsx
- app/app/layout.tsx
- InvoiceForm.tsx
- NavInduk.tsx
- owner/page.tsx
- TabTopik.tsx

## God Nodes (most connected - your core abstractions)
1. `staffRpc()` - 240 edges
2. `next` - 198 edges
3. `Icon()` - 139 edges
4. `requireRole()` - 121 edges
5. `react` - 92 edges
6. `BackLink()` - 83 edges
7. `tanggalWaktu()` - 69 edges
8. `SubmitButton()` - 54 edges
9. `rupiah()` - 52 edges
10. `waLink()` - 49 edges

## Surprising Connections (you probably didn't know these)
- `Dokumen proyek (baca sebelum mengubah)` --references--> `requireRole()`  [INFERRED]
  CLAUDE.md → apps/web/src/lib/auth.ts
- `Kepala gudang dan Staf gudang` --references--> `GudangDash()`  [INFERRED]
  docs/AUDIT-PERAN.md → apps/web/src/components/PeranDashboard.tsx
- `1. Dua jalur masuk dan dua arah` --references--> `nextStatus()`  [INFERRED]
  docs/AUDIT-SPESIFIKASI.md → packages/core/src/status.ts
- `Matriks peran × halaman` --references--> `requireRole()`  [INFERRED]
  docs/MATRIKS-PERAN.md → apps/web/src/lib/auth.ts
- `Alur data` --references--> `requireRole()`  [INFERRED]
  docs/PETA-ARSITEKTUR.md → apps/web/src/lib/auth.ts

## Import Cycles
- None detected.

## Communities (161 total, 17 thin omitted)

### Community 0 - "CLAUDE.md"
Cohesion: 0.25
Nodes (7): Agen desain UI/UX, Dokumen proyek (baca sebelum mengubah), graphify, Poles tampilan lebih terang (arahan pemilik, Des 2026), Skill Taste (design-taste-frontend), Skill UI/UX Pro Max, Tema Malam Kamil (arahan pemilik, 23 Nov 2026)

### Community 1 - "FollowupCard.tsx"
Cohesion: 0.22
Nodes (14): tandaiDihubungi(), FollowupCard(), FOLLOWUP_LABEL, FollowupItem, FollowupKind, followupLink(), followupMessage(), rp() (+6 more)

### Community 2 - "alokasi/page.tsx"
Cohesion: 0.08
Nodes (42): metadata, PksSiap, Row, SUMBER, Alokasi(), Dok, KIR, LANJUT (+34 more)

### Community 3 - "pusat.ts"
Cohesion: 0.08
Nodes (27): Aksi, AKUN, ARUS, BAYARTUJ, CARI, CODM, DARIDEPO, DIHUBUNGI (+19 more)

### Community 4 - "tagihan/[id]/page.tsx"
Cohesion: 0.15
Nodes (19): Detail, metadata, STATUS, LABEL, metadata, Row, TABS, dynamic (+11 more)

### Community 5 - "(publik)/[slug]/page.tsx"
Cohesion: 0.11
Nodes (42): dynamicParams, find(), generateMetadata(), generateStaticParams(), revalidate, RoutePage(), WilayahPage(), faqLd() (+34 more)

### Community 6 - "flow.cjs"
Cohesion: 0.18
Nodes (11): act(), { chromium }, ctxFor(), invoiceKasir(), login(), noOverflow(), ok(), pilihTujuan() (+3 more)

### Community 7 - "seed.ts"
Cohesion: 0.12
Nodes (18): routes(), Place, Repo, RouteService, ShipmentRecord, TrackEvent, buildEvents(), DEMO_SHIPMENTS (+10 more)

### Community 8 - "HubDashboard.tsx"
Cohesion: 0.14
Nodes (10): Butir, metadata, Agenda, HubDashboard(), HubData, jam(), PERAN, STMAN (+2 more)

### Community 9 - "lib/seo.ts"
Cohesion: 0.18
Nodes (19): Kontak(), metadata, TABS, KOMITMEN, metadata, Tentang(), AngkaHitung(), PATH (+11 more)

### Community 10 - "preview.py"
Cohesion: 0.09
Nodes (19): _button_outline_text_color(), _contrast_ratio(), _derive_dark_palette(), _palette_is_dark(), _relative_luminance(), resolve_preview_locale(), safe_slug(), _select_palette_for_mode() (+11 more)

### Community 11 - "konten/actions.ts"
Cohesion: 0.08
Nodes (36): geserKonten(), hapusKonten(), Hasil, muatBawaan(), segar(), simpanKonten(), metadata, BuktiShowcase() (+28 more)

### Community 12 - "timbang/page.tsx"
Cohesion: 0.24
Nodes (9): cariBarangTimbang(), num(), timbangBarang(), dynamic, Info, metadata, angka(), fmt() (+1 more)

### Community 13 - "mv.ts"
Cohesion: 0.09
Nodes (28): metadata, metadata, dynamic, metadata, TT, metadata, Unggahan, JENIS (+20 more)

### Community 14 - "manifest/[id]/page.tsx"
Cohesion: 0.08
Nodes (44): metadata, aksiCatatanDepo(), catatBarangLangsung(), catatSelisih(), tutupSelisih(), metadata, back(), berangkatManifest() (+36 more)

### Community 15 - "karyawan/actions.ts"
Cohesion: 0.18
Nodes (17): HasilKaryawan, koreksiAbsen(), OFFSET, resetPin(), segarkan(), simpanCabang(), simpanKaryawan(), ubahAktif() (+9 more)

### Community 16 - "panduan.tsx"
Cohesion: 0.08
Nodes (33): GET(), revalidate, GET(), revalidate, metadata, generateMetadata(), LayananHalaman(), metadata (+25 more)

### Community 17 - "kehadiran/page.tsx"
Cohesion: 0.24
Nodes (11): Cab, dynamic, fmtMenit(), Hari, Kehadiran(), metadata, ok(), Peg (+3 more)

### Community 18 - "tariff.ts"
Cohesion: 0.13
Nodes (14): DEMO_ROUTES, applyRounding(), assertPositiveFinite(), calculateTariff(), DEFAULT_VOLUMETRIC_DIVISOR, Dimensions, PieceInput, RoundingMode (+6 more)

### Community 19 - "auth.ts"
Cohesion: 0.18
Nodes (15): angka(), daftarKorporat(), hapusTarifKhusus(), portalAksi(), simpanArgs(), simpanTarifKhusus(), ubahBasisTagih(), ubahKorporat() (+7 more)

### Community 20 - "steps"
Cohesion: 0.11
Nodes (17): SITE_URL, jobs, uji, name, on, pull_request, push, branches (+9 more)

### Community 21 - "brand.ts"
Cohesion: 0.10
Nodes (18): dynamic, Masuk, masukGoogle(), metadata, PESAN, LoginHelp(), Opsi, OPSI (+10 more)

### Community 22 - "ResiStepper.tsx"
Cohesion: 0.17
Nodes (14): Proses(), ICON, ResiStepper(), SHORT, SHORT_MODA, maskName(), MODA_KATA, PUBLIC_STEPS (+6 more)

### Community 23 - "alokasi/page.tsx"
Cohesion: 0.26
Nodes (29): GET(), angka(), balik(), buatLinkVendor(), cabutLinkVendor(), daftarSJ(), desimal(), flag() (+21 more)

### Community 24 - "ongkir/page.tsx"
Cohesion: 0.12
Nodes (9): POST(), metadata, Ongkir(), ASAL, Baris, Catatan, muatDaftarHarga(), cached (+1 more)

### Community 25 - "input-absen/page.tsx"
Cohesion: 0.22
Nodes (8): inputAbsen(), waktuOk(), Cab, dynamic, Hari, metadata, SUMBER, wita()

### Community 26 - "chat.ts"
Cohesion: 0.08
Nodes (41): KodeResi(), BULAN, CaraMasuk, explainResi(), formatResi(), isManifestCode(), isValidResi(), MANIFEST_STATUS_LABEL (+33 more)

### Community 27 - "Panduan untuk Pak Kamil (cukup lewat HP)"
Cohesion: 0.12
Nodes (15): Animasi proses, Aplikasi petugas (alamat: `/masuk`), Bagaimana sistem ini dijalankan, Cara minta perubahan (selalu lewat chat dengan Claude), Dashboard Pemilik (hanya memantau), Hal yang perlu diketahui, Invoice dan pembayaran, Lowongan kerja, konten website, dan akun baru (+7 more)

### Community 28 - "OwnerDashboard.tsx"
Cohesion: 0.12
Nodes (25): Fin, metadata, AreaChart(), BarChart(), BULAN, CountUp(), Donut(), HBars() (+17 more)

### Community 29 - "Login dengan Gmail (Google)"
Cohesion: 0.25
Nodes (7): 1. Buat kunci di Google Cloud, 2. Aktifkan di Supabase, 3. Alamat kembali, 4. Matikan pendaftaran bebas (penting), 5. Nyalakan tombol, Cara pakai, Login dengan Gmail (Google)

### Community 30 - "app/actions.ts"
Cohesion: 0.24
Nodes (15): back(), buatResi(), catatTerima(), lanjut(), num(), periksa(), serahkan(), terbitkanInvoice() (+7 more)

### Community 31 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, incremental, isolatedModules, jsx, lib, paths, plugins (+4 more)

### Community 32 - "Kamil Logistik Express"
Cohesion: 0.17
Nodes (11): Berikutnya, Catatan data (perlu konfirmasi Fase 0), Fitur inti, Fitur tambahan (migrasi 014-018), Identitas visual (dari materi promosi), Kamil Logistik Express, Keamanan dan uji penetrasi, Pricelist dan data (+3 more)

### Community 33 - "getRoutePairs"
Cohesion: 0.16
Nodes (10): metadata, revalidate, alt, contentType, Og(), revalidate, size, RuteFilter() (+2 more)

### Community 34 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noEmit, noUncheckedIndexedAccess, resolveJsonModule, skipLibCheck (+2 more)

### Community 35 - "core.py"
Cohesion: 0.05
Nodes (33): BM25, _contains_phrase(), detect_domain(), _domain_keywords(), _exact_match_diagnostic(), _exact_row_identity(), _exact_stack_identifier(), _file_signature() (+25 more)

### Community 36 - "berita-acara/page.tsx"
Cohesion: 0.18
Nodes (8): B, dynamic, metadata, Baris, Ekspor, GET(), sel(), wkt()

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

### Community 48 - "PeranDashboard.tsx"
Cohesion: 0.20
Nodes (25): Beranda(), KendalaBadge(), Spark(), Angka(), DepoDash(), DepoData, GudangDash(), GudangData (+17 more)

### Community 49 - "validate_data.py"
Cohesion: 0.09
Nodes (38): _catalog_date(), _check_app_interface_contract(), _check_catalog_contract(), _check_catalog_summary(), _check_chart_contract(), _check_color_contract(), _check_core_data_contract(), _check_file() (+30 more)

### Community 52 - "Peta 25 fitur untuk tiap akun"
Cohesion: 0.13
Nodes (14): 1. Pemilik (hanya memantau), 2. Kepala gudang (Manajer), 3. Kasir (mitra), 4. Kurir, 5. Staf gudang, 6. Sopir kontainer, 7. HRD, 8. Admin konten (+6 more)

### Community 53 - "waNumber"
Cohesion: 0.11
Nodes (23): ST, ubahCalonMitra(), metadata, laporTugasJemput(), ST, ubahKlaim(), usulKlaim(), metadata (+15 more)

### Community 54 - "server.ts"
Cohesion: 0.10
Nodes (6): ganti(), metadata, GET(), COOKIE_SAFE, supabaseConfigured, supabaseServer()

### Community 55 - "Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik"
Cohesion: 0.10
Nodes (20): 0. Ringkasan untuk rapat (1 halaman), 10. Keputusan yang dibutuhkan dari tim, 11. Yang belum saya verifikasi dari kode, 1. Peran dan jobdesk MV, 2.1 Atribut wajib tiap pengiriman, 2.2 Masalah yang ditemukan di kode saat ini, 2.3 Matriks akses modul MV, 2.4 Penjualan per cabang: terkelompok dan filter pintar (+12 more)

### Community 57 - "app/baru/page.tsx"
Cohesion: 0.15
Nodes (8): modaTersedia(), metadata, MetodeBayar(), ModaField(), SEMUA, RincianBarang(), SuratJalanField(), Staff

### Community 58 - "(publik)/page.tsx"
Cohesion: 0.18
Nodes (21): Home(), JANGKAUAN, KIRIM, LANGKAH, LAYANAN, metadata, revalidate, USP (+13 more)

### Community 59 - "laporan/page.tsx"
Cohesion: 0.32
Nodes (11): akhirBulan(), awalBulan(), bulanIni(), EKSPOR, geser(), iso(), Laporan, LaporanPemilik() (+3 more)

### Community 60 - "admin-actions.ts"
Cohesion: 0.17
Nodes (19): aturHubTransit(), aturTempo(), batalkanBayar(), buatPetugas(), catatBayar(), flag(), go(), hardcopyDiterima() (+11 more)

### Community 61 - "skenario.cjs"
Cohesion: 0.23
Nodes (11): act(), { chromium }, direction(), fs, login(), ok(), periksaDulu(), pick() (+3 more)

### Community 62 - "Per peran"
Cohesion: 0.12
Nodes (16): Admin Depo, Audit tugas dan fitur per akun (usulan, 7 Des 2026), CS/Sales, Finance, Hal lintas peran, HRD, Kasir, Kepala gudang dan Staf gudang (+8 more)

### Community 63 - "AbsenForm.tsx"
Cohesion: 0.25
Nodes (13): absenCatat(), absenPortal(), ajukanCuti(), cek(), HasilAbsen, HasilPortal, Absen(), dynamic (+5 more)

### Community 64 - "design_system.py"
Cohesion: 0.08
Nodes (17): build_design_tokens(), _css_font_family(), _detect_page_type(), format_markdown(), format_master_md(), format_page_override_md(), format_tokens_css(), format_tokens_dtcg() (+9 more)

### Community 65 - "arus.ts"
Cohesion: 0.23
Nodes (14): Aksi, aksiBerikut(), ArahArus, arahArus(), BarisArus, FASE_KELUAR, FASE_MASUK, FaseArus (+6 more)

### Community 66 - "Analisis kekurangan aplikasi (November 2026)"
Cohesion: 0.50
Nodes (3): Analisis kekurangan aplikasi (November 2026), Prioritas berikutnya, Sudah ditutup di putaran ini

### Community 68 - "Icon.tsx"
Cohesion: 0.11
Nodes (15): gantiQr(), dynamic, metadata, Man, metadata, Siap, dynamic, Lane (+7 more)

### Community 69 - "StaffShell.tsx"
Cohesion: 0.20
Nodes (14): Sidebar(), Tab, StaffHeader(), Me, StaffShell(), Tab, grupPusat(), PILAR_FINANCE (+6 more)

### Community 70 - "web/package.json"
Cohesion: 0.11
Nodes (21): dependencies, bwip-js@^4.11.4, @kamil/core@*, next@^15.1.0, react@^19.0.0, react-dom@^19.0.0, @supabase/ssr@^0.6.1, @supabase/supabase-js@^2.119.0 (+13 more)

### Community 71 - "brand.ts"
Cohesion: 0.09
Nodes (40): NotFound(), BeratVolumetrik(), FAQ, metadata, Hub(), Jadwal(), metadata, revalidate (+32 more)

### Community 72 - "SubmitButton.tsx"
Cohesion: 0.27
Nodes (8): back(), done(), laporKendala(), selesaikanKendala(), kecilkan(), tambah(), Issue, JENIS

### Community 73 - "tanggalWaktu"
Cohesion: 0.07
Nodes (39): Cod(), DepoMasuk(), Masuk, metadata, HapusResiPage(), ManifestDetail(), ManifestUdara(), BankForm() (+31 more)

### Community 75 - "DesignSystemGenerator"
Cohesion: 0.11
Nodes (4): DesignSystemGenerator, _filter_anti_patterns_for_mode(), _resolve_dial(), apply_decision_rules()

### Community 76 - "Toast.tsx"
Cohesion: 0.18
Nodes (11): JENIS, kirimCalonMitra(), MitraHasil, s(), MitraForm(), TargetForm(), Api, Ctx (+3 more)

### Community 77 - "resi/[id]/page.tsx"
Cohesion: 0.13
Nodes (4): Detail, METODE_BAYAR, PayInfo, Pod

### Community 78 - "HitungVolume.tsx"
Cohesion: 0.60
Nodes (3): f(), HitungVolume(), n()

### Community 79 - "cod/page.tsx"
Cohesion: 0.27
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
Cohesion: 0.08
Nodes (35): Arus(), Cari(), Hit, Man, metadata, iso(), Komisi(), metadata (+27 more)

### Community 85 - "lib/repo.ts"
Cohesion: 0.13
Nodes (23): ASAL_HARGA, AsalHarga, Baris, cariHarga(), cariHargaBalik(), CATATAN_BALIK, CATATAN_KELOMPOK, DAFTAR_HARGA (+15 more)

### Community 86 - "vendor/[token]/page.tsx"
Cohesion: 0.15
Nodes (13): kirimNilai(), NilaiHasil, kirimVendor(), dynamic, Info, metadata, MODA, Vendor() (+5 more)

### Community 87 - "ref_playwright"
Cohesion: 0.25
Nodes (3): { chromium }, { chromium, devices }, PAGES

### Community 88 - "core/package.json"
Cohesion: 0.13
Nodes (16): dependencies, zod@^3.23.0, devDependencies, typescript@^5.6.0, vitest@^2.1.0, typescript, main, name (+8 more)

### Community 89 - "JemputKartu.tsx"
Cohesion: 0.18
Nodes (15): Armada, metadata, batalTugasJemput(), catatJemput(), jejakJemput(), ST, tugaskanJemput(), ubahJemput() (+7 more)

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

### Community 97 - "StaffHome.tsx"
Cohesion: 0.17
Nodes (13): Pratinjau(), ArahKartu(), ArahLencana(), Posisi, POSISI_META, URUT, Pending, Row (+5 more)

### Community 98 - "arus/page.tsx"
Cohesion: 0.13
Nodes (8): IKON_FASE, metadata, MODA, MODA_KEY, Param, PERAN_ARUS, Row, TUGAS

### Community 99 - "harga-publik/page.tsx"
Cohesion: 0.30
Nodes (8): back(), segarkan(), simpanCatatan(), simpanHarga(), tambahHarga(), ASAL, Baris, metadata

### Community 100 - "hapus-resi/page.tsx"
Cohesion: 0.25
Nodes (5): hapusResi(), Baris, metadata, STATUS, PilihSemua()

### Community 101 - "ringkasan/page.tsx"
Cohesion: 0.16
Nodes (16): Catatan(), metadata, NAMA, Row, Peta(), Day, Delta(), dynamic (+8 more)

### Community 102 - "audit-tampilan.cjs"
Cohesion: 0.17
Nodes (8): AKUN, { chromium }, fs, PILIH, VP, bwip, { chromium }, fs

### Community 103 - "status.ts"
Cohesion: 0.09
Nodes (29): ACTION_LABEL, CAN_CREATE_ORDER, CAN_PRINT_LABEL, NextAction, nextAction(), OWNER_ROLE, OWNER_VIEW, PERAN_BARU (+21 more)

### Community 105 - "karir.ts"
Cohesion: 0.18
Nodes (11): HRD_WA, HRD_WA_TAMPIL, KELOMPOK_POSISI, LABEL_STATUS_LAMARAN, pesanKeHrd(), pesanKePelamar(), Posisi, POSISI (+3 more)

### Community 106 - "laporan.cjs"
Cohesion: 0.38
Nodes (6): { chromium }, data, esc(), fs, img(), sections

### Community 107 - "CariPilih"
Cohesion: 0.40
Nodes (9): CariPilih(), ambil(), buka(), pasang(), pasangChip(), pindai(), sinkron(), Item (+1 more)

### Community 108 - "panduan-lanjutan.tsx"
Cohesion: 0.29
Nodes (6): DATA_A, ARTIKEL_LANJUTAN, DATA_B, Bagian, Data, LAYANAN

### Community 109 - "BiayaManifest.tsx"
Cohesion: 0.39
Nodes (6): hapusBiaya(), selesai(), tambahBiaya(), tujuan(), Biaya, JENIS_BIAYA

### Community 110 - "Pemindai.tsx"
Cohesion: 0.18
Nodes (7): cariKode(), metadata, bunyi(), HasilCari, HINTS, Pemindai(), Props

### Community 111 - "TabBar.tsx"
Cohesion: 0.70
Nodes (4): DenganParam(), IsiTab(), Tab, TabBar()

### Community 112 - "app/baru/page.tsx"
Cohesion: 0.17
Nodes (12): back(), batalkanResi(), FIELD, ubahResi(), D, NAMA, Rev, Area (+4 more)

### Community 114 - "Keputusan bisnis dan utang teknis"
Cohesion: 0.33
Nodes (5): Gagasan yang disetujui untuk dipertimbangkan (belum dikerjakan), Keputusan bisnis dan utang teknis, Keputusan yang berlaku, Selesai (Des 2026), Utang teknis dan hal yang belum selesai

### Community 115 - "resi/[id]/cetak/page.tsx"
Cohesion: 0.20
Nodes (10): dynamic, M, metadata, dynamic, M, metadata, SuratJalan(), Cetak() (+2 more)

### Community 116 - "index.ts"
Cohesion: 0.08
Nodes (28): dynamic, POST(), GET(), GET(), alt, contentType, dynamic, Og() (+20 more)

### Community 117 - "src/app/layout.tsx"
Cohesion: 0.21
Nodes (10): metadata, RootLayout(), viewport, Bar(), NavProgress(), hariIni(), PromptEvent, PwaRegister() (+2 more)

### Community 118 - "Daftar.tsx"
Cohesion: 0.10
Nodes (19): metadata, Row, D, dynamic, fmt(), KehadiranPegawai(), metadata, ok() (+11 more)

### Community 119 - "audit-semua-peran.cjs"
Cohesion: 0.29
Nodes (5): AKUN, { chromium, devices }, fs, PUBLIK, TAUTAN

### Community 120 - "_resolve_color_mode"
Cohesion: 0.33
Nodes (3): _query_wants_dark(), _resolve_color_mode(), _style_is_dark_primary()

### Community 121 - "jemput/aksi.ts"
Cohesion: 0.50
Nodes (5): JemputHasil, kirimJemput(), s(), JemputForm(), LAYANAN_JEMPUT

### Community 123 - "klaim/aksi.ts"
Cohesion: 0.50
Nodes (5): kirimKlaim(), KlaimHasil, s(), KlaimForm(), JENIS_KLAIM

### Community 124 - "SJDaftar.tsx"
Cohesion: 0.24
Nodes (10): FormDokumen(), FotoDokumen(), Hasil, keJpeg(), posisi(), sisa(), SJDaftar(), tgl() (+2 more)

### Community 126 - "kas/page.tsx"
Cohesion: 0.23
Nodes (11): cocokkan(), cocokkanKas(), go(), num(), selisihKas(), tutupKas(), metadata, PILL (+3 more)

### Community 127 - "rekrutmen/page.tsx"
Cohesion: 0.16
Nodes (8): metadata, aturPosisi(), D, lama(), metadata, WARNA, Lamaran, PosisiBaris()

### Community 128 - "koreksi/page.tsx"
Cohesion: 0.32
Nodes (6): ke(), koreksiStatus(), dynamic, Koreksi(), metadata, STATUS

### Community 129 - "JenisKiriman.tsx"
Cohesion: 0.38
Nodes (5): DataKendaraan(), V, JenisKiriman(), Kat, PILIHAN

### Community 130 - "pusat/page.tsx"
Cohesion: 0.33
Nodes (5): Hari, metadata, RingkasanHari, PERAN_PUSAT, PusatItem

### Community 131 - "Peta arsitektur"
Cohesion: 0.25
Nodes (7): Alur data, Gambaran besar, Peta arsitektur, Peta folder, Tabel penting, Tampilan, Variabel lingkungan

### Community 133 - "devDependencies"
Cohesion: 0.13
Nodes (14): devDependencies, @types/node@^22, @types/react@^19, @types/react-dom@^19, typescript@^5.6.0, typescript, scripts, build (+6 more)

### Community 135 - "package.json"
Cohesion: 0.15
Nodes (13): devDependencies, pg@^8.23.1, name, private, scripts, build, dev, e2e (+5 more)

### Community 136 - "cabang/page.tsx"
Cohesion: 0.40
Nodes (4): C, dynamic, metadata, ZONA

### Community 137 - "Icon"
Cohesion: 0.10
Nodes (52): QrAbsen(), ArmadaHalaman(), BayarTujuan(), CalonMitra(), DariDepo(), DepoLangsung(), DepoMuat(), HargaPublik() (+44 more)

### Community 138 - "alur-kasir-keuangan.cjs"
Cohesion: 0.18
Nodes (8): asUser(), { chromium }, DB, { execFileSync }, fs, ok(), sepat(), sql()

### Community 139 - "ManifestPindai.tsx"
Cohesion: 0.29
Nodes (7): pindaiManifest(), Lacak(), metadata, ManifestPindai(), Pemindai, PemindaiPublik(), ResiForm()

### Community 140 - "next"
Cohesion: 0.08
Nodes (18): metadata, PublikLayout(), AutoLabel(), Aksi, AWAL, ChatBot(), Pesan, Gerak() (+10 more)

### Community 141 - "owner.ts"
Cohesion: 0.39
Nodes (6): buildInsights(), idr(), Insight, OwnerDashboard, percentChange(), rupiahRingkas()

### Community 142 - "LamarForm.tsx"
Cohesion: 0.23
Nodes (7): kirimLamaran(), LamarHasil, s(), bacaPdf(), kecilkan(), LamarForm(), pilihBerkas()

### Community 143 - "getMe"
Cohesion: 0.18
Nodes (8): Baru(), BaruManifest(), Sortir(), KINDS, metadata, TindakLanjut(), PelangganField(), getMe

### Community 144 - "resi/[id]/cetak/page.tsx"
Cohesion: 0.21
Nodes (8): D, dynamic, metadata, Label(), LabelData, LabelStudio(), Ukuran, UKURAN

### Community 145 - "fake-supabase.mjs"
Cohesion: 0.18
Nodes (6): b64(), here, jwt(), pool, session(), userJson()

### Community 146 - "InvoiceDocument.tsx"
Cohesion: 0.30
Nodes (8): Pratinjau(), dynamic, metadata, PublicInvoice(), InvoiceActions(), InvoiceDocument(), InvoiceView, STATUS

### Community 147 - "laba-rugi/page.tsx"
Cohesion: 0.32
Nodes (7): Grup, LabaRugi(), Lap, metadata, MODA, tglOk(), wita()

### Community 148 - "bayar-tujuan/actions.ts"
Cohesion: 0.31
Nodes (7): go(), kasirCatatBayar(), num(), tandaiSudahBayar(), metadata, METODE, Row

### Community 149 - "kehadiran/route.ts"
Cohesion: 0.83
Nodes (3): GET(), ok(), sel()

### Community 150 - "SubmitButton.tsx"
Cohesion: 0.25
Nodes (5): metadata, Set, JENIS, metadata, P

### Community 151 - "Calculator.tsx"
Cohesion: 0.32
Nodes (7): Calculator(), hitung(), emptyItem(), Item, num(), Result, Route

### Community 152 - "ekspor/[jenis]/route.ts"
Cohesion: 0.53
Nodes (5): GET(), KOLOM, sel(), tgl(), tglOk()

### Community 153 - "LamaranKartu.tsx"
Cohesion: 0.67
Nodes (4): hapusLamaran(), ubahLamaran(), LamaranKartu(), STATUS_LAMARAN

### Community 154 - "app/mitra/page.tsx"
Cohesion: 0.40
Nodes (5): Form(), JENIS, metadata, Mitra(), P

### Community 155 - "PengirimLangganan.tsx"
Cohesion: 0.70
Nodes (3): cariLangganan(), Langganan, PengirimLangganan()

### Community 156 - "app/app/layout.tsx"
Cohesion: 0.50
Nodes (4): AppLayout(), dynamic, metadata, getPending

### Community 157 - "InvoiceForm.tsx"
Cohesion: 0.50
Nodes (4): Baris, InvoiceForm(), rp(), SARAN

### Community 158 - "NavInduk.tsx"
Cohesion: 0.50
Nodes (3): Ctx, NavIndukProvider(), useNavInduk()

## Knowledge Gaps
- **10 isolated node(s):** `PGTZ`, `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL`, `SUPABASE_PUBLISHABLE_KEY` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1069 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `FollowupCard.tsx`, `alokasi/page.tsx`, `tagihan/[id]/page.tsx`, `(publik)/[slug]/page.tsx`, `HubDashboard.tsx`, `lib/seo.ts`, `konten/actions.ts`, `timbang/page.tsx`, `mv.ts`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `panduan.tsx`, `kehadiran/page.tsx`, `auth.ts`, `brand.ts`, `ResiStepper.tsx`, `alokasi/page.tsx`, `ongkir/page.tsx`, `input-absen/page.tsx`, `OwnerDashboard.tsx`, `app/actions.ts`, `getRoutePairs`, `berita-acara/page.tsx`, `PeranDashboard.tsx`, `waNumber`, `server.ts`, `app/baru/page.tsx`, `(publik)/page.tsx`, `laporan/page.tsx`, `admin-actions.ts`, `AbsenForm.tsx`, `Icon.tsx`, `StaffShell.tsx`, `web/package.json`, `brand.ts`, `SubmitButton.tsx`, `tanggalWaktu`, `resi/[id]/page.tsx`, `cod/page.tsx`, `halamanDari`, `vendor/[token]/page.tsx`, `JemputKartu.tsx`, `pegawai/page.tsx`, `PanduanAwal.tsx`, `StaffHome.tsx`, `arus/page.tsx`, `harga-publik/page.tsx`, `hapus-resi/page.tsx`, `ringkasan/page.tsx`, `panduan-lanjutan.tsx`, `BiayaManifest.tsx`, `Pemindai.tsx`, `TabBar.tsx`, `app/baru/page.tsx`, `resi/[id]/cetak/page.tsx`, `index.ts`, `src/app/layout.tsx`, `Daftar.tsx`, `serah/page.tsx`, `kas/page.tsx`, `rekrutmen/page.tsx`, `koreksi/page.tsx`, `pusat/page.tsx`, `cabang/page.tsx`, `Icon`, `ManifestPindai.tsx`, `getMe`, `resi/[id]/cetak/page.tsx`, `InvoiceDocument.tsx`, `laba-rugi/page.tsx`, `bayar-tujuan/actions.ts`, `SubmitButton.tsx`, `LamaranKartu.tsx`, `app/mitra/page.tsx`, `app/app/layout.tsx`, `owner/page.tsx`, `TabTopik.tsx`?**
  _High betweenness centrality (0.113) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `requireRole()` (e.g. with `Dokumen proyek (baca sebelum mengubah)` and `Matriks peran × halaman`) actually correct?**
  _`requireRole()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PGTZ`, `../../tsconfig.base.json`, `NODE_PATH` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `alokasi/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08421985815602837 - nodes in this community are weakly interconnected._
- **Why does `staffRpc()` connect `alokasi/page.tsx` to `koreksi/page.tsx`, `FollowupCard.tsx`, `alokasi/page.tsx`, `pusat/page.tsx`, `tagihan/[id]/page.tsx`, `cabang/page.tsx`, `Icon`, `HubDashboard.tsx`, `konten/actions.ts`, `timbang/page.tsx`, `mv.ts`, `manifest/[id]/page.tsx`, `getMe`, `karyawan/actions.ts`, `kehadiran/page.tsx`, `resi/[id]/cetak/page.tsx`, `auth.ts`, `bayar-tujuan/actions.ts`, `kehadiran/route.ts`, `laba-rugi/page.tsx`, `SubmitButton.tsx`, `ekspor/[jenis]/route.ts`, `input-absen/page.tsx`, `LamaranKartu.tsx`, `PengirimLangganan.tsx`, `OwnerDashboard.tsx`, `app/mitra/page.tsx`, `app/actions.ts`, `app/app/layout.tsx`, `berita-acara/page.tsx`, `PeranDashboard.tsx`, `waNumber`, `server.ts`, `app/baru/page.tsx`, `laporan/page.tsx`, `admin-actions.ts`, `Icon.tsx`, `SubmitButton.tsx`, `tanggalWaktu`, `resi/[id]/page.tsx`, `cod/page.tsx`, `halamanDari`, `JemputKartu.tsx`, `pegawai/page.tsx`, `arus/page.tsx`, `harga-publik/page.tsx`, `hapus-resi/page.tsx`, `ringkasan/page.tsx`, `BiayaManifest.tsx`, `Pemindai.tsx`, `app/baru/page.tsx`, `resi/[id]/cetak/page.tsx`, `Daftar.tsx`, `serah/page.tsx`, `kas/page.tsx`, `rekrutmen/page.tsx`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `pusat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07671957671957672 - nodes in this community are weakly interconnected._
- **Why does `react` connect `src/app/layout.tsx` to `FollowupCard.tsx`, `alokasi/page.tsx`, `JenisKiriman.tsx`, `pusat/page.tsx`, `HubDashboard.tsx`, `lib/seo.ts`, `Icon`, `konten/actions.ts`, `next`, `ManifestPindai.tsx`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `resi/[id]/cetak/page.tsx`, `LamarForm.tsx`, `InvoiceDocument.tsx`, `getMe`, `timbang/page.tsx`, `brand.ts`, `ResiStepper.tsx`, `Calculator.tsx`, `SubmitButton.tsx`, `LamaranKartu.tsx`, `PengirimLangganan.tsx`, `OwnerDashboard.tsx`, `InvoiceForm.tsx`, `NavInduk.tsx`, `getRoutePairs`, `PeranDashboard.tsx`, `waNumber`, `server.ts`, `app/baru/page.tsx`, `(publik)/page.tsx`, `AbsenForm.tsx`, `mv.ts`, `Icon.tsx`, `StaffShell.tsx`, `web/package.json`, `brand.ts`, `SubmitButton.tsx`, `tanggalWaktu`, `Toast.tsx`, `HitungVolume.tsx`, `panduan.tsx`, `vendor/[token]/page.tsx`, `JemputKartu.tsx`, `PanduanAwal.tsx`, `StaffHome.tsx`, `CariPilih`, `Pemindai.tsx`, `TabBar.tsx`, `app/baru/page.tsx`, `index.ts`, `Daftar.tsx`, `jemput/aksi.ts`, `klaim/aksi.ts`, `SJDaftar.tsx`, `rekrutmen/page.tsx`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._