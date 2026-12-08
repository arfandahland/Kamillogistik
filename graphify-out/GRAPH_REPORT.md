# Graph Report - Kamillogistik  (2026-12-08)

## Corpus Check
- 1689 files · ~609,701 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 42 file(s) not represented in the graph (top: .csv 35, (none) 4, .example 1)

## Summary
- 2773 nodes · 7119 edges · 155 communities (139 shown, 16 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `153cca2f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- CLAUDE.md
- FollowupCard.tsx
- alokasi/page.tsx
- pusat.ts
- korporat/[id]/page.tsx
- (publik)/[slug]/page.tsx
- flow.cjs
- seed.ts
- OwnerDashboard.tsx
- lib/seo.ts
- chat.ts
- konten/actions.ts
- rupiah
- Naskah Narasi: Alur Kerja Kamil Logistik Express
- manifest/[id]/page.tsx
- karyawan/actions.ts
- staffRpc
- kehadiran/page.tsx
- tariff.ts
- waLink
- steps
- brand.ts
- ResiStepper.tsx
- alokasi/page.tsx
- ongkir/page.tsx
- input-absen/page.tsx
- resi.ts
- Panduan untuk Pak Kamil (cukup lewat HP)
- PeranDashboard.tsx
- Login dengan Gmail (Google)
- app/actions.ts
- compilerOptions
- Kamil Logistik Express
- resi/[id]/page.tsx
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
- preview.py
- korporat/[id]/page.tsx
- skenario.cjs
- Per peran
- AbsenForm.tsx
- design_system.py
- tinjau/page.tsx
- Analisis kekurangan aplikasi (November 2026)
- Toast.tsx
- StaffShell.tsx
- waNumber
- breadcrumbLd
- react
- publicRpc.ts
- timbang/page.tsx
- DesignSystemGenerator
- rekrutmen/page.tsx
- dependencies
- publicRpc.ts
- cod/actions.ts
- Audit spesifikasi vs implementasi (Kamil Logistik)
- pentest.cjs
- UI/UX Pro Max - Design Intelligence
- format_ascii_box
- Daftar.tsx
- lib/repo.ts
- HubDashboard.tsx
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
- package.json
- arus.ts
- harga-publik/page.tsx
- LamarForm.tsx
- KlaimKartu.tsx
- audit-tampilan.cjs
- karir.ts
- sw.js
- fake-supabase.mjs
- laporan.cjs
- unduh/route.ts
- panduan-lanjutan.tsx
- KendalaPanel.tsx
- index.ts
- hapus-resi/page.tsx
- app/baru/page.tsx
- vitest
- Keputusan bisnis dan utang teknis
- Icon.tsx
- lib/repo.ts
- src/app/layout.tsx
- tagihan/[id]/page.tsx
- audit-semua-peran.cjs
- _resolve_color_mode
- LamaranKartu.tsx
- ketentuan.ts
- layanan/[slug]/page.tsx
- bayar-tujuan/actions.ts
- kas/page.tsx
- TabBar.tsx
- middleware.ts
- scripts
- chat.test.ts
- Peta arsitektur
- _flatten_tokens
- owner.ts
- CariPilih
- Rencana Penyempurnaan Aplikasi
- kehadiran/[id]/page.tsx
- PengirimLangganan.tsx
- alur-kasir-keuangan.cjs
- InvoiceForm.tsx
- ModaField.tsx
- status.ts
- Persiapan Simulasi Aplikasi
- owner/page.tsx
- TeruskanPanel.tsx
- jemput/aksi.ts
- klaim/aksi.ts
- offline/page.tsx
- koreksi/page.tsx
- kehadiran/route.ts
- LabelStudio.tsx
- panduan.tsx
- app/app/layout.tsx
- PodForm
- PolesUI.tsx

## God Nodes (most connected - your core abstractions)
1. `staffRpc()` - 252 edges
2. `next` - 205 edges
3. `Icon()` - 143 edges
4. `requireRole()` - 124 edges
5. `react` - 94 edges
6. `BackLink()` - 85 edges
7. `tanggalWaktu()` - 77 edges
8. `SubmitButton()` - 56 edges
9. `rupiah()` - 55 edges
10. `waLink()` - 49 edges

## Surprising Connections (you probably didn't know these)
- `Kepala gudang dan Staf gudang` --references--> `GudangDash()`  [INFERRED]
  docs/AUDIT-PERAN.md → apps/web/src/components/PeranDashboard.tsx
- `1. Dua jalur masuk dan dua arah` --references--> `nextStatus()`  [INFERRED]
  docs/AUDIT-SPESIFIKASI.md → packages/core/src/status.ts
- `Dokumen proyek (baca sebelum mengubah)` --references--> `requireRole()`  [INFERRED]
  CLAUDE.md → apps/web/src/lib/auth.ts
- `Aturan kerja yang tetap` --references--> `requireRole()`  [INFERRED]
  docs/RENCANA-PENYEMPURNAAN.md → apps/web/src/lib/auth.ts
- `Matriks peran × halaman` --references--> `requireRole()`  [INFERRED]
  docs/MATRIKS-PERAN.md → apps/web/src/lib/auth.ts

## Import Cycles
- None detected.

## Communities (155 total, 16 thin omitted)

### Community 0 - "CLAUDE.md"
Cohesion: 0.25
Nodes (7): Agen desain UI/UX, Dokumen proyek (baca sebelum mengubah), graphify, Poles tampilan lebih terang (arahan pemilik, Des 2026), Skill Taste (design-taste-frontend), Skill UI/UX Pro Max, Tema Malam Kamil (arahan pemilik, 23 Nov 2026)

### Community 1 - "FollowupCard.tsx"
Cohesion: 0.22
Nodes (14): tandaiDihubungi(), FollowupCard(), FOLLOWUP_LABEL, FollowupItem, FollowupKind, followupLink(), followupMessage(), rp() (+6 more)

### Community 2 - "alokasi/page.tsx"
Cohesion: 0.05
Nodes (56): metadata, Dok, KIR, LANJUT, LinkV, metadata, MODA, Riwayat (+48 more)

### Community 3 - "pusat.ts"
Cohesion: 0.07
Nodes (29): RingkasanHari, Aksi, AKUN, ARUS, BAYARTUJ, CARI, CODM, DARIDEPO (+21 more)

### Community 4 - "korporat/[id]/page.tsx"
Cohesion: 0.07
Nodes (46): angka(), daftarKorporat(), hapusTarifKhusus(), portalAksi(), simpanArgs(), simpanTarifKhusus(), ubahBasisTagih(), ubahKorporat() (+38 more)

### Community 5 - "(publik)/[slug]/page.tsx"
Cohesion: 0.12
Nodes (38): dynamicParams, find(), generateMetadata(), generateStaticParams(), revalidate, RoutePage(), WilayahPage(), itemListLd() (+30 more)

### Community 6 - "flow.cjs"
Cohesion: 0.18
Nodes (11): act(), { chromium }, ctxFor(), invoiceKasir(), login(), noOverflow(), ok(), pilihTujuan() (+3 more)

### Community 7 - "seed.ts"
Cohesion: 0.14
Nodes (16): Place, Repo, RouteService, ShipmentRecord, TrackEvent, buildEvents(), DEMO_SHIPMENTS, ev() (+8 more)

### Community 8 - "OwnerDashboard.tsx"
Cohesion: 0.13
Nodes (24): Keuangan(), AreaChart(), BarChart(), BULAN, CountUp(), Donut(), HBars(), niceMax() (+16 more)

### Community 9 - "lib/seo.ts"
Cohesion: 0.11
Nodes (31): GET(), revalidate, GET(), revalidate, Kontak(), metadata, KOMITMEN, metadata (+23 more)

### Community 10 - "chat.ts"
Cohesion: 0.14
Nodes (21): dynamic, POST(), publicRepo, angka(), ChatCtx, ChatDeps, ChatReply, CHIPS_AWAL (+13 more)

### Community 11 - "konten/actions.ts"
Cohesion: 0.09
Nodes (34): geserKonten(), hapusKonten(), Hasil, muatBawaan(), segar(), simpanKonten(), BuktiShowcase(), JENIS (+26 more)

### Community 12 - "rupiah"
Cohesion: 0.06
Nodes (35): metadata, Row, ST, metadata, PILL, ST, Terbuka, Tutup (+27 more)

### Community 13 - "Naskah Narasi: Alur Kerja Kamil Logistik Express"
Cohesion: 0.13
Nodes (14): Bagian 01: Alur Resi Kamil Logistik Express, Bagian 02: Peta Besar, Bagian 03: Sebelum Resi Terbit, Bagian 04: Kasir Menerbitkan Resi, Bagian 05: Gudang Asal, Bagian 06: Urusan Uang, Bagian 07: Manifest dan Keberangkatan, Bagian 08: Perjalanan dan Tiba (+6 more)

### Community 14 - "manifest/[id]/page.tsx"
Cohesion: 0.06
Nodes (53): catatBarangLangsung(), catatSelisih(), tutupSelisih(), back(), backJ(), berangkatManifest(), bongkarSemuaLengkap(), buatManifest() (+45 more)

### Community 15 - "karyawan/actions.ts"
Cohesion: 0.30
Nodes (12): HasilKaryawan, koreksiAbsen(), OFFSET, resetPin(), resetWajah(), segarkan(), simpanCabang(), simpanKaryawan() (+4 more)

### Community 16 - "staffRpc"
Cohesion: 0.03
Nodes (80): GET(), gantiQr(), dynamic, metadata, STATUS, Armada, metadata, metadata (+72 more)

### Community 17 - "kehadiran/page.tsx"
Cohesion: 0.24
Nodes (11): Cab, dynamic, fmtMenit(), Hari, Kehadiran(), metadata, ok(), Peg (+3 more)

### Community 18 - "tariff.ts"
Cohesion: 0.15
Nodes (14): DEMO_ROUTES, applyRounding(), assertPositiveFinite(), calculateTariff(), DEFAULT_VOLUMETRIC_DIVISOR, Dimensions, PieceInput, RoundingMode (+6 more)

### Community 19 - "waLink"
Cohesion: 0.11
Nodes (20): NotFound(), BeratVolumetrik(), FAQ, metadata, LayananIndex(), PublikLayout(), TABS, Aksi (+12 more)

### Community 20 - "steps"
Cohesion: 0.11
Nodes (17): SITE_URL, jobs, uji, name, on, pull_request, push, branches (+9 more)

### Community 21 - "brand.ts"
Cohesion: 0.09
Nodes (23): keluar(), ganti(), GET(), dynamic, Masuk, masukGoogle(), metadata, PESAN (+15 more)

### Community 22 - "ResiStepper.tsx"
Cohesion: 0.31
Nodes (6): Proses(), ICON, ResiStepper(), SHORT, SHORT_MODA, statusLabel()

### Community 23 - "alokasi/page.tsx"
Cohesion: 0.23
Nodes (29): angka(), balik(), buatLinkVendor(), cabutLinkVendor(), daftarSJ(), desimal(), flag(), go() (+21 more)

### Community 24 - "ongkir/page.tsx"
Cohesion: 0.07
Nodes (15): POST(), metadata, Ongkir(), Calculator(), hitung(), emptyItem(), Item, num() (+7 more)

### Community 25 - "input-absen/page.tsx"
Cohesion: 0.22
Nodes (8): inputAbsen(), waktuOk(), Cab, dynamic, Hari, metadata, SUMBER, wita()

### Community 26 - "resi.ts"
Cohesion: 0.10
Nodes (29): pindaiManifest(), KodeResi(), ManifestPindai(), Pemindai, PemindaiPublik(), BULAN, CaraMasuk, explainResi() (+21 more)

### Community 27 - "Panduan untuk Pak Kamil (cukup lewat HP)"
Cohesion: 0.12
Nodes (15): Animasi proses, Aplikasi petugas (alamat: `/masuk`), Bagaimana sistem ini dijalankan, Cara minta perubahan (selalu lewat chat dengan Claude), Dashboard Pemilik (hanya memantau), Hal yang perlu diketahui, Invoice dan pembayaran, Lowongan kerja, konten website, dan akun baru (+7 more)

### Community 28 - "PeranDashboard.tsx"
Cohesion: 0.18
Nodes (29): Beranda(), KendalaBadge(), Angka(), DepoDash(), DepoData, GudangDash(), GudangData, jam() (+21 more)

### Community 29 - "Login dengan Gmail (Google)"
Cohesion: 0.25
Nodes (7): 1. Buat kunci di Google Cloud, 2. Aktifkan di Supabase, 3. Alamat kembali, 4. Matikan pendaftaran bebas (penting), 5. Nyalakan tombol, Cara pakai, Login dengan Gmail (Google)

### Community 30 - "app/actions.ts"
Cohesion: 0.22
Nodes (16): back(), buatResi(), catatTerima(), lanjut(), num(), periksa(), serahkan(), simpanKetentuan() (+8 more)

### Community 31 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, incremental, isolatedModules, jsx, lib, paths, plugins (+4 more)

### Community 32 - "Kamil Logistik Express"
Cohesion: 0.17
Nodes (11): Berikutnya, Catatan data (perlu konfirmasi Fase 0), Fitur inti, Fitur tambahan (migrasi 014-018), Identitas visual (dari materi promosi), Kamil Logistik Express, Keamanan dan uji penetrasi, Pricelist dan data (+3 more)

### Community 33 - "resi/[id]/page.tsx"
Cohesion: 0.12
Nodes (4): Detail, METODE_BAYAR, PayInfo, Pod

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
Cohesion: 0.07
Nodes (84): QrAbsen(), TinjauAbsen(), ArmadaHalaman(), Baru(), BayarTujuan(), CalonMitra(), Cod(), DepoLangsung() (+76 more)

### Community 49 - "validate_data.py"
Cohesion: 0.09
Nodes (38): _catalog_date(), _check_app_interface_contract(), _check_catalog_contract(), _check_catalog_summary(), _check_chart_contract(), _check_color_contract(), _check_core_data_contract(), _check_file() (+30 more)

### Community 52 - "Peta 25 fitur untuk tiap akun"
Cohesion: 0.13
Nodes (14): 1. Pemilik (hanya memantau), 2. Kepala gudang (Manajer), 3. Kasir (mitra), 4. Kurir, 5. Staf gudang, 6. Sopir kontainer, 7. HRD, 8. Admin konten (+6 more)

### Community 53 - "JemputKartu.tsx"
Cohesion: 0.23
Nodes (11): batalTugasJemput(), catatJemput(), jejakJemput(), ST, tugaskanJemput(), ubahJemput(), Jemput, JemputKartu() (+3 more)

### Community 54 - "KondisiForm.tsx"
Cohesion: 0.20
Nodes (9): kecilkan(), KONDISI, tambah(), Inspection, InspectionStage, isProblem(), KEMASAN_LABEL, KONDISI_LABEL (+1 more)

### Community 55 - "Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik"
Cohesion: 0.10
Nodes (20): 0. Ringkasan untuk rapat (1 halaman), 10. Keputusan yang dibutuhkan dari tim, 11. Yang belum saya verifikasi dari kode, 1. Peran dan jobdesk MV, 2.1 Atribut wajib tiap pengiriman, 2.2 Masalah yang ditemukan di kode saat ini, 2.3 Matriks akses modul MV, 2.4 Penjualan per cabang: terkelompok dan filter pintar (+12 more)

### Community 57 - "ringkasan/page.tsx"
Cohesion: 0.27
Nodes (10): Day, Delta(), dynamic, geser(), iso(), metadata, nowWita(), P (+2 more)

### Community 58 - "(publik)/page.tsx"
Cohesion: 0.18
Nodes (21): Home(), JANGKAUAN, KIRIM, LANGKAH, LAYANAN, metadata, revalidate, USP (+13 more)

### Community 59 - "preview.py"
Cohesion: 0.09
Nodes (19): _button_outline_text_color(), _contrast_ratio(), _derive_dark_palette(), _palette_is_dark(), _relative_luminance(), resolve_preview_locale(), safe_slug(), _select_palette_for_mode() (+11 more)

### Community 60 - "korporat/[id]/page.tsx"
Cohesion: 0.15
Nodes (20): aturHubTransit(), aturTempo(), aturTempoPks(), batalkanBayar(), buatPetugas(), catatBayar(), flag(), go() (+12 more)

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

### Community 68 - "Toast.tsx"
Cohesion: 0.19
Nodes (10): JENIS, kirimCalonMitra(), MitraHasil, s(), MitraForm(), TargetForm(), Api, Ctx (+2 more)

### Community 69 - "StaffShell.tsx"
Cohesion: 0.12
Nodes (19): AutoLabel(), Gerak(), Ctx, NavIndukProvider(), useNavInduk(), StaffHeader(), Me, StaffShell() (+11 more)

### Community 70 - "waNumber"
Cohesion: 0.18
Nodes (17): ST, ubahCalonMitra(), laporTugasJemput(), CalonMitra, CalonMitraKartu(), JENIS, STATUS_MITRA, DriverTugas() (+9 more)

### Community 71 - "breadcrumbLd"
Cohesion: 0.09
Nodes (34): Jemput(), metadata, Karir(), metadata, metadata, Privasi(), Klaim(), metadata (+26 more)

### Community 72 - "react"
Cohesion: 0.19
Nodes (8): HppOtomatis(), KaryawanBaru(), MetodeBayar(), PinHasil(), wa(), RincianBarang(), SuratJalanField(), react

### Community 73 - "publicRpc.ts"
Cohesion: 0.18
Nodes (12): GET(), Lacak(), metadata, dynamic, generateMetadata(), P, Track(), JalurKiriman() (+4 more)

### Community 74 - "timbang/page.tsx"
Cohesion: 0.33
Nodes (7): cariBarangTimbang(), num(), timbangBarang(), HasilCari, angka(), fmt(), TimbangForm()

### Community 75 - "DesignSystemGenerator"
Cohesion: 0.11
Nodes (4): DesignSystemGenerator, _filter_anti_patterns_for_mode(), _resolve_dial(), apply_decision_rules()

### Community 76 - "rekrutmen/page.tsx"
Cohesion: 0.22
Nodes (7): aturPosisi(), D, lama(), metadata, Rekrutmen(), WARNA, PosisiBaris()

### Community 77 - "dependencies"
Cohesion: 0.11
Nodes (23): dependencies, bwip-js@^4.11.4, @kamil/core@*, next@^15.1.0, react@^19.0.0, react-dom@^19.0.0, @supabase/supabase-js@^2.119.0, devDependencies (+15 more)

### Community 78 - "publicRpc.ts"
Cohesion: 0.13
Nodes (17): kirimNilai(), NilaiHasil, kirimVendor(), dynamic, Info, metadata, MODA, Vendor() (+9 more)

### Community 79 - "cod/actions.ts"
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

### Community 84 - "Daftar.tsx"
Cohesion: 0.05
Nodes (46): Arus(), IKON_FASE, metadata, MODA, MODA_KEY, Param, PERAN_ARUS, Row (+38 more)

### Community 85 - "lib/repo.ts"
Cohesion: 0.14
Nodes (20): ASAL_HARGA, AsalHarga, Baris, cariHarga(), cariHargaBalik(), CATATAN_BALIK, CATATAN_KELOMPOK, DAFTAR_HARGA (+12 more)

### Community 86 - "HubDashboard.tsx"
Cohesion: 0.27
Nodes (8): Spark(), Agenda, HubDashboard(), HubData, jam(), PERAN, STMAN, wkt()

### Community 87 - "ref_playwright"
Cohesion: 0.25
Nodes (3): { chromium }, { chromium, devices }, PAGES

### Community 88 - "core/package.json"
Cohesion: 0.09
Nodes (18): dependencies, zod@^3.23.0, devDependencies, typescript@^5.6.0, vitest@^2.1.0, typescript, main, name (+10 more)

### Community 89 - "Pemindai.tsx"
Cohesion: 0.17
Nodes (8): @zxing/browser@^0.2.1, @zxing/library@^0.23.0, bunyi(), HINTS, Pemindai(), Props, @zxing/browser, @zxing/library

### Community 90 - "pegawai/page.tsx"
Cohesion: 0.06
Nodes (44): ke(), ubahProfil(), Akun(), hpTampil(), inisial(), metadata, Profil, tgl() (+36 more)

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

### Community 97 - "package.json"
Cohesion: 0.15
Nodes (13): devDependencies, pg@^8.23.1, name, private, scripts, build, dev, e2e (+5 more)

### Community 98 - "arus.ts"
Cohesion: 0.25
Nodes (13): Aksi, aksiBerikut(), ArahArus, arahArus(), BarisArus, FASE_KELUAR, FASE_MASUK, FaseArus (+5 more)

### Community 99 - "harga-publik/page.tsx"
Cohesion: 0.30
Nodes (8): back(), segarkan(), simpanCatatan(), simpanHarga(), tambahHarga(), ASAL, Baris, metadata

### Community 100 - "LamarForm.tsx"
Cohesion: 0.23
Nodes (7): kirimLamaran(), LamarHasil, s(), bacaPdf(), kecilkan(), LamarForm(), pilihBerkas()

### Community 101 - "KlaimKartu.tsx"
Cohesion: 0.33
Nodes (7): ST, ubahKlaim(), usulKlaim(), JENIS, Klaim, KlaimKartu(), STATUS_KLAIM

### Community 102 - "audit-tampilan.cjs"
Cohesion: 0.29
Nodes (5): AKUN, { chromium }, fs, PILIH, VP

### Community 103 - "karir.ts"
Cohesion: 0.24
Nodes (9): HRD_WA, HRD_WA_TAMPIL, KELOMPOK_POSISI, pesanKeHrd(), pesanKePelamar(), Posisi, POSISI, posisiDari() (+1 more)

### Community 105 - "fake-supabase.mjs"
Cohesion: 0.18
Nodes (6): b64(), here, jwt(), pool, session(), userJson()

### Community 106 - "laporan.cjs"
Cohesion: 0.38
Nodes (6): { chromium }, data, esc(), fs, img(), sections

### Community 107 - "unduh/route.ts"
Cohesion: 0.24
Nodes (5): Baris, Ekspor, GET(), sel(), wkt()

### Community 108 - "panduan-lanjutan.tsx"
Cohesion: 0.29
Nodes (6): DATA_A, ARTIKEL_LANJUTAN, DATA_B, Bagian, Data, LAYANAN

### Community 109 - "KendalaPanel.tsx"
Cohesion: 0.27
Nodes (8): back(), done(), laporKendala(), selesaikanKendala(), kecilkan(), tambah(), Issue, JENIS

### Community 110 - "index.ts"
Cohesion: 0.12
Nodes (17): Hub(), metadata, revalidate, Jadwal(), metadata, revalidate, alt, contentType (+9 more)

### Community 111 - "hapus-resi/page.tsx"
Cohesion: 0.25
Nodes (5): hapusResi(), Baris, metadata, STATUS, PilihSemua()

### Community 112 - "app/baru/page.tsx"
Cohesion: 0.12
Nodes (17): back(), batalkanResi(), FIELD, ubahResi(), DataKendaraan(), V, JenisKiriman(), Kat (+9 more)

### Community 114 - "Keputusan bisnis dan utang teknis"
Cohesion: 0.29
Nodes (6): Gagasan yang disetujui untuk dipertimbangkan (belum dikerjakan), Keputusan bisnis dan utang teknis, Keputusan yang berlaku, Selesai (Des 2026), Utang: ketentuan POD (Des 2026), Utang teknis dan hal yang belum selesai

### Community 115 - "Icon.tsx"
Cohesion: 0.09
Nodes (29): Cabang, dynamic, metadata, Masuk, metadata, B, dynamic, metadata (+21 more)

### Community 116 - "lib/repo.ts"
Cohesion: 0.12
Nodes (17): GET(), alt, contentType, dynamic, Og(), size, repo, usingRealData (+9 more)

### Community 117 - "src/app/layout.tsx"
Cohesion: 0.21
Nodes (9): metadata, RootLayout(), viewport, Bar(), NavProgress(), hariIni(), PromptEvent, PwaRegister() (+1 more)

### Community 118 - "tagihan/[id]/page.tsx"
Cohesion: 0.20
Nodes (8): metadata, PksSiap, Row, SUMBER, Detail, metadata, STATUS, SKEMA_NAMA

### Community 119 - "audit-semua-peran.cjs"
Cohesion: 0.17
Nodes (8): AKUN, { chromium, devices }, fs, PUBLIK, TAUTAN, bwip, { chromium }, fs

### Community 120 - "_resolve_color_mode"
Cohesion: 0.33
Nodes (3): _query_wants_dark(), _resolve_color_mode(), _style_is_dark_primary()

### Community 121 - "LamaranKartu.tsx"
Cohesion: 0.36
Nodes (7): hapusLamaran(), ubahLamaran(), Lamaran, LamaranKartu(), LABEL_STATUS_LAMARAN, STATUS_LAMARAN, StatusLamaran

### Community 123 - "ketentuan.ts"
Cohesion: 0.33
Nodes (5): BATAS_GANTI_RUGI_TANPA_ASURANSI, Ketentuan, KETENTUAN_AKTIF, KETENTUAN, LABEL_PACKING

### Community 124 - "layanan/[slug]/page.tsx"
Cohesion: 0.13
Nodes (18): metadata, generateMetadata(), LayananHalaman(), E, revalidate, SEGMEN, sitemap(), u() (+10 more)

### Community 125 - "bayar-tujuan/actions.ts"
Cohesion: 0.60
Nodes (4): go(), kasirCatatBayar(), num(), tandaiSudahBayar()

### Community 126 - "kas/page.tsx"
Cohesion: 0.43
Nodes (6): cocokkan(), cocokkanKas(), go(), num(), selisihKas(), tutupKas()

### Community 127 - "TabBar.tsx"
Cohesion: 0.36
Nodes (7): Sidebar(), Tab, DenganParam(), IsiTab(), Tab, TabBar(), isActive()

### Community 128 - "middleware.ts"
Cohesion: 0.40
Nodes (3): @supabase/ssr@^0.6.1, config, @supabase/ssr

### Community 129 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, start, typecheck

### Community 131 - "Peta arsitektur"
Cohesion: 0.14
Nodes (11): ketentuanVer(), publicRpcCached(), Alur data, Gambaran besar, Jadwal kapal dan POD (migrasi 111), Peta arsitektur, Peta folder, Tabel penting (+3 more)

### Community 133 - "owner.ts"
Cohesion: 0.39
Nodes (6): buildInsights(), idr(), Insight, OwnerDashboard, percentChange(), rupiahRingkas()

### Community 134 - "CariPilih"
Cohesion: 0.40
Nodes (9): CariPilih(), ambil(), buka(), pasang(), pasangChip(), pindai(), sinkron(), Item (+1 more)

### Community 135 - "Rencana Penyempurnaan Aplikasi"
Cohesion: 0.25
Nodes (7): Aturan kerja yang tetap, Rencana Penyempurnaan Aplikasi, Tahap 0 — Sebelum simulasi (minggu ini), Tahap 1 — Setelah simulasi (1–2 minggu), Tahap 2 — Pengenalan wajah (2–4 minggu), Tahap 3 — Operasional, Tahap 4 — Pertumbuhan

### Community 136 - "kehadiran/[id]/page.tsx"
Cohesion: 0.36
Nodes (7): D, dynamic, fmt(), KehadiranPegawai(), metadata, ok(), tgl()

### Community 137 - "PengirimLangganan.tsx"
Cohesion: 0.70
Nodes (3): cariLangganan(), Langganan, PengirimLangganan()

### Community 138 - "alur-kasir-keuangan.cjs"
Cohesion: 0.18
Nodes (8): asUser(), { chromium }, DB, { execFileSync }, fs, ok(), sepat(), sql()

### Community 139 - "InvoiceForm.tsx"
Cohesion: 0.50
Nodes (4): Baris, InvoiceForm(), rp(), SARAN

### Community 140 - "ModaField.tsx"
Cohesion: 0.67
Nodes (3): modaTersedia(), ModaField(), SEMUA

### Community 141 - "status.ts"
Cohesion: 0.07
Nodes (39): Giliran, maskName(), MODA_KATA, PUBLIC_STEPS, stepDetail(), stepTitle(), toPublicTrack(), ACTION_LABEL (+31 more)

### Community 142 - "Persiapan Simulasi Aplikasi"
Cohesion: 0.29
Nodes (6): A. Syarat sebelum simulasi (centang semua), B. Absensi (wajib semua karyawan), C. Skenario per peran (urutan alur barang), D. Yang diawasi saat simulasi, E. Setelah simulasi, Persiapan Simulasi Aplikasi

### Community 144 - "TeruskanPanel.tsx"
Cohesion: 0.50
Nodes (3): Hub, Leg, MODA

### Community 145 - "jemput/aksi.ts"
Cohesion: 0.50
Nodes (5): JemputHasil, kirimJemput(), s(), JemputForm(), LAYANAN_JEMPUT

### Community 146 - "klaim/aksi.ts"
Cohesion: 0.50
Nodes (5): kirimKlaim(), KlaimHasil, s(), KlaimForm(), JENIS_KLAIM

### Community 148 - "koreksi/page.tsx"
Cohesion: 0.38
Nodes (5): ke(), koreksiStatus(), dynamic, metadata, STATUS

### Community 149 - "kehadiran/route.ts"
Cohesion: 0.83
Nodes (3): GET(), ok(), sel()

### Community 150 - "LabelStudio.tsx"
Cohesion: 0.33
Nodes (5): Label(), LabelData, LabelStudio(), Ukuran, UKURAN

### Community 151 - "panduan.tsx"
Cohesion: 0.29
Nodes (3): Ctx, harga(), RoutePair

### Community 152 - "app/app/layout.tsx"
Cohesion: 0.50
Nodes (4): AppLayout(), dynamic, metadata, getPending

### Community 153 - "PodForm"
Cohesion: 0.50
Nodes (3): kecilkan(), PodForm(), pilihFoto()

## Knowledge Gaps
- **10 isolated node(s):** `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1114 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `staffRpc` to `middleware.ts`, `FollowupCard.tsx`, `alokasi/page.tsx`, `pusat.ts`, `korporat/[id]/page.tsx`, `(publik)/[slug]/page.tsx`, `kehadiran/[id]/page.tsx`, `lib/seo.ts`, `chat.ts`, `konten/actions.ts`, `rupiah`, `OwnerDashboard.tsx`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `owner/page.tsx`, `kehadiran/page.tsx`, `waLink`, `koreksi/page.tsx`, `brand.ts`, `ResiStepper.tsx`, `alokasi/page.tsx`, `app/app/layout.tsx`, `input-absen/page.tsx`, `offline/page.tsx`, `ongkir/page.tsx`, `PeranDashboard.tsx`, `resi.ts`, `app/actions.ts`, `PolesUI.tsx`, `panduan.tsx`, `resi/[id]/page.tsx`, `StaffHome.tsx`, `Icon`, `JemputKartu.tsx`, `ringkasan/page.tsx`, `(publik)/page.tsx`, `korporat/[id]/page.tsx`, `AbsenForm.tsx`, `tinjau/page.tsx`, `StaffShell.tsx`, `waNumber`, `breadcrumbLd`, `publicRpc.ts`, `timbang/page.tsx`, `rekrutmen/page.tsx`, `dependencies`, `publicRpc.ts`, `cod/actions.ts`, `Daftar.tsx`, `HubDashboard.tsx`, `pegawai/page.tsx`, `PanduanAwal.tsx`, `harga-publik/page.tsx`, `KlaimKartu.tsx`, `panduan-lanjutan.tsx`, `KendalaPanel.tsx`, `index.ts`, `hapus-resi/page.tsx`, `app/baru/page.tsx`, `Icon.tsx`, `lib/repo.ts`, `src/app/layout.tsx`, `tagihan/[id]/page.tsx`, `LamaranKartu.tsx`, `layanan/[slug]/page.tsx`, `bayar-tujuan/actions.ts`, `kas/page.tsx`, `TabBar.tsx`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `requireRole()` (e.g. with `Dokumen proyek (baca sebelum mengubah)` and `Matriks peran × halaman`) actually correct?**
  _`requireRole()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `alokasi/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.04900900900900901 - nodes in this community are weakly interconnected._
- **Why does `staffRpc()` connect `staffRpc` to `FollowupCard.tsx`, `alokasi/page.tsx`, `korporat/[id]/page.tsx`, `kehadiran/[id]/page.tsx`, `PengirimLangganan.tsx`, `konten/actions.ts`, `rupiah`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `kehadiran/page.tsx`, `koreksi/page.tsx`, `kehadiran/route.ts`, `brand.ts`, `alokasi/page.tsx`, `app/app/layout.tsx`, `input-absen/page.tsx`, `PeranDashboard.tsx`, `app/actions.ts`, `resi/[id]/page.tsx`, `Icon`, `JemputKartu.tsx`, `ringkasan/page.tsx`, `korporat/[id]/page.tsx`, `tinjau/page.tsx`, `waNumber`, `timbang/page.tsx`, `rekrutmen/page.tsx`, `cod/actions.ts`, `Daftar.tsx`, `pegawai/page.tsx`, `harga-publik/page.tsx`, `KlaimKartu.tsx`, `unduh/route.ts`, `KendalaPanel.tsx`, `hapus-resi/page.tsx`, `app/baru/page.tsx`, `Icon.tsx`, `tagihan/[id]/page.tsx`, `LamaranKartu.tsx`, `bayar-tujuan/actions.ts`, `kas/page.tsx`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `pusat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07096774193548387 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `FollowupCard.tsx`, `alokasi/page.tsx`, `pusat.ts`, `korporat/[id]/page.tsx`, `CariPilih`, `OwnerDashboard.tsx`, `lib/seo.ts`, `PengirimLangganan.tsx`, `konten/actions.ts`, `InvoiceForm.tsx`, `ModaField.tsx`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `staffRpc`, `jemput/aksi.ts`, `klaim/aksi.ts`, `waLink`, `brand.ts`, `LabelStudio.tsx`, `ResiStepper.tsx`, `ongkir/page.tsx`, `PodForm`, `resi.ts`, `PolesUI.tsx`, `alokasi/page.tsx`, `panduan.tsx`, `StaffHome.tsx`, `Icon`, `JemputKartu.tsx`, `KondisiForm.tsx`, `(publik)/page.tsx`, `AbsenForm.tsx`, `tinjau/page.tsx`, `Toast.tsx`, `StaffShell.tsx`, `waNumber`, `breadcrumbLd`, `publicRpc.ts`, `timbang/page.tsx`, `rekrutmen/page.tsx`, `dependencies`, `publicRpc.ts`, `HubDashboard.tsx`, `Pemindai.tsx`, `PanduanAwal.tsx`, `LamarForm.tsx`, `KlaimKartu.tsx`, `KendalaPanel.tsx`, `index.ts`, `app/baru/page.tsx`, `Icon.tsx`, `src/app/layout.tsx`, `LamaranKartu.tsx`, `layanan/[slug]/page.tsx`, `TabBar.tsx`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._