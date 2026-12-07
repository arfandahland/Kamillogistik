# Graph Report - Kamillogistik  (2026-12-07)

## Corpus Check
- 1664 files · ~570,401 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 41 file(s) not represented in the graph (top: .csv 35, (none) 3, .example 1)

## Summary
- 2672 nodes · 6885 edges · 151 communities (134 shown, 17 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `97d11936`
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
- ringkasan/page.tsx
- manifest/[id]/page.tsx
- karyawan/actions.ts
- getRoutePairs
- kehadiran/page.tsx
- tariff.ts
- auth.ts
- steps
- brand.ts
- ResiStepper.tsx
- alokasi/page.tsx
- ongkir/page.tsx
- input-absen/page.tsx
- resi.ts
- Panduan untuk Pak Kamil (cukup lewat HP)
- OwnerDashboard.tsx
- Login dengan Gmail (Google)
- resi/[id]/page.tsx
- compilerOptions
- Kamil Logistik Express
- Icon.tsx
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
- publicView.ts
- validate_data.py
- web/vercel.json
- Peta 25 fitur untuk tiap akun
- pusat/page.tsx
- waLink
- Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik
- vercel.json
- llms.txt/route.ts
- (publik)/page.tsx
- chat.ts
- admin-actions.ts
- skenario.cjs
- Per peran
- AbsenForm.tsx
- design_system.py
- arus.ts
- Analisis kekurangan aplikasi (November 2026)
- panduan-lanjutan.tsx
- StaffShell.tsx
- web/package.json
- LamarForm.tsx
- ManifestPindai.tsx
- KondisiForm.tsx
- resi.test.ts
- DesignSystemGenerator
- Toast.tsx
- CariPilih
- calon-mitra/page.tsx
- cod/page.tsx
- Audit spesifikasi vs implementasi (Kamil Logistik)
- pentest.cjs
- UI/UX Pro Max - Design Intelligence
- format_ascii_box
- halamanDari
- lib/repo.ts
- publicRpc.ts
- ref_playwright
- core/package.json
- publicRpc.ts
- pegawai/page.tsx
- Runbook: menjalankan, menguji, memasang, memulihkan
- PanduanAwal.tsx
- Pre-Delivery Checklist (canonical — the only one)
- Quick Reference
- search.py
- ui-ux-designer.md
- app/actions.ts
- harga-publik/page.tsx
- TabBar.tsx
- server.ts
- next
- kehadiran/[id]/page.tsx
- status.ts
- sw.js
- BM25
- laporan.cjs
- SubmitButton.tsx
- jemput/aksi.ts
- arus/page.tsx
- Pemindai.tsx
- klaim/aksi.ts
- app/baru/page.tsx
- chat.test.ts
- Keputusan bisnis dan utang teknis
- resi/[id]/cetak/page.tsx
- [resi]/page.tsx
- src/app/layout.tsx
- JenisKiriman.tsx
- audit-semua-peran.cjs
- _resolve_color_mode
- status.ts
- HitungVolume.tsx
- middleware.ts
- scripts
- kas/page.tsx
- rekrutmen/page.tsx
- Peta arsitektur
- app/baru/page.tsx
- app/app/layout.tsx
- InvoiceForm.tsx
- _flatten_tokens
- PodForm.tsx
- ModaField.tsx
- TeruskanPanel.tsx
- testimoni.ts
- Icon
- alur-kasir-keuangan.cjs
- KlaimKartu.tsx
- PublikLayout
- owner.ts
- site.ts
- Calculator.tsx
- unduh/route.ts
- fake-supabase.mjs
- LabelStudio.tsx
- supabaseRepo.test.ts
- bayar-tujuan/actions.ts
- kehadiran/route.ts
- Matriks peran × halaman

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
- `1. Dua jalur masuk dan dua arah` --references--> `nextStatus()`  [INFERRED]
  docs/AUDIT-SPESIFIKASI.md → packages/core/src/status.ts
- `Dokumen proyek (baca sebelum mengubah)` --references--> `requireRole()`  [INFERRED]
  CLAUDE.md → apps/web/src/lib/auth.ts
- `Matriks peran × halaman` --references--> `requireRole()`  [INFERRED]
  docs/MATRIKS-PERAN.md → apps/web/src/lib/auth.ts
- `Kepala gudang dan Staf gudang` --references--> `GudangDash()`  [INFERRED]
  docs/AUDIT-PERAN.md → apps/web/src/components/PeranDashboard.tsx
- `Alur data` --references--> `publicRpc()`  [INFERRED]
  docs/PETA-ARSITEKTUR.md → apps/web/src/lib/publicRpc.ts

## Import Cycles
- None detected.

## Communities (151 total, 17 thin omitted)

### Community 0 - "CLAUDE.md"
Cohesion: 0.29
Nodes (6): Agen desain UI/UX, Dokumen proyek (baca sebelum mengubah), graphify, Poles tampilan lebih terang (arahan pemilik, Des 2026), Skill UI/UX Pro Max, Tema Malam Kamil (arahan pemilik, 23 Nov 2026)

### Community 1 - "FollowupCard.tsx"
Cohesion: 0.23
Nodes (14): tandaiDihubungi(), FollowupCard(), FOLLOWUP_LABEL, FollowupItem, FollowupKind, followupLink(), followupMessage(), rp() (+6 more)

### Community 2 - "alokasi/page.tsx"
Cohesion: 0.05
Nodes (71): metadata, Alokasi(), Dok, KIR, LANJUT, LinkV, metadata, MODA (+63 more)

### Community 3 - "pusat.ts"
Cohesion: 0.08
Nodes (27): Aksi, AKUN, ARUS, BAYARTUJ, CARI, CODM, DARIDEPO, DIHUBUNGI (+19 more)

### Community 4 - "rupiah"
Cohesion: 0.12
Nodes (27): TagihanDetail(), LABEL, metadata, Row, TABS, Tagihan(), Pratinjau(), dynamic (+19 more)

### Community 5 - "(publik)/[slug]/page.tsx"
Cohesion: 0.11
Nodes (42): dynamicParams, find(), generateMetadata(), generateStaticParams(), revalidate, RoutePage(), WilayahPage(), faqLd() (+34 more)

### Community 6 - "flow.cjs"
Cohesion: 0.18
Nodes (11): act(), { chromium }, ctxFor(), invoiceKasir(), login(), noOverflow(), ok(), pilihTujuan() (+3 more)

### Community 7 - "seed.ts"
Cohesion: 0.13
Nodes (17): Place, Repo, RouteService, ShipmentRecord, TrackEvent, buildEvents(), DEMO_SHIPMENTS, ev() (+9 more)

### Community 8 - "PeranDashboard.tsx"
Cohesion: 0.13
Nodes (35): Konten(), metadata, Beranda(), KendalaBadge(), Spark(), Agenda, HubDashboard(), HubData (+27 more)

### Community 9 - "lib/seo.ts"
Cohesion: 0.16
Nodes (20): metadata, Kontak(), metadata, KOMITMEN, metadata, Tentang(), AngkaHitung(), PATH (+12 more)

### Community 10 - "waLink"
Cohesion: 0.12
Nodes (18): Karir(), metadata, LANGKAH, MANFAAT, metadata, Aksi, AWAL, ChatBot() (+10 more)

### Community 11 - "konten/actions.ts"
Cohesion: 0.14
Nodes (25): geserKonten(), hapusKonten(), Hasil, muatBawaan(), segar(), simpanKonten(), KontenBaris(), Item (+17 more)

### Community 12 - "timbang/page.tsx"
Cohesion: 0.33
Nodes (6): cariBarangTimbang(), num(), timbangBarang(), angka(), fmt(), TimbangForm()

### Community 13 - "ringkasan/page.tsx"
Cohesion: 0.21
Nodes (13): Catatan(), Peta(), Day, Delta(), dynamic, geser(), iso(), metadata (+5 more)

### Community 14 - "manifest/[id]/page.tsx"
Cohesion: 0.08
Nodes (42): catatBarangLangsung(), catatSelisih(), tutupSelisih(), back(), berangkatManifest(), bongkarSemuaLengkap(), buatManifest(), bukaSegel() (+34 more)

### Community 15 - "karyawan/actions.ts"
Cohesion: 0.25
Nodes (13): HasilKaryawan, koreksiAbsen(), OFFSET, resetPin(), segarkan(), simpanCabang(), simpanKaryawan(), ubahAktif() (+5 more)

### Community 16 - "getRoutePairs"
Cohesion: 0.08
Nodes (26): GET(), revalidate, metadata, revalidate, metadata, revalidate, TABS, metadata (+18 more)

### Community 17 - "kehadiran/page.tsx"
Cohesion: 0.24
Nodes (11): Cab, dynamic, fmtMenit(), Hari, Kehadiran(), metadata, ok(), Peg (+3 more)

### Community 18 - "tariff.ts"
Cohesion: 0.15
Nodes (14): DEMO_ROUTES, applyRounding(), assertPositiveFinite(), calculateTariff(), DEFAULT_VOLUMETRIC_DIVISOR, Dimensions, PieceInput, RoundingMode (+6 more)

### Community 19 - "auth.ts"
Cohesion: 0.13
Nodes (23): ke(), koreksiStatus(), dynamic, metadata, STATUS, angka(), daftarKorporat(), hapusTarifKhusus() (+15 more)

### Community 20 - "steps"
Cohesion: 0.11
Nodes (17): SITE_URL, jobs, uji, name, on, pull_request, push, branches (+9 more)

### Community 21 - "brand.ts"
Cohesion: 0.09
Nodes (23): keluar(), ganti(), GET(), dynamic, Masuk, masukGoogle(), metadata, PESAN (+15 more)

### Community 22 - "ResiStepper.tsx"
Cohesion: 0.25
Nodes (8): Proses(), ICON, ResiStepper(), SHORT, SHORT_MODA, statusLabel(), AnyStatus, stagesFor()

### Community 23 - "alokasi/page.tsx"
Cohesion: 0.23
Nodes (29): angka(), balik(), buatLinkVendor(), cabutLinkVendor(), daftarSJ(), desimal(), flag(), go() (+21 more)

### Community 24 - "ongkir/page.tsx"
Cohesion: 0.10
Nodes (13): POST(), GET(), metadata, Ongkir(), ASAL, Baris, Catatan, muatDaftarHarga() (+5 more)

### Community 25 - "input-absen/page.tsx"
Cohesion: 0.22
Nodes (8): inputAbsen(), waktuOk(), Cab, dynamic, Hari, metadata, SUMBER, wita()

### Community 26 - "resi.ts"
Cohesion: 0.11
Nodes (22): KodeResi(), BULAN, CaraMasuk, explainResi(), formatResi(), isValidResi(), MANIFEST_STATUS_LABEL, MASUK_KODE (+14 more)

### Community 27 - "Panduan untuk Pak Kamil (cukup lewat HP)"
Cohesion: 0.12
Nodes (15): Animasi proses, Aplikasi petugas (alamat: `/masuk`), Bagaimana sistem ini dijalankan, Cara minta perubahan (selalu lewat chat dengan Claude), Dashboard Pemilik (hanya memantau), Hal yang perlu diketahui, Invoice dan pembayaran, Lowongan kerja, konten website, dan akun baru (+7 more)

### Community 28 - "OwnerDashboard.tsx"
Cohesion: 0.08
Nodes (39): Fin, Keuangan(), metadata, akhirBulan(), awalBulan(), bulanIni(), EKSPOR, geser() (+31 more)

### Community 29 - "Login dengan Gmail (Google)"
Cohesion: 0.25
Nodes (7): 1. Buat kunci di Google Cloud, 2. Aktifkan di Supabase, 3. Alamat kembali, 4. Matikan pendaftaran bebas (penting), 5. Nyalakan tombol, Cara pakai, Login dengan Gmail (Google)

### Community 30 - "resi/[id]/page.tsx"
Cohesion: 0.12
Nodes (4): Detail, METODE_BAYAR, PayInfo, Pod

### Community 31 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, incremental, isolatedModules, jsx, lib, paths, plugins (+4 more)

### Community 32 - "Kamil Logistik Express"
Cohesion: 0.17
Nodes (11): Berikutnya, Catatan data (perlu konfirmasi Fase 0), Fitur inti, Fitur tambahan (migrasi 014-018), Identitas visual (dari materi promosi), Kamil Logistik Express, Keamanan dan uji penetrasi, Pricelist dan data (+3 more)

### Community 33 - "Icon.tsx"
Cohesion: 0.06
Nodes (33): metadata, aksiCatatanDepo(), metadata, Masuk, metadata, Man, metadata, Siap (+25 more)

### Community 34 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noEmit, noUncheckedIndexedAccess, resolveJsonModule, skipLibCheck (+2 more)

### Community 35 - "core.py"
Cohesion: 0.06
Nodes (32): _contains_phrase(), detect_domain(), _domain_keywords(), _exact_match_diagnostic(), _exact_row_identity(), _exact_stack_identifier(), _file_signature(), _get_bm25() (+24 more)

### Community 36 - "StaffHome.tsx"
Cohesion: 0.15
Nodes (15): metadata, Semua(), Pratinjau(), ArahKartu(), ArahLencana(), Posisi, POSISI_META, URUT (+7 more)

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

### Community 48 - "publicView.ts"
Cohesion: 0.13
Nodes (18): alt, contentType, dynamic, Og(), size, handleQuote(), handleTrack(), safe() (+10 more)

### Community 49 - "validate_data.py"
Cohesion: 0.09
Nodes (38): _catalog_date(), _check_app_interface_contract(), _check_catalog_contract(), _check_catalog_summary(), _check_chart_contract(), _check_color_contract(), _check_core_data_contract(), _check_file() (+30 more)

### Community 52 - "Peta 25 fitur untuk tiap akun"
Cohesion: 0.13
Nodes (14): 1. Pemilik (hanya memantau), 2. Kepala gudang (Manajer), 3. Kasir (mitra), 4. Kurir, 5. Staf gudang, 6. Sopir kontainer, 7. HRD, 8. Admin konten (+6 more)

### Community 53 - "pusat/page.tsx"
Cohesion: 0.33
Nodes (5): Hari, metadata, RingkasanHari, PERAN_PUSAT, PusatItem

### Community 54 - "waLink"
Cohesion: 0.14
Nodes (26): NotFound(), BeratVolumetrik(), FAQ, metadata, Hub(), Jadwal(), Jemput(), metadata (+18 more)

### Community 55 - "Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik"
Cohesion: 0.10
Nodes (20): 0. Ringkasan untuk rapat (1 halaman), 10. Keputusan yang dibutuhkan dari tim, 11. Yang belum saya verifikasi dari kode, 1. Peran dan jobdesk MV, 2.1 Atribut wajib tiap pengiriman, 2.2 Masalah yang ditemukan di kode saat ini, 2.3 Matriks akses modul MV, 2.4 Penjualan per cabang: terkelompok dan filter pintar (+12 more)

### Community 57 - "llms.txt/route.ts"
Cohesion: 0.16
Nodes (14): GET(), revalidate, metadata, generateMetadata(), LANGSUNG, Menu, PERUSAHAAN, SiteNav() (+6 more)

### Community 58 - "(publik)/page.tsx"
Cohesion: 0.18
Nodes (21): Home(), JANGKAUAN, KIRIM, LANGKAH, LAYANAN, metadata, revalidate, USP (+13 more)

### Community 59 - "chat.ts"
Cohesion: 0.20
Nodes (16): angka(), ChatDeps, ChatReply, CHIPS_AWAL, has(), jawab(), KODE_BOLEH, kotaDi() (+8 more)

### Community 60 - "admin-actions.ts"
Cohesion: 0.09
Nodes (34): GET(), aturHubTransit(), aturTempo(), batalkanBayar(), buatPetugas(), catatBayar(), flag(), go() (+26 more)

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
Cohesion: 0.05
Nodes (35): build_design_tokens(), _button_outline_text_color(), _contrast_ratio(), _css_font_family(), _derive_dark_palette(), _detect_page_type(), format_markdown(), format_master_md() (+27 more)

### Community 65 - "arus.ts"
Cohesion: 0.23
Nodes (14): Aksi, aksiBerikut(), ArahArus, arahArus(), BarisArus, FASE_KELUAR, FASE_MASUK, FaseArus (+6 more)

### Community 66 - "Analisis kekurangan aplikasi (November 2026)"
Cohesion: 0.50
Nodes (3): Analisis kekurangan aplikasi (November 2026), Prioritas berikutnya, Sudah ditutup di putaran ini

### Community 68 - "panduan-lanjutan.tsx"
Cohesion: 0.29
Nodes (6): DATA_A, ARTIKEL_LANJUTAN, DATA_B, Bagian, Data, LAYANAN

### Community 69 - "StaffShell.tsx"
Cohesion: 0.15
Nodes (16): Ctx, NavIndukProvider(), useNavInduk(), StaffHeader(), Me, StaffShell(), Tab, TabTopik() (+8 more)

### Community 70 - "web/package.json"
Cohesion: 0.09
Nodes (29): dependencies, bwip-js@^4.11.4, @kamil/core@*, next@^15.1.0, react@^19.0.0, react-dom@^19.0.0, @supabase/ssr@^0.6.1, @supabase/supabase-js@^2.119.0 (+21 more)

### Community 71 - "LamarForm.tsx"
Cohesion: 0.22
Nodes (7): kirimLamaran(), LamarHasil, s(), bacaPdf(), kecilkan(), LamarForm(), pilihBerkas()

### Community 72 - "ManifestPindai.tsx"
Cohesion: 0.24
Nodes (10): pindaiManifest(), Lacak(), metadata, ManifestPindai(), Pemindai, PemindaiPublik(), ResiForm(), isManifestCode() (+2 more)

### Community 73 - "KondisiForm.tsx"
Cohesion: 0.20
Nodes (9): kecilkan(), KONDISI, tambah(), Inspection, InspectionStage, isProblem(), KEMASAN_LABEL, KONDISI_LABEL (+1 more)

### Community 75 - "DesignSystemGenerator"
Cohesion: 0.09
Nodes (7): DesignSystemGenerator, _filter_anti_patterns_for_mode(), _resolve_dial(), apply_decision_rules(), _object_without_duplicates(), parse_decision_rules(), _validate_action()

### Community 76 - "Toast.tsx"
Cohesion: 0.18
Nodes (11): JENIS, kirimCalonMitra(), MitraHasil, s(), MitraForm(), TargetForm(), Api, Ctx (+3 more)

### Community 77 - "CariPilih"
Cohesion: 0.40
Nodes (9): CariPilih(), ambil(), buka(), pasang(), pasangChip(), pindai(), sinkron(), Item (+1 more)

### Community 78 - "calon-mitra/page.tsx"
Cohesion: 0.29
Nodes (7): ST, ubahCalonMitra(), metadata, CalonMitra, CalonMitraKartu(), JENIS, STATUS_MITRA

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
Cohesion: 0.12
Nodes (27): Cari(), Hit, Man, metadata, iso(), Komisi(), metadata, Row (+19 more)

### Community 85 - "lib/repo.ts"
Cohesion: 0.14
Nodes (20): ASAL_HARGA, AsalHarga, Baris, cariHarga(), cariHargaBalik(), CATATAN_BALIK, CATATAN_KELOMPOK, DAFTAR_HARGA (+12 more)

### Community 86 - "publicRpc.ts"
Cohesion: 0.11
Nodes (18): kirimNilai(), NilaiHasil, kirimVendor(), dynamic, Info, metadata, MODA, Vendor() (+10 more)

### Community 87 - "ref_playwright"
Cohesion: 0.25
Nodes (3): { chromium }, { chromium, devices }, PAGES

### Community 88 - "core/package.json"
Cohesion: 0.09
Nodes (18): dependencies, zod@^3.23.0, devDependencies, typescript@^5.6.0, vitest@^2.1.0, typescript, main, name (+10 more)

### Community 89 - "publicRpc.ts"
Cohesion: 0.13
Nodes (21): Armada, metadata, batalTugasJemput(), catatJemput(), jejakJemput(), laporTugasJemput(), ST, tugaskanJemput() (+13 more)

### Community 90 - "pegawai/page.tsx"
Cohesion: 0.06
Nodes (43): Akun(), hpTampil(), inisial(), metadata, Profil, tgl(), tglJam(), GET() (+35 more)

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

### Community 97 - "app/actions.ts"
Cohesion: 0.24
Nodes (14): back(), buatResi(), catatTerima(), lanjut(), num(), periksa(), serahkan(), terbitkanInvoice() (+6 more)

### Community 98 - "harga-publik/page.tsx"
Cohesion: 0.30
Nodes (8): back(), segarkan(), simpanCatatan(), simpanHarga(), tambahHarga(), ASAL, Baris, metadata

### Community 99 - "TabBar.tsx"
Cohesion: 0.31
Nodes (7): Sidebar(), Tab, DenganParam(), IsiTab(), Tab, TabBar(), isActive()

### Community 100 - "server.ts"
Cohesion: 0.05
Nodes (23): gantiQr(), dynamic, metadata, metadata, METODE, Row, hapusResi(), Baris (+15 more)

### Community 101 - "next"
Cohesion: 0.06
Nodes (27): metadata, NAMA, Row, Cabang, dynamic, metadata, STATUS, metadata (+19 more)

### Community 102 - "kehadiran/[id]/page.tsx"
Cohesion: 0.36
Nodes (7): D, dynamic, fmt(), KehadiranPegawai(), metadata, ok(), tgl()

### Community 103 - "status.ts"
Cohesion: 0.14
Nodes (17): ACTION_LABEL, CAN_CREATE_ORDER, CAN_PRINT_LABEL, NextAction, nextAction(), OWNER_ROLE, OWNER_VIEW, PERAN_BARU (+9 more)

### Community 106 - "laporan.cjs"
Cohesion: 0.38
Nodes (6): { chromium }, data, esc(), fs, img(), sections

### Community 107 - "SubmitButton.tsx"
Cohesion: 0.27
Nodes (8): back(), done(), laporKendala(), selesaikanKendala(), kecilkan(), tambah(), Issue, JENIS

### Community 108 - "jemput/aksi.ts"
Cohesion: 0.50
Nodes (5): JemputHasil, kirimJemput(), s(), JemputForm(), LAYANAN_JEMPUT

### Community 109 - "arus/page.tsx"
Cohesion: 0.12
Nodes (9): Arus(), IKON_FASE, metadata, MODA, MODA_KEY, Param, PERAN_ARUS, Row (+1 more)

### Community 110 - "Pemindai.tsx"
Cohesion: 0.16
Nodes (7): cariKode(), metadata, bunyi(), HasilCari, HINTS, Pemindai(), Props

### Community 111 - "klaim/aksi.ts"
Cohesion: 0.50
Nodes (5): kirimKlaim(), KlaimHasil, s(), KlaimForm(), JENIS_KLAIM

### Community 112 - "app/baru/page.tsx"
Cohesion: 0.17
Nodes (12): back(), batalkanResi(), FIELD, ubahResi(), D, NAMA, Rev, Area (+4 more)

### Community 114 - "Keputusan bisnis dan utang teknis"
Cohesion: 0.33
Nodes (5): Gagasan yang disetujui untuk dipertimbangkan (belum dikerjakan), Keputusan bisnis dan utang teknis, Keputusan yang berlaku, Selesai (Des 2026), Utang teknis dan hal yang belum selesai

### Community 115 - "resi/[id]/cetak/page.tsx"
Cohesion: 0.15
Nodes (12): dynamic, M, metadata, dynamic, M, metadata, Cetak(), D (+4 more)

### Community 116 - "[resi]/page.tsx"
Cohesion: 0.15
Nodes (15): dynamic, POST(), GET(), dynamic, generateMetadata(), P, Track(), JalurKiriman() (+7 more)

### Community 117 - "src/app/layout.tsx"
Cohesion: 0.16
Nodes (12): metadata, RootLayout(), viewport, Bar(), NavProgress(), hariIni(), PromptEvent, PwaRegister() (+4 more)

### Community 118 - "JenisKiriman.tsx"
Cohesion: 0.38
Nodes (5): DataKendaraan(), V, JenisKiriman(), Kat, PILIHAN

### Community 119 - "audit-semua-peran.cjs"
Cohesion: 0.17
Nodes (8): AKUN, { chromium, devices }, fs, PUBLIK, TAUTAN, bwip, { chromium }, fs

### Community 120 - "_resolve_color_mode"
Cohesion: 0.33
Nodes (3): _query_wants_dark(), _resolve_color_mode(), _style_is_dark_primary()

### Community 121 - "status.ts"
Cohesion: 0.14
Nodes (12): acceptHandover(), Actor, ALLOWED_ACTORS, Custody, Handover, HandoverState, indexOfStatus(), initiateHandover() (+4 more)

### Community 123 - "HitungVolume.tsx"
Cohesion: 0.60
Nodes (3): f(), HitungVolume(), n()

### Community 125 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, start, typecheck

### Community 126 - "kas/page.tsx"
Cohesion: 0.23
Nodes (11): cocokkan(), cocokkanKas(), go(), num(), selisihKas(), tutupKas(), metadata, PILL (+3 more)

### Community 127 - "rekrutmen/page.tsx"
Cohesion: 0.19
Nodes (7): metadata, aturPosisi(), D, lama(), metadata, WARNA, PosisiBaris()

### Community 128 - "Peta arsitektur"
Cohesion: 0.25
Nodes (7): Alur data, Gambaran besar, Peta arsitektur, Peta folder, Tabel penting, Tampilan, Variabel lingkungan

### Community 129 - "app/baru/page.tsx"
Cohesion: 0.21
Nodes (7): cariLangganan(), Langganan, metadata, MetodeBayar(), PengirimLangganan(), RincianBarang(), SuratJalanField()

### Community 130 - "app/app/layout.tsx"
Cohesion: 0.28
Nodes (8): AppLayout(), dynamic, metadata, Pusat(), Sortir(), MenuKaca(), getMe, getPending

### Community 131 - "InvoiceForm.tsx"
Cohesion: 0.50
Nodes (4): Baris, InvoiceForm(), rp(), SARAN

### Community 133 - "PodForm.tsx"
Cohesion: 0.50
Nodes (3): kecilkan(), PodForm(), pilihFoto()

### Community 134 - "ModaField.tsx"
Cohesion: 0.67
Nodes (3): modaTersedia(), ModaField(), SEMUA

### Community 135 - "TeruskanPanel.tsx"
Cohesion: 0.50
Nodes (3): Hub, Leg, MODA

### Community 136 - "testimoni.ts"
Cohesion: 0.21
Nodes (9): BuktiShowcase(), JENIS, jenisDari(), pecahRute(), POIN, Baris, BAWAAN, BAWAAN_FILES (+1 more)

### Community 137 - "Icon"
Cohesion: 0.07
Nodes (78): QrAbsen(), ArmadaHalaman(), Baru(), BayarTujuan(), CalonMitra(), Cod(), DariDepo(), DepoLangsung() (+70 more)

### Community 138 - "alur-kasir-keuangan.cjs"
Cohesion: 0.18
Nodes (8): asUser(), { chromium }, DB, { execFileSync }, fs, ok(), sepat(), sql()

### Community 139 - "KlaimKartu.tsx"
Cohesion: 0.31
Nodes (8): ST, ubahKlaim(), usulKlaim(), metadata, JENIS, Klaim, KlaimKartu(), STATUS_KLAIM

### Community 140 - "PublikLayout"
Cohesion: 0.20
Nodes (7): PublikLayout(), AutoLabel(), Gerak(), GoogleTag(), Window, PolesUI(), rapikan()

### Community 141 - "owner.ts"
Cohesion: 0.39
Nodes (6): buildInsights(), idr(), Insight, OwnerDashboard, percentChange(), rupiahRingkas()

### Community 142 - "site.ts"
Cohesion: 0.29
Nodes (4): GET(), revalidate, SEGMEN, SITE_URL

### Community 143 - "Calculator.tsx"
Cohesion: 0.32
Nodes (7): Calculator(), hitung(), emptyItem(), Item, num(), Result, Route

### Community 144 - "unduh/route.ts"
Cohesion: 0.38
Nodes (5): Baris, Ekspor, GET(), sel(), wkt()

### Community 145 - "fake-supabase.mjs"
Cohesion: 0.05
Nodes (35): hapusLamaran(), ubahLamaran(), Lamaran, LamaranKartu(), b64(), here, jwt(), pool (+27 more)

### Community 146 - "LabelStudio.tsx"
Cohesion: 0.33
Nodes (5): Label(), LabelData, LabelStudio(), Ukuran, UKURAN

### Community 148 - "bayar-tujuan/actions.ts"
Cohesion: 0.60
Nodes (4): go(), kasirCatatBayar(), num(), tandaiSudahBayar()

### Community 149 - "kehadiran/route.ts"
Cohesion: 0.83
Nodes (3): GET(), ok(), sel()

## Knowledge Gaps
- **10 isolated node(s):** `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1062 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `app/baru/page.tsx`, `alokasi/page.tsx`, `app/app/layout.tsx`, `rupiah`, `(publik)/[slug]/page.tsx`, `FollowupCard.tsx`, `PeranDashboard.tsx`, `Icon`, `waLink`, `KlaimKartu.tsx`, `konten/actions.ts`, `ringkasan/page.tsx`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `timbang/page.tsx`, `kehadiran/page.tsx`, `fake-supabase.mjs`, `auth.ts`, `bayar-tujuan/actions.ts`, `brand.ts`, `ResiStepper.tsx`, `alokasi/page.tsx`, `getRoutePairs`, `input-absen/page.tsx`, `ongkir/page.tsx`, `OwnerDashboard.tsx`, `resi/[id]/page.tsx`, `Icon.tsx`, `StaffHome.tsx`, `lib/seo.ts`, `publicView.ts`, `pusat/page.tsx`, `waLink`, `llms.txt/route.ts`, `(publik)/page.tsx`, `admin-actions.ts`, `AbsenForm.tsx`, `PublikLayout`, `panduan-lanjutan.tsx`, `StaffShell.tsx`, `web/package.json`, `ManifestPindai.tsx`, `site.ts`, `calon-mitra/page.tsx`, `cod/page.tsx`, `halamanDari`, `publicRpc.ts`, `publicRpc.ts`, `pegawai/page.tsx`, `PanduanAwal.tsx`, `app/actions.ts`, `harga-publik/page.tsx`, `TabBar.tsx`, `server.ts`, `kehadiran/[id]/page.tsx`, `SubmitButton.tsx`, `arus/page.tsx`, `Pemindai.tsx`, `app/baru/page.tsx`, `resi/[id]/cetak/page.tsx`, `[resi]/page.tsx`, `src/app/layout.tsx`, `middleware.ts`, `kas/page.tsx`, `rekrutmen/page.tsx`?**
  _High betweenness centrality (0.175) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `requireRole()` (e.g. with `Dokumen proyek (baca sebelum mengubah)` and `Matriks peran × halaman`) actually correct?**
  _`requireRole()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `alokasi/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05388151174668029 - nodes in this community are weakly interconnected._
- **Why does `react` connect `src/app/layout.tsx` to `FollowupCard.tsx`, `alokasi/page.tsx`, `InvoiceForm.tsx`, `rupiah`, `app/baru/page.tsx`, `ModaField.tsx`, `PodForm.tsx`, `testimoni.ts`, `lib/seo.ts`, `Icon`, `waLink`, `PublikLayout`, `KlaimKartu.tsx`, `konten/actions.ts`, `Calculator.tsx`, `karyawan/actions.ts`, `fake-supabase.mjs`, `LabelStudio.tsx`, `manifest/[id]/page.tsx`, `timbang/page.tsx`, `brand.ts`, `ResiStepper.tsx`, `alokasi/page.tsx`, `getRoutePairs`, `OwnerDashboard.tsx`, `Icon.tsx`, `StaffHome.tsx`, `PeranDashboard.tsx`, `pusat/page.tsx`, `llms.txt/route.ts`, `(publik)/page.tsx`, `AbsenForm.tsx`, `StaffShell.tsx`, `web/package.json`, `LamarForm.tsx`, `ManifestPindai.tsx`, `KondisiForm.tsx`, `Toast.tsx`, `CariPilih`, `calon-mitra/page.tsx`, `publicRpc.ts`, `publicRpc.ts`, `PanduanAwal.tsx`, `TabBar.tsx`, `server.ts`, `next`, `SubmitButton.tsx`, `jemput/aksi.ts`, `Pemindai.tsx`, `klaim/aksi.ts`, `app/baru/page.tsx`, `[resi]/page.tsx`, `JenisKiriman.tsx`, `HitungVolume.tsx`, `rekrutmen/page.tsx`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `pusat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07671957671957672 - nodes in this community are weakly interconnected._
- **Why does `staffRpc()` connect `admin-actions.ts` to `app/baru/page.tsx`, `alokasi/page.tsx`, `app/app/layout.tsx`, `rupiah`, `FollowupCard.tsx`, `PeranDashboard.tsx`, `Icon`, `KlaimKartu.tsx`, `konten/actions.ts`, `ringkasan/page.tsx`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `unduh/route.ts`, `kehadiran/page.tsx`, `fake-supabase.mjs`, `auth.ts`, `bayar-tujuan/actions.ts`, `kehadiran/route.ts`, `brand.ts`, `alokasi/page.tsx`, `input-absen/page.tsx`, `OwnerDashboard.tsx`, `resi/[id]/page.tsx`, `Icon.tsx`, `StaffHome.tsx`, `pusat/page.tsx`, `timbang/page.tsx`, `calon-mitra/page.tsx`, `cod/page.tsx`, `halamanDari`, `publicRpc.ts`, `pegawai/page.tsx`, `app/actions.ts`, `harga-publik/page.tsx`, `server.ts`, `next`, `kehadiran/[id]/page.tsx`, `SubmitButton.tsx`, `arus/page.tsx`, `Pemindai.tsx`, `app/baru/page.tsx`, `resi/[id]/cetak/page.tsx`, `kas/page.tsx`, `rekrutmen/page.tsx`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._