# Graph Report - Kamillogistik  (2026-12-08)

## Corpus Check
- 1690 files · ~610,988 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 42 file(s) not represented in the graph (top: .csv 35, (none) 4, .example 1)

## Summary
- 2781 nodes · 7122 edges · 156 communities (139 shown, 17 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 32 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6a0af217`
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
- korporat/[id]/page.tsx
- Naskah Narasi: Alur Kerja Kamil Logistik Express
- manifest/[id]/page.tsx
- react
- next
- kehadiran/page.tsx
- tariff.ts
- langsung/page.tsx
- steps
- brand.ts
- publicView.ts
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
- SubmitButton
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
- calon-mitra/page.tsx
- breadcrumbLd
- react
- publicRpc.ts
- timbang/actions.ts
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
- resi/[id]/cetak/page.tsx
- arus.ts
- harga-publik/page.tsx
- LamarForm.tsx
- KlaimKartu.tsx
- audit-tampilan.cjs
- fake-supabase.mjs
- sw.js
- JenisKiriman.tsx
- laporan.cjs
- unduh/route.ts
- panduan-lanjutan.tsx
- SubmitButton.tsx
- index.ts
- hapus-resi/page.tsx
- app/baru/page.tsx
- vitest
- Keputusan bisnis dan utang teknis
- resi/[id]/cetak/page.tsx
- app/app/layout.tsx
- src/app/layout.tsx
- index.ts
- audit-semua-peran.cjs
- _resolve_color_mode
- InvoiceForm.tsx
- pod/page.tsx
- brand.ts
- bayar-tujuan/actions.ts
- kas/page.tsx
- TabBar.tsx
- middleware.ts
- scripts
- vitest
- Peta arsitektur
- _flatten_tokens
- owner.ts
- CariPilih
- Rencana Penyempurnaan Aplikasi
- kehadiran/[id]/page.tsx
- PengirimLangganan.tsx
- alur-kasir-keuangan.cjs
- penganalisis-aplikasi.md
- ModaField.tsx
- status.ts
- Persiapan Simulasi Aplikasi
- owner/page.tsx
- laporan/page.tsx
- jemput/aksi.ts
- klaim/aksi.ts
- PilihSemua.tsx
- Matriks peran × halaman
- chat/route.ts
- pusat/page.tsx
- devDependencies
- PolesUI.tsx
- server.ts
- abs

## God Nodes (most connected - your core abstractions)
1. `staffRpc()` - 252 edges
2. `next` - 205 edges
3. `Icon()` - 142 edges
4. `requireRole()` - 125 edges
5. `react` - 94 edges
6. `BackLink()` - 85 edges
7. `tanggalWaktu()` - 77 edges
8. `SubmitButton()` - 56 edges
9. `rupiah()` - 55 edges
10. `waLink()` - 49 edges

## Surprising Connections (you probably didn't know these)
- `Dokumen proyek (baca sebelum mengubah)` --references--> `requireRole()`  [INFERRED]
  CLAUDE.md → apps/web/src/lib/auth.ts
- `1. Dua jalur masuk dan dua arah` --references--> `nextStatus()`  [INFERRED]
  docs/AUDIT-SPESIFIKASI.md → packages/core/src/status.ts
- `Kepala gudang dan Staf gudang` --references--> `GudangDash()`  [INFERRED]
  docs/AUDIT-PERAN.md → apps/web/src/components/PeranDashboard.tsx
- `Matriks peran × halaman` --references--> `requireRole()`  [INFERRED]
  docs/MATRIKS-PERAN.md → apps/web/src/lib/auth.ts
- `Aturan kerja yang tetap` --references--> `requireRole()`  [INFERRED]
  docs/RENCANA-PENYEMPURNAAN.md → apps/web/src/lib/auth.ts

## Import Cycles
- None detected.

## Communities (156 total, 17 thin omitted)

### Community 0 - "CLAUDE.md"
Cohesion: 0.22
Nodes (8): Agen analisis aplikasi, Agen desain UI/UX, Dokumen proyek (baca sebelum mengubah), graphify, Poles tampilan lebih terang (arahan pemilik, Des 2026), Skill Taste (design-taste-frontend), Skill UI/UX Pro Max, Tema Malam Kamil (arahan pemilik, 23 Nov 2026)

### Community 1 - "FollowupCard.tsx"
Cohesion: 0.22
Nodes (14): tandaiDihubungi(), FollowupCard(), FOLLOWUP_LABEL, FollowupItem, FollowupKind, followupLink(), followupMessage(), rp() (+6 more)

### Community 2 - "alokasi/page.tsx"
Cohesion: 0.06
Nodes (61): metadata, Alokasi(), Item, KIRIMAN_JENIS, metadata, metadata, Baris, BAYAR (+53 more)

### Community 3 - "pusat.ts"
Cohesion: 0.08
Nodes (27): Aksi, AKUN, ARUS, BAYARTUJ, CARI, CODM, DARIDEPO, DIHUBUNGI (+19 more)

### Community 4 - "korporat/[id]/page.tsx"
Cohesion: 0.11
Nodes (31): KorporatDetail(), Korporat(), KorporatFields(), TagihanDetail(), LABEL, metadata, Row, TABS (+23 more)

### Community 5 - "(publik)/[slug]/page.tsx"
Cohesion: 0.11
Nodes (40): dynamicParams, find(), generateMetadata(), generateStaticParams(), revalidate, RoutePage(), WilayahPage(), faqLd() (+32 more)

### Community 6 - "flow.cjs"
Cohesion: 0.18
Nodes (11): act(), { chromium }, ctxFor(), invoiceKasir(), login(), noOverflow(), ok(), pilihTujuan() (+3 more)

### Community 7 - "seed.ts"
Cohesion: 0.16
Nodes (15): Place, Repo, RouteService, ShipmentRecord, TrackEvent, buildEvents(), DEMO_SHIPMENTS, ev() (+7 more)

### Community 8 - "OwnerDashboard.tsx"
Cohesion: 0.13
Nodes (25): Fin, Keuangan(), metadata, AreaChart(), BarChart(), BULAN, CountUp(), Donut() (+17 more)

### Community 9 - "lib/seo.ts"
Cohesion: 0.18
Nodes (20): Kontak(), metadata, KOMITMEN, metadata, Tentang(), AngkaHitung(), PATH, Sosmed() (+12 more)

### Community 10 - "chat.ts"
Cohesion: 0.18
Nodes (17): PEMBAGI_VOLUME, angka(), ChatDeps, ChatReply, CHIPS_AWAL, has(), jawab(), KODE_BOLEH (+9 more)

### Community 11 - "konten/actions.ts"
Cohesion: 0.09
Nodes (34): geserKonten(), hapusKonten(), Hasil, muatBawaan(), segar(), simpanKonten(), BuktiShowcase(), JENIS (+26 more)

### Community 12 - "korporat/[id]/page.tsx"
Cohesion: 0.17
Nodes (17): angka(), daftarKorporat(), hapusTarifKhusus(), portalAksi(), simpanArgs(), simpanTarifKhusus(), ubahBasisTagih(), ubahKorporat() (+9 more)

### Community 13 - "Naskah Narasi: Alur Kerja Kamil Logistik Express"
Cohesion: 0.13
Nodes (14): Bagian 01: Alur Resi Kamil Logistik Express, Bagian 02: Peta Besar, Bagian 03: Sebelum Resi Terbit, Bagian 04: Kasir Menerbitkan Resi, Bagian 05: Gudang Asal, Bagian 06: Urusan Uang, Bagian 07: Manifest dan Keberangkatan, Bagian 08: Perjalanan dan Tiba (+6 more)

### Community 14 - "manifest/[id]/page.tsx"
Cohesion: 0.09
Nodes (44): back(), backJ(), berangkatManifest(), bongkarSemuaLengkap(), buatManifest(), bukaSegel(), hapusManifest(), hasil() (+36 more)

### Community 15 - "react"
Cohesion: 0.25
Nodes (14): HasilKaryawan, koreksiAbsen(), OFFSET, resetPin(), resetWajah(), segarkan(), simpanCabang(), simpanKaryawan() (+6 more)

### Community 16 - "next"
Cohesion: 0.04
Nodes (57): Masuk, metadata, Man, metadata, Siap, Cabang, dynamic, HariIni (+49 more)

### Community 17 - "kehadiran/page.tsx"
Cohesion: 0.24
Nodes (11): Cab, dynamic, fmtMenit(), Hari, Kehadiran(), metadata, ok(), Peg (+3 more)

### Community 18 - "tariff.ts"
Cohesion: 0.14
Nodes (15): DEMO_ROUTES, applyRounding(), assertPositiveFinite(), calculateTariff(), DEFAULT_VOLUMETRIC_DIVISOR, Dimensions, PieceInput, PricingBasis (+7 more)

### Community 19 - "langsung/page.tsx"
Cohesion: 0.18
Nodes (13): metadata, aksiCatatanDepo(), catatBarangLangsung(), catatSelisih(), tutupSelisih(), metadata, Catatan, CatatanDepoKartu() (+5 more)

### Community 20 - "steps"
Cohesion: 0.11
Nodes (17): SITE_URL, jobs, uji, name, on, pull_request, push, branches (+9 more)

### Community 21 - "brand.ts"
Cohesion: 0.09
Nodes (23): keluar(), ganti(), GET(), dynamic, Masuk, masukGoogle(), metadata, PESAN (+15 more)

### Community 22 - "publicView.ts"
Cohesion: 0.17
Nodes (14): Proses(), ICON, ResiStepper(), SHORT, SHORT_MODA, maskName(), MODA_KATA, PUBLIC_STEPS (+6 more)

### Community 23 - "alokasi/page.tsx"
Cohesion: 0.12
Nodes (45): angka(), balik(), buatLinkVendor(), cabutLinkVendor(), daftarSJ(), desimal(), flag(), go() (+37 more)

### Community 24 - "ongkir/page.tsx"
Cohesion: 0.10
Nodes (12): metadata, Ongkir(), Calculator(), hitung(), emptyItem(), Item, num(), Result (+4 more)

### Community 25 - "input-absen/page.tsx"
Cohesion: 0.22
Nodes (8): inputAbsen(), waktuOk(), Cab, dynamic, Hari, metadata, SUMBER, wita()

### Community 26 - "resi.ts"
Cohesion: 0.09
Nodes (28): Lacak(), metadata, KodeResi(), PemindaiPublik(), ResiForm(), BULAN, CaraMasuk, explainResi() (+20 more)

### Community 27 - "Panduan untuk Pak Kamil (cukup lewat HP)"
Cohesion: 0.12
Nodes (15): Animasi proses, Aplikasi petugas (alamat: `/masuk`), Bagaimana sistem ini dijalankan, Cara minta perubahan (selalu lewat chat dengan Claude), Dashboard Pemilik (hanya memantau), Hal yang perlu diketahui, Invoice dan pembayaran, Lowongan kerja, konten website, dan akun baru (+7 more)

### Community 28 - "PeranDashboard.tsx"
Cohesion: 0.19
Nodes (28): Beranda(), KendalaBadge(), Angka(), DepoDash(), DepoData, GudangDash(), GudangData, jam() (+20 more)

### Community 29 - "Login dengan Gmail (Google)"
Cohesion: 0.25
Nodes (7): 1. Buat kunci di Google Cloud, 2. Aktifkan di Supabase, 3. Alamat kembali, 4. Matikan pendaftaran bebas (penting), 5. Nyalakan tombol, Cara pakai, Login dengan Gmail (Google)

### Community 30 - "app/actions.ts"
Cohesion: 0.17
Nodes (19): back(), buatResi(), catatTerima(), lanjut(), num(), periksa(), serahkan(), simpanKetentuan() (+11 more)

### Community 31 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, incremental, isolatedModules, jsx, lib, paths, plugins (+4 more)

### Community 32 - "Kamil Logistik Express"
Cohesion: 0.17
Nodes (11): Berikutnya, Catatan data (perlu konfirmasi Fase 0), Fitur inti, Fitur tambahan (migrasi 014-018), Identitas visual (dari materi promosi), Kamil Logistik Express, Keamanan dan uji penetrasi, Pricelist dan data (+3 more)

### Community 33 - "resi/[id]/page.tsx"
Cohesion: 0.11
Nodes (7): Detail, METODE_BAYAR, PayInfo, Pod, kecilkan(), PodForm(), pilihFoto()

### Community 34 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noEmit, noUncheckedIndexedAccess, resolveJsonModule, skipLibCheck (+2 more)

### Community 35 - "core.py"
Cohesion: 0.05
Nodes (33): BM25, _contains_phrase(), detect_domain(), _domain_keywords(), _exact_match_diagnostic(), _exact_row_identity(), _exact_stack_identifier(), _file_signature() (+25 more)

### Community 36 - "StaffHome.tsx"
Cohesion: 0.16
Nodes (14): metadata, Pratinjau(), ArahKartu(), ArahLencana(), Posisi, POSISI_META, URUT, Pending (+6 more)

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
Cohesion: 0.10
Nodes (62): QrAbsen(), TinjauAbsen(), ArmadaHalaman(), Baru(), BayarTujuan(), CalonMitra(), Cod(), DariDepo() (+54 more)

### Community 49 - "validate_data.py"
Cohesion: 0.09
Nodes (38): _catalog_date(), _check_app_interface_contract(), _check_catalog_contract(), _check_catalog_summary(), _check_chart_contract(), _check_color_contract(), _check_core_data_contract(), _check_file() (+30 more)

### Community 52 - "Peta 25 fitur untuk tiap akun"
Cohesion: 0.13
Nodes (14): 1. Pemilik (hanya memantau), 2. Kepala gudang (Manajer), 3. Kasir (mitra), 4. Kurir, 5. Staf gudang, 6. Sopir kontainer, 7. HRD, 8. Admin konten (+6 more)

### Community 53 - "JemputKartu.tsx"
Cohesion: 0.11
Nodes (26): Armada, metadata, batalTugasJemput(), catatJemput(), jejakJemput(), laporTugasJemput(), ST, tugaskanJemput() (+18 more)

### Community 54 - "SubmitButton"
Cohesion: 0.10
Nodes (26): Form(), Mitra(), BankForm(), Pengaturan(), ResiDetail(), Sandi(), kecilkan(), KendalaLaporForm() (+18 more)

### Community 55 - "Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik"
Cohesion: 0.10
Nodes (20): 0. Ringkasan untuk rapat (1 halaman), 10. Keputusan yang dibutuhkan dari tim, 11. Yang belum saya verifikasi dari kode, 1. Peran dan jobdesk MV, 2.1 Atribut wajib tiap pengiriman, 2.2 Masalah yang ditemukan di kode saat ini, 2.3 Matriks akses modul MV, 2.4 Penjualan per cabang: terkelompok dan filter pintar (+12 more)

### Community 57 - "ringkasan/page.tsx"
Cohesion: 0.11
Nodes (20): Catatan(), metadata, NAMA, Row, dynamic, Lane, LANE_LABEL, metadata (+12 more)

### Community 58 - "(publik)/page.tsx"
Cohesion: 0.18
Nodes (21): Home(), JANGKAUAN, KIRIM, LANGKAH, LAYANAN, metadata, revalidate, USP (+13 more)

### Community 59 - "preview.py"
Cohesion: 0.09
Nodes (19): _button_outline_text_color(), _contrast_ratio(), _derive_dark_palette(), _palette_is_dark(), _relative_luminance(), resolve_preview_locale(), safe_slug(), _select_palette_for_mode() (+11 more)

### Community 60 - "korporat/[id]/page.tsx"
Cohesion: 0.10
Nodes (33): GET(), aturHubTransit(), aturTempo(), aturTempoPks(), batalkanBayar(), buatPetugas(), catatBayar(), flag() (+25 more)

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

### Community 68 - "Toast.tsx"
Cohesion: 0.19
Nodes (10): JENIS, kirimCalonMitra(), MitraHasil, s(), MitraForm(), TargetForm(), Api, Ctx (+2 more)

### Community 69 - "StaffShell.tsx"
Cohesion: 0.12
Nodes (18): AutoLabel(), Gerak(), Ctx, NavIndukProvider(), useNavInduk(), StaffHeader(), Me, StaffShell() (+10 more)

### Community 70 - "calon-mitra/page.tsx"
Cohesion: 0.29
Nodes (7): ST, ubahCalonMitra(), metadata, CalonMitra, CalonMitraKartu(), JENIS, STATUS_MITRA

### Community 71 - "breadcrumbLd"
Cohesion: 0.11
Nodes (21): Jemput(), metadata, metadata, Privasi(), Klaim(), metadata, metadata, Panduan() (+13 more)

### Community 72 - "react"
Cohesion: 0.17
Nodes (7): HppOtomatis(), MetodeBayar(), RincianBarang(), RuteFilter(), RuteItem, SuratJalanField(), react

### Community 73 - "publicRpc.ts"
Cohesion: 0.24
Nodes (9): GET(), dynamic, generateMetadata(), P, Track(), JalurKiriman(), kunciIp(), lacakDenganJaga (+1 more)

### Community 74 - "timbang/actions.ts"
Cohesion: 0.39
Nodes (6): cariBarangTimbang(), num(), timbangBarang(), angka(), fmt(), TimbangForm()

### Community 75 - "DesignSystemGenerator"
Cohesion: 0.11
Nodes (4): DesignSystemGenerator, _filter_anti_patterns_for_mode(), _resolve_dial(), apply_decision_rules()

### Community 76 - "rekrutmen/page.tsx"
Cohesion: 0.19
Nodes (7): metadata, aturPosisi(), D, lama(), metadata, WARNA, PosisiBaris()

### Community 77 - "dependencies"
Cohesion: 0.14
Nodes (14): dependencies, bwip-js@^4.11.4, @kamil/core@*, next@^15.1.0, react@^19.0.0, react-dom@^19.0.0, @supabase/supabase-js@^2.119.0, @zxing/browser@^0.2.1 (+6 more)

### Community 78 - "publicRpc.ts"
Cohesion: 0.16
Nodes (13): kirimNilai(), NilaiHasil, kirimVendor(), dynamic, Info, metadata, MODA, Vendor() (+5 more)

### Community 79 - "cod/actions.ts"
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

### Community 84 - "Daftar.tsx"
Cohesion: 0.10
Nodes (15): IKON_FASE, metadata, MODA, MODA_KEY, Param, PERAN_ARUS, Row, TUGAS (+7 more)

### Community 85 - "lib/repo.ts"
Cohesion: 0.10
Nodes (29): GET(), Og(), ASAL_HARGA, AsalHarga, Baris, cariHarga(), cariHargaBalik(), CATATAN_BALIK (+21 more)

### Community 86 - "HubDashboard.tsx"
Cohesion: 0.24
Nodes (8): Spark(), Agenda, HubDashboard(), HubData, jam(), PERAN, STMAN, wkt()

### Community 87 - "ref_playwright"
Cohesion: 0.25
Nodes (3): { chromium }, { chromium, devices }, PAGES

### Community 88 - "core/package.json"
Cohesion: 0.13
Nodes (16): dependencies, zod@^3.23.0, devDependencies, typescript@^5.6.0, vitest@^2.1.0, typescript, main, name (+8 more)

### Community 89 - "Pemindai.tsx"
Cohesion: 0.18
Nodes (6): cariKode(), bunyi(), HasilCari, HINTS, Pemindai(), Props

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

### Community 97 - "resi/[id]/cetak/page.tsx"
Cohesion: 0.19
Nodes (8): D, dynamic, metadata, Label(), LabelData, LabelStudio(), Ukuran, UKURAN

### Community 98 - "arus.ts"
Cohesion: 0.21
Nodes (15): Aksi, aksiBerikut(), ArahArus, arahArus(), BarisArus, FASE_KELUAR, FASE_MASUK, FaseArus (+7 more)

### Community 99 - "harga-publik/page.tsx"
Cohesion: 0.30
Nodes (8): back(), segarkan(), simpanCatatan(), simpanHarga(), tambahHarga(), ASAL, Baris, metadata

### Community 100 - "LamarForm.tsx"
Cohesion: 0.23
Nodes (7): kirimLamaran(), LamarHasil, s(), bacaPdf(), kecilkan(), LamarForm(), pilihBerkas()

### Community 101 - "KlaimKartu.tsx"
Cohesion: 0.31
Nodes (8): ST, ubahKlaim(), usulKlaim(), metadata, JENIS, Klaim, KlaimKartu(), STATUS_KLAIM

### Community 102 - "audit-tampilan.cjs"
Cohesion: 0.17
Nodes (8): AKUN, { chromium }, fs, PILIH, VP, bwip, { chromium }, fs

### Community 103 - "fake-supabase.mjs"
Cohesion: 0.05
Nodes (35): hapusLamaran(), ubahLamaran(), Lamaran, LamaranKartu(), b64(), here, jwt(), pool (+27 more)

### Community 105 - "JenisKiriman.tsx"
Cohesion: 0.38
Nodes (5): DataKendaraan(), V, JenisKiriman(), Kat, PILIHAN

### Community 106 - "laporan.cjs"
Cohesion: 0.38
Nodes (6): { chromium }, data, esc(), fs, img(), sections

### Community 107 - "unduh/route.ts"
Cohesion: 0.20
Nodes (8): B, dynamic, metadata, Baris, Ekspor, GET(), sel(), wkt()

### Community 108 - "panduan-lanjutan.tsx"
Cohesion: 0.29
Nodes (6): DATA_A, ARTIKEL_LANJUTAN, DATA_B, Bagian, Data, LAYANAN

### Community 109 - "SubmitButton.tsx"
Cohesion: 0.09
Nodes (21): C, dynamic, metadata, ZONA, back(), done(), laporKendala(), selesaikanKendala() (+13 more)

### Community 110 - "index.ts"
Cohesion: 0.10
Nodes (20): Hub(), metadata, revalidate, Jadwal(), metadata, revalidate, alt, contentType (+12 more)

### Community 111 - "hapus-resi/page.tsx"
Cohesion: 0.33
Nodes (4): hapusResi(), Baris, metadata, STATUS

### Community 112 - "app/baru/page.tsx"
Cohesion: 0.17
Nodes (12): back(), batalkanResi(), FIELD, ubahResi(), D, NAMA, Rev, Area (+4 more)

### Community 114 - "Keputusan bisnis dan utang teknis"
Cohesion: 0.29
Nodes (6): Gagasan yang disetujui untuk dipertimbangkan (belum dikerjakan), Keputusan bisnis dan utang teknis, Keputusan yang berlaku, Selesai (Des 2026), Utang: ketentuan POD (Des 2026), Utang teknis dan hal yang belum selesai

### Community 115 - "resi/[id]/cetak/page.tsx"
Cohesion: 0.15
Nodes (16): gantiQr(), Cabang, dynamic, metadata, CetakManifest(), dynamic, M, metadata (+8 more)

### Community 116 - "app/app/layout.tsx"
Cohesion: 0.50
Nodes (4): AppLayout(), dynamic, metadata, getPending

### Community 117 - "src/app/layout.tsx"
Cohesion: 0.21
Nodes (9): metadata, RootLayout(), viewport, Bar(), NavProgress(), hariIni(), PromptEvent, PwaRegister() (+1 more)

### Community 118 - "index.ts"
Cohesion: 0.17
Nodes (14): Karir(), metadata, LANGKAH, MANFAAT, metadata, Mitra(), Buka, LamarCtx (+6 more)

### Community 119 - "audit-semua-peran.cjs"
Cohesion: 0.29
Nodes (5): AKUN, { chromium, devices }, fs, PUBLIK, TAUTAN

### Community 120 - "_resolve_color_mode"
Cohesion: 0.33
Nodes (3): _query_wants_dark(), _resolve_color_mode(), _style_is_dark_primary()

### Community 121 - "InvoiceForm.tsx"
Cohesion: 0.50
Nodes (4): Baris, InvoiceForm(), rp(), SARAN

### Community 123 - "pod/page.tsx"
Cohesion: 0.22
Nodes (11): Doc, dynamic, Kotak(), metadata, PodCetak(), BATAS_GANTI_RUGI_TANPA_ASURANSI, Ketentuan, KETENTUAN_AKTIF (+3 more)

### Community 124 - "brand.ts"
Cohesion: 0.09
Nodes (29): revalidate, NotFound(), LayananIndex(), metadata, generateMetadata(), LayananHalaman(), PublikLayout(), TABS (+21 more)

### Community 125 - "bayar-tujuan/actions.ts"
Cohesion: 0.31
Nodes (7): go(), kasirCatatBayar(), num(), tandaiSudahBayar(), metadata, METODE, Row

### Community 126 - "kas/page.tsx"
Cohesion: 0.23
Nodes (11): cocokkan(), cocokkanKas(), go(), num(), selisihKas(), tutupKas(), metadata, PILL (+3 more)

### Community 127 - "TabBar.tsx"
Cohesion: 0.36
Nodes (7): Sidebar(), Tab, DenganParam(), IsiTab(), Tab, TabBar(), isActive()

### Community 128 - "middleware.ts"
Cohesion: 0.40
Nodes (3): @supabase/ssr@^0.6.1, config, @supabase/ssr

### Community 129 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, start, typecheck

### Community 130 - "vitest"
Cohesion: 0.08
Nodes (5): deps, repo, base, routesJson, vitest

### Community 131 - "Peta arsitektur"
Cohesion: 0.15
Nodes (10): publicRpcCached(), Alur data, Gambaran besar, Jadwal kapal dan POD (migrasi 111), Peta arsitektur, Peta folder, Tabel penting, Tampilan (+2 more)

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

### Community 139 - "penganalisis-aplikasi.md"
Cohesion: 0.40
Nodes (4): Aturan tetap proyek (baca dulu), Cara bekerja, Format laporan, Ruang lingkup analisis

### Community 140 - "ModaField.tsx"
Cohesion: 0.67
Nodes (3): modaTersedia(), ModaField(), SEMUA

### Community 141 - "status.ts"
Cohesion: 0.09
Nodes (29): ACTION_LABEL, CAN_CREATE_ORDER, CAN_PRINT_LABEL, NextAction, nextAction(), OWNER_ROLE, OWNER_VIEW, PERAN_BARU (+21 more)

### Community 142 - "Persiapan Simulasi Aplikasi"
Cohesion: 0.29
Nodes (6): A. Syarat sebelum simulasi (centang semua), B. Absensi (wajib semua karyawan), C. Skenario per peran (urutan alur barang), D. Yang diawasi saat simulasi, E. Setelah simulasi, Persiapan Simulasi Aplikasi

### Community 144 - "laporan/page.tsx"
Cohesion: 0.14
Nodes (23): Arus(), Cari(), iso(), Komisi(), metadata, Row, akhirBulan(), awalBulan() (+15 more)

### Community 145 - "jemput/aksi.ts"
Cohesion: 0.50
Nodes (5): JemputHasil, kirimJemput(), s(), JemputForm(), LAYANAN_JEMPUT

### Community 146 - "klaim/aksi.ts"
Cohesion: 0.50
Nodes (5): kirimKlaim(), KlaimHasil, s(), KlaimForm(), JENIS_KLAIM

### Community 150 - "chat/route.ts"
Cohesion: 0.13
Nodes (15): dynamic, POST(), POST(), alt, contentType, dynamic, size, muatDaftarHarga() (+7 more)

### Community 152 - "pusat/page.tsx"
Cohesion: 0.29
Nodes (6): Hari, metadata, RingkasanHari, PERAN_PUSAT, PusatItem, react-dom

### Community 153 - "devDependencies"
Cohesion: 0.21
Nodes (12): devDependencies, @types/node@^22, @types/react@^19, @types/react-dom@^19, typescript@^5.6.0, typescript, name, private (+4 more)

### Community 155 - "server.ts"
Cohesion: 0.08
Nodes (12): metadata, GET(), ok(), sel(), hapusBiaya(), selesai(), tambahBiaya(), tujuan() (+4 more)

### Community 163 - "abs"
Cohesion: 0.13
Nodes (15): GET(), revalidate, GET(), BeratVolumetrik(), FAQ, metadata, GET(), revalidate (+7 more)

## Knowledge Gaps
- **10 isolated node(s):** `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1119 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `middleware.ts`, `FollowupCard.tsx`, `alokasi/page.tsx`, `korporat/[id]/page.tsx`, `(publik)/[slug]/page.tsx`, `kehadiran/[id]/page.tsx`, `OwnerDashboard.tsx`, `lib/seo.ts`, `konten/actions.ts`, `korporat/[id]/page.tsx`, `manifest/[id]/page.tsx`, `react`, `laporan/page.tsx`, `kehadiran/page.tsx`, `owner/page.tsx`, `langsung/page.tsx`, `brand.ts`, `chat/route.ts`, `alokasi/page.tsx`, `pusat/page.tsx`, `devDependencies`, `input-absen/page.tsx`, `server.ts`, `PeranDashboard.tsx`, `publicView.ts`, `app/actions.ts`, `resi.ts`, `ongkir/page.tsx`, `resi/[id]/page.tsx`, `PolesUI.tsx`, `abs`, `StaffHome.tsx`, `Icon`, `JemputKartu.tsx`, `ringkasan/page.tsx`, `(publik)/page.tsx`, `korporat/[id]/page.tsx`, `AbsenForm.tsx`, `tinjau/page.tsx`, `StaffShell.tsx`, `calon-mitra/page.tsx`, `breadcrumbLd`, `react`, `publicRpc.ts`, `timbang/actions.ts`, `rekrutmen/page.tsx`, `dependencies`, `publicRpc.ts`, `cod/actions.ts`, `Daftar.tsx`, `HubDashboard.tsx`, `pegawai/page.tsx`, `PanduanAwal.tsx`, `resi/[id]/cetak/page.tsx`, `harga-publik/page.tsx`, `KlaimKartu.tsx`, `fake-supabase.mjs`, `unduh/route.ts`, `panduan-lanjutan.tsx`, `SubmitButton.tsx`, `index.ts`, `hapus-resi/page.tsx`, `app/baru/page.tsx`, `resi/[id]/cetak/page.tsx`, `app/app/layout.tsx`, `src/app/layout.tsx`, `index.ts`, `pod/page.tsx`, `brand.ts`, `bayar-tujuan/actions.ts`, `kas/page.tsx`, `TabBar.tsx`?**
  _High betweenness centrality (0.147) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `requireRole()` (e.g. with `Ruang lingkup analisis` and `Dokumen proyek (baca sebelum mengubah)`) actually correct?**
  _`requireRole()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `alokasi/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06280701754385964 - nodes in this community are weakly interconnected._
- **Why does `staffRpc()` connect `korporat/[id]/page.tsx` to `FollowupCard.tsx`, `alokasi/page.tsx`, `korporat/[id]/page.tsx`, `kehadiran/[id]/page.tsx`, `PengirimLangganan.tsx`, `OwnerDashboard.tsx`, `konten/actions.ts`, `korporat/[id]/page.tsx`, `manifest/[id]/page.tsx`, `react`, `next`, `kehadiran/page.tsx`, `laporan/page.tsx`, `langsung/page.tsx`, `brand.ts`, `alokasi/page.tsx`, `pusat/page.tsx`, `input-absen/page.tsx`, `server.ts`, `PeranDashboard.tsx`, `app/actions.ts`, `resi/[id]/page.tsx`, `StaffHome.tsx`, `Icon`, `JemputKartu.tsx`, `SubmitButton`, `ringkasan/page.tsx`, `tinjau/page.tsx`, `calon-mitra/page.tsx`, `timbang/actions.ts`, `rekrutmen/page.tsx`, `cod/actions.ts`, `Daftar.tsx`, `Pemindai.tsx`, `pegawai/page.tsx`, `resi/[id]/cetak/page.tsx`, `harga-publik/page.tsx`, `KlaimKartu.tsx`, `fake-supabase.mjs`, `unduh/route.ts`, `SubmitButton.tsx`, `hapus-resi/page.tsx`, `app/baru/page.tsx`, `resi/[id]/cetak/page.tsx`, `app/app/layout.tsx`, `pod/page.tsx`, `bayar-tujuan/actions.ts`, `kas/page.tsx`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `pusat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07671957671957672 - nodes in this community are weakly interconnected._
- **Why does `bwip-js` connect `dependencies` to `devDependencies`, `resi/[id]/cetak/page.tsx`, `audit-tampilan.cjs`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._