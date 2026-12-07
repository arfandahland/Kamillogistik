# Graph Report - Kamillogistik  (2026-12-07)

## Corpus Check
- 1670 files · ~587,644 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 42 file(s) not represented in the graph (top: .csv 35, (none) 4, .example 1)

## Summary
- 2696 nodes · 6913 edges · 142 communities (129 shown, 13 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2ab25951`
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
- chat.ts
- konten/actions.ts
- akun/page.tsx
- Naskah Narasi: Alur Kerja Kamil Logistik Express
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
- [resi]/page.tsx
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
- KondisiForm.tsx
- Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik
- vercel.json
- app/baru/page.tsx
- (publik)/page.tsx
- laporan/page.tsx
- staffRpc
- skenario.cjs
- Per peran
- AbsenForm.tsx
- design_system.py
- arus.ts
- Analisis kekurangan aplikasi (November 2026)
- auth.ts
- StaffShell.tsx
- web/package.json
- brand.ts
- SubmitButton.tsx
- requireRole
- timbang/page.tsx
- DesignSystemGenerator
- Toast.tsx
- resi/[id]/page.tsx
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
- BM25
- pegawai/page.tsx
- Runbook: menjalankan, menguji, memasang, memulihkan
- PanduanAwal.tsx
- Pre-Delivery Checklist (canonical — the only one)
- Quick Reference
- search.py
- ui-ux-designer.md
- StaffHome.tsx
- arus/page.tsx
- harga-publik/page.tsx
- server.ts
- ringkasan/page.tsx
- audit-tampilan.cjs
- status.ts
- sw.js
- karir.ts
- laporan.cjs
- margin/page.tsx
- panduan-lanjutan.tsx
- BiayaManifest.tsx
- app/baru/page.tsx
- chat.test.ts
- Keputusan bisnis dan utang teknis
- BackLink.tsx
- lib/repo.ts
- src/app/layout.tsx
- kehadiran/[id]/page.tsx
- audit-semua-peran.cjs
- _resolve_color_mode
- jemput/aksi.ts
- klaim/aksi.ts
- kas/page.tsx
- rekrutmen/page.tsx
- JenisKiriman.tsx
- Peta arsitektur
- _flatten_tokens
- fake-supabase.mjs
- keputusan/page.tsx
- alur-kasir-keuangan.cjs
- next
- staffText.ts
- LamarForm.tsx
- resi/[id]/cetak/page.tsx
- InvoiceDocument.tsx
- laba-rugi/page.tsx
- bayar-tujuan/actions.ts
- kehadiran/route.ts
- ekspor/[jenis]/route.ts
- lamaran/page.tsx
- PengirimLangganan.tsx
- InvoiceForm.tsx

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
- `Alur data` --references--> `publicRpc()`  [INFERRED]
  docs/PETA-ARSITEKTUR.md → apps/web/src/lib/publicRpc.ts
- `Matriks peran × halaman` --references--> `requireRole()`  [INFERRED]
  docs/MATRIKS-PERAN.md → apps/web/src/lib/auth.ts
- `Alur data` --references--> `requireRole()`  [INFERRED]
  docs/PETA-ARSITEKTUR.md → apps/web/src/lib/auth.ts

## Import Cycles
- None detected.

## Communities (142 total, 13 thin omitted)

### Community 0 - "CLAUDE.md"
Cohesion: 0.25
Nodes (7): Agen desain UI/UX, Dokumen proyek (baca sebelum mengubah), graphify, Poles tampilan lebih terang (arahan pemilik, Des 2026), Skill Taste (design-taste-frontend), Skill UI/UX Pro Max, Tema Malam Kamil (arahan pemilik, 23 Nov 2026)

### Community 1 - "FollowupCard.tsx"
Cohesion: 0.22
Nodes (14): tandaiDihubungi(), FollowupCard(), FOLLOWUP_LABEL, FollowupItem, FollowupKind, followupLink(), followupMessage(), rp() (+6 more)

### Community 2 - "alokasi/page.tsx"
Cohesion: 0.05
Nodes (83): BelumDitagih(), metadata, PksSiap, Row, SUMBER, metadata, SJDariMV(), Alokasi() (+75 more)

### Community 3 - "pusat.ts"
Cohesion: 0.06
Nodes (38): AppLayout(), dynamic, metadata, Hari, metadata, Pusat(), MenuKaca(), RingkasanHari (+30 more)

### Community 4 - "tagihan/[id]/page.tsx"
Cohesion: 0.15
Nodes (26): KorporatDetail(), Detail, metadata, STATUS, TagihanDetail(), LABEL, metadata, Row (+18 more)

### Community 5 - "(publik)/[slug]/page.tsx"
Cohesion: 0.11
Nodes (39): dynamicParams, find(), generateMetadata(), generateStaticParams(), revalidate, RoutePage(), WilayahPage(), serviceLd() (+31 more)

### Community 6 - "flow.cjs"
Cohesion: 0.18
Nodes (11): act(), { chromium }, ctxFor(), invoiceKasir(), login(), noOverflow(), ok(), pilihTujuan() (+3 more)

### Community 7 - "seed.ts"
Cohesion: 0.13
Nodes (17): Place, Repo, RouteService, ShipmentRecord, TrackEvent, buildEvents(), DEMO_SHIPMENTS, ev() (+9 more)

### Community 8 - "HubDashboard.tsx"
Cohesion: 0.31
Nodes (8): Spark(), Agenda, HubDashboard(), HubData, jam(), PERAN, STMAN, wkt()

### Community 9 - "lib/seo.ts"
Cohesion: 0.15
Nodes (22): metadata, Kontak(), metadata, TABS, KOMITMEN, metadata, Tentang(), AngkaHitung() (+14 more)

### Community 10 - "chat.ts"
Cohesion: 0.14
Nodes (21): dynamic, POST(), PEMBAGI_VOLUME, angka(), ChatCtx, ChatDeps, ChatReply, CHIPS_AWAL (+13 more)

### Community 11 - "konten/actions.ts"
Cohesion: 0.08
Nodes (37): geserKonten(), hapusKonten(), Hasil, muatBawaan(), segar(), simpanKonten(), Konten(), metadata (+29 more)

### Community 12 - "akun/page.tsx"
Cohesion: 0.15
Nodes (16): ke(), ubahProfil(), Akun(), hpTampil(), inisial(), metadata, Profil, tgl() (+8 more)

### Community 13 - "Naskah Narasi: Alur Kerja Kamil Logistik Express"
Cohesion: 0.13
Nodes (14): Bagian 01: Alur Resi Kamil Logistik Express, Bagian 02: Peta Besar, Bagian 03: Sebelum Resi Terbit, Bagian 04: Kasir Menerbitkan Resi, Bagian 05: Gudang Asal, Bagian 06: Urusan Uang, Bagian 07: Manifest dan Keberangkatan, Bagian 08: Perjalanan dan Tiba (+6 more)

### Community 14 - "manifest/[id]/page.tsx"
Cohesion: 0.08
Nodes (45): DariDepo(), metadata, aksiCatatanDepo(), catatBarangLangsung(), catatSelisih(), tutupSelisih(), DepoLangsung(), metadata (+37 more)

### Community 15 - "karyawan/actions.ts"
Cohesion: 0.18
Nodes (18): HasilKaryawan, koreksiAbsen(), OFFSET, resetPin(), segarkan(), simpanCabang(), simpanKaryawan(), ubahAktif() (+10 more)

### Community 16 - "panduan.tsx"
Cohesion: 0.09
Nodes (29): GET(), revalidate, GET(), revalidate, LayananIndex(), metadata, metadata, PetaSitus() (+21 more)

### Community 17 - "kehadiran/page.tsx"
Cohesion: 0.24
Nodes (11): Cab, dynamic, fmtMenit(), Hari, Kehadiran(), metadata, ok(), Peg (+3 more)

### Community 18 - "tariff.ts"
Cohesion: 0.15
Nodes (14): DEMO_ROUTES, applyRounding(), assertPositiveFinite(), calculateTariff(), DEFAULT_VOLUMETRIC_DIVISOR, Dimensions, PieceInput, RoundingMode (+6 more)

### Community 19 - "auth.ts"
Cohesion: 0.13
Nodes (20): angka(), daftarKorporat(), hapusTarifKhusus(), portalAksi(), simpanArgs(), simpanTarifKhusus(), ubahBasisTagih(), ubahKorporat() (+12 more)

### Community 20 - "steps"
Cohesion: 0.11
Nodes (17): SITE_URL, jobs, uji, name, on, pull_request, push, branches (+9 more)

### Community 21 - "brand.ts"
Cohesion: 0.09
Nodes (26): keluar(), GET(), dynamic, Masuk, masukGoogle(), metadata, PESAN, Icon() (+18 more)

### Community 22 - "ResiStepper.tsx"
Cohesion: 0.31
Nodes (6): Proses(), ICON, ResiStepper(), SHORT, SHORT_MODA, statusLabel()

### Community 23 - "alokasi/page.tsx"
Cohesion: 0.27
Nodes (27): angka(), balik(), buatLinkVendor(), cabutLinkVendor(), daftarSJ(), desimal(), flag(), go() (+19 more)

### Community 24 - "ongkir/page.tsx"
Cohesion: 0.07
Nodes (16): POST(), metadata, Ongkir(), Calculator(), hitung(), emptyItem(), Item, num() (+8 more)

### Community 25 - "input-absen/page.tsx"
Cohesion: 0.21
Nodes (9): inputAbsen(), waktuOk(), Cab, dynamic, Hari, InputAbsen(), metadata, SUMBER (+1 more)

### Community 26 - "chat.ts"
Cohesion: 0.12
Nodes (25): KodeResi(), PemindaiPublik(), BULAN, CaraMasuk, explainResi(), formatResi(), isManifestCode(), isValidResi() (+17 more)

### Community 27 - "Panduan untuk Pak Kamil (cukup lewat HP)"
Cohesion: 0.12
Nodes (15): Animasi proses, Aplikasi petugas (alamat: `/masuk`), Bagaimana sistem ini dijalankan, Cara minta perubahan (selalu lewat chat dengan Claude), Dashboard Pemilik (hanya memantau), Hal yang perlu diketahui, Invoice dan pembayaran, Lowongan kerja, konten website, dan akun baru (+7 more)

### Community 28 - "OwnerDashboard.tsx"
Cohesion: 0.11
Nodes (28): Fin, Keuangan(), metadata, Pratinjau(), sample(), AreaChart(), BarChart(), BULAN (+20 more)

### Community 29 - "Login dengan Gmail (Google)"
Cohesion: 0.25
Nodes (7): 1. Buat kunci di Google Cloud, 2. Aktifkan di Supabase, 3. Alamat kembali, 4. Matikan pendaftaran bebas (penting), 5. Nyalakan tombol, Cara pakai, Login dengan Gmail (Google)

### Community 30 - "app/actions.ts"
Cohesion: 0.28
Nodes (14): back(), buatResi(), catatTerima(), lanjut(), num(), periksa(), serahkan(), terbitkanInvoice() (+6 more)

### Community 31 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, incremental, isolatedModules, jsx, lib, paths, plugins (+4 more)

### Community 32 - "Kamil Logistik Express"
Cohesion: 0.17
Nodes (11): Berikutnya, Catatan data (perlu konfirmasi Fase 0), Fitur inti, Fitur tambahan (migrasi 014-018), Identitas visual (dari materi promosi), Kamil Logistik Express, Keamanan dan uji penetrasi, Pricelist dan data (+3 more)

### Community 33 - "getRoutePairs"
Cohesion: 0.13
Nodes (15): Hub(), metadata, revalidate, Jadwal(), metadata, revalidate, alt, contentType (+7 more)

### Community 34 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noEmit, noUncheckedIndexedAccess, resolveJsonModule, skipLibCheck (+2 more)

### Community 35 - "core.py"
Cohesion: 0.06
Nodes (32): _contains_phrase(), detect_domain(), _domain_keywords(), _exact_match_diagnostic(), _exact_row_identity(), _exact_stack_identifier(), _file_signature(), _get_bm25() (+24 more)

### Community 36 - "[resi]/page.tsx"
Cohesion: 0.25
Nodes (9): GET(), dynamic, generateMetadata(), P, Track(), JalurKiriman(), kunciIp(), lacakDenganJaga (+1 more)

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
Cohesion: 0.19
Nodes (26): Beranda(), KendalaBadge(), Angka(), DepoDash(), DepoData, GudangDash(), GudangData, jam() (+18 more)

### Community 49 - "validate_data.py"
Cohesion: 0.09
Nodes (38): _catalog_date(), _check_app_interface_contract(), _check_catalog_contract(), _check_catalog_summary(), _check_chart_contract(), _check_color_contract(), _check_core_data_contract(), _check_file() (+30 more)

### Community 52 - "Peta 25 fitur untuk tiap akun"
Cohesion: 0.13
Nodes (14): 1. Pemilik (hanya memantau), 2. Kepala gudang (Manajer), 3. Kasir (mitra), 4. Kurir, 5. Staf gudang, 6. Sopir kontainer, 7. HRD, 8. Admin konten (+6 more)

### Community 53 - "waNumber"
Cohesion: 0.07
Nodes (39): Armada, ArmadaHalaman(), metadata, ST, ubahCalonMitra(), CalonMitra(), metadata, batalTugasJemput() (+31 more)

### Community 54 - "KondisiForm.tsx"
Cohesion: 0.20
Nodes (10): kecilkan(), KONDISI, KondisiForm(), tambah(), Inspection, InspectionStage, isProblem(), KEMASAN_LABEL (+2 more)

### Community 55 - "Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik"
Cohesion: 0.10
Nodes (20): 0. Ringkasan untuk rapat (1 halaman), 10. Keputusan yang dibutuhkan dari tim, 11. Yang belum saya verifikasi dari kode, 1. Peran dan jobdesk MV, 2.1 Atribut wajib tiap pengiriman, 2.2 Masalah yang ditemukan di kode saat ini, 2.3 Matriks akses modul MV, 2.4 Penjualan per cabang: terkelompok dan filter pintar (+12 more)

### Community 57 - "app/baru/page.tsx"
Cohesion: 0.19
Nodes (9): modaTersedia(), Baru(), metadata, CaraMasukField(), MetodeBayar(), ModaField(), SEMUA, RincianBarang() (+1 more)

### Community 58 - "(publik)/page.tsx"
Cohesion: 0.18
Nodes (21): Home(), JANGKAUAN, KIRIM, LANGKAH, LAYANAN, metadata, revalidate, USP (+13 more)

### Community 59 - "laporan/page.tsx"
Cohesion: 0.32
Nodes (11): akhirBulan(), awalBulan(), bulanIni(), EKSPOR, geser(), iso(), Laporan, LaporanPemilik() (+3 more)

### Community 60 - "staffRpc"
Cohesion: 0.07
Nodes (25): GET(), aturHubTransit(), aturTempo(), batalkanBayar(), buatPetugas(), catatBayar(), flag(), go() (+17 more)

### Community 61 - "skenario.cjs"
Cohesion: 0.23
Nodes (11): act(), { chromium }, direction(), fs, login(), ok(), periksaDulu(), pick() (+3 more)

### Community 62 - "Per peran"
Cohesion: 0.12
Nodes (15): Admin Depo, Audit tugas dan fitur per akun (usulan, 7 Des 2026), CS/Sales, Finance, Hal lintas peran, HRD, Kasir, Konten (+7 more)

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

### Community 68 - "auth.ts"
Cohesion: 0.07
Nodes (24): Catatan(), metadata, NAMA, Row, Man, metadata, Siap, metadata (+16 more)

### Community 69 - "StaffShell.tsx"
Cohesion: 0.09
Nodes (29): PublikLayout(), AutoLabel(), ChatBot(), Gerak(), Ctx, NavIndukProvider(), PolesUI(), rapikan() (+21 more)

### Community 70 - "web/package.json"
Cohesion: 0.05
Nodes (39): dependencies, bwip-js@^4.11.4, @kamil/core@*, next@^15.1.0, react@^19.0.0, react-dom@^19.0.0, @supabase/ssr@^0.6.1, @supabase/supabase-js@^2.119.0 (+31 more)

### Community 71 - "brand.ts"
Cohesion: 0.13
Nodes (24): NotFound(), BeratVolumetrik(), FAQ, metadata, Jemput(), metadata, metadata, Privasi() (+16 more)

### Community 72 - "SubmitButton.tsx"
Cohesion: 0.33
Nodes (7): back(), done(), laporKendala(), selesaikanKendala(), kecilkan(), KendalaLaporForm(), tambah()

### Community 73 - "requireRole"
Cohesion: 0.08
Nodes (47): BayarTujuan(), Cod(), DepoMasuk(), DepoMuat(), HapusResiPage(), HargaPublik(), PengaturanAbsen(), Kas() (+39 more)

### Community 74 - "timbang/page.tsx"
Cohesion: 0.07
Nodes (17): Baris, Ekspor, GET(), sel(), wkt(), cariBarangTimbang(), num(), timbangBarang() (+9 more)

### Community 75 - "DesignSystemGenerator"
Cohesion: 0.09
Nodes (7): DesignSystemGenerator, _filter_anti_patterns_for_mode(), _resolve_dial(), apply_decision_rules(), _object_without_duplicates(), parse_decision_rules(), _validate_action()

### Community 76 - "Toast.tsx"
Cohesion: 0.18
Nodes (11): JENIS, kirimCalonMitra(), MitraHasil, s(), MitraForm(), TargetForm(), Api, Ctx (+3 more)

### Community 77 - "resi/[id]/page.tsx"
Cohesion: 0.12
Nodes (4): Detail, METODE_BAYAR, PayInfo, Pod

### Community 78 - "index.ts"
Cohesion: 0.13
Nodes (17): Karir(), metadata, LANGKAH, MANFAAT, metadata, Mitra(), Buka, LamarCtx (+9 more)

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
Cohesion: 0.09
Nodes (32): Arus(), Cari(), Hit, Man, metadata, iso(), Komisi(), metadata (+24 more)

### Community 85 - "lib/repo.ts"
Cohesion: 0.14
Nodes (20): ASAL_HARGA, AsalHarga, Baris, cariHarga(), cariHargaBalik(), CATATAN_BALIK, CATATAN_KELOMPOK, DAFTAR_HARGA (+12 more)

### Community 86 - "vendor/[token]/page.tsx"
Cohesion: 0.13
Nodes (17): kirimNilai(), NilaiHasil, kirimVendor(), dynamic, Info, metadata, MODA, Vendor() (+9 more)

### Community 87 - "ref_playwright"
Cohesion: 0.25
Nodes (3): { chromium }, { chromium, devices }, PAGES

### Community 88 - "core/package.json"
Cohesion: 0.09
Nodes (18): dependencies, zod@^3.23.0, devDependencies, typescript@^5.6.0, vitest@^2.1.0, typescript, main, name (+10 more)

### Community 90 - "pegawai/page.tsx"
Cohesion: 0.13
Nodes (24): absen(), ajukanCuti(), aturShift(), hapusDokumen(), kembali(), putusCuti(), putusCutiPegawai(), selesai() (+16 more)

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

### Community 97 - "StaffHome.tsx"
Cohesion: 0.15
Nodes (15): metadata, Semua(), Pratinjau(), ArahKartu(), ArahLencana(), Posisi, POSISI_META, URUT (+7 more)

### Community 98 - "arus/page.tsx"
Cohesion: 0.09
Nodes (13): IKON_FASE, metadata, MODA, MODA_KEY, Param, PERAN_ARUS, Row, TUGAS (+5 more)

### Community 99 - "harga-publik/page.tsx"
Cohesion: 0.46
Nodes (5): back(), segarkan(), simpanCatatan(), simpanHarga(), tambahHarga()

### Community 100 - "server.ts"
Cohesion: 0.05
Nodes (33): metadata, METODE, Row, metadata, Row, ST, hapusResi(), Baris (+25 more)

### Community 101 - "ringkasan/page.tsx"
Cohesion: 0.27
Nodes (10): Day, Delta(), dynamic, geser(), iso(), metadata, nowWita(), P (+2 more)

### Community 102 - "audit-tampilan.cjs"
Cohesion: 0.17
Nodes (8): AKUN, { chromium }, fs, PILIH, VP, bwip, { chromium }, fs

### Community 103 - "status.ts"
Cohesion: 0.11
Nodes (24): Giliran, maskName(), MODA_KATA, PUBLIC_STEPS, stepDetail(), stepTitle(), toPublicTrack(), NextAction (+16 more)

### Community 105 - "karir.ts"
Cohesion: 0.22
Nodes (9): HRD_WA, HRD_WA_TAMPIL, KELOMPOK_POSISI, pesanKeHrd(), pesanKePelamar(), Posisi, POSISI, posisiDari() (+1 more)

### Community 106 - "laporan.cjs"
Cohesion: 0.38
Nodes (6): { chromium }, data, esc(), fs, img(), sections

### Community 107 - "margin/page.tsx"
Cohesion: 0.47
Nodes (5): Lap, Margin(), metadata, tglOk(), wita()

### Community 108 - "panduan-lanjutan.tsx"
Cohesion: 0.29
Nodes (6): DATA_A, ARTIKEL_LANJUTAN, DATA_B, Bagian, Data, LAYANAN

### Community 109 - "BiayaManifest.tsx"
Cohesion: 0.39
Nodes (6): hapusBiaya(), selesai(), tambahBiaya(), tujuan(), Biaya, JENIS_BIAYA

### Community 112 - "app/baru/page.tsx"
Cohesion: 0.17
Nodes (12): back(), batalkanResi(), FIELD, ubahResi(), D, NAMA, Rev, Area (+4 more)

### Community 114 - "Keputusan bisnis dan utang teknis"
Cohesion: 0.33
Nodes (5): Gagasan yang disetujui untuk dipertimbangkan (belum dikerjakan), Keputusan bisnis dan utang teknis, Keputusan yang berlaku, Selesai (Des 2026), Utang teknis dan hal yang belum selesai

### Community 115 - "BackLink.tsx"
Cohesion: 0.09
Nodes (25): gantiQr(), dynamic, metadata, QrAbsen(), Masuk, metadata, B, dynamic (+17 more)

### Community 116 - "lib/repo.ts"
Cohesion: 0.11
Nodes (17): GET(), alt, contentType, dynamic, Og(), size, publicRepo, usingRealData (+9 more)

### Community 117 - "src/app/layout.tsx"
Cohesion: 0.14
Nodes (18): metadata, RootLayout(), viewport, CariPilih(), ambil(), buka(), pasang(), pasangChip() (+10 more)

### Community 118 - "kehadiran/[id]/page.tsx"
Cohesion: 0.36
Nodes (7): D, dynamic, fmt(), KehadiranPegawai(), metadata, ok(), tgl()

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

### Community 126 - "kas/page.tsx"
Cohesion: 0.23
Nodes (11): cocokkan(), cocokkanKas(), go(), num(), selisihKas(), tutupKas(), metadata, PILL (+3 more)

### Community 127 - "rekrutmen/page.tsx"
Cohesion: 0.22
Nodes (7): aturPosisi(), D, lama(), metadata, Rekrutmen(), WARNA, PosisiBaris()

### Community 129 - "JenisKiriman.tsx"
Cohesion: 0.38
Nodes (5): DataKendaraan(), V, JenisKiriman(), Kat, PILIHAN

### Community 131 - "Peta arsitektur"
Cohesion: 0.18
Nodes (8): publicRpcCached(), Alur data, Gambaran besar, Peta arsitektur, Peta folder, Tabel penting, Tampilan, Variabel lingkungan

### Community 135 - "fake-supabase.mjs"
Cohesion: 0.08
Nodes (19): b64(), here, jwt(), pool, session(), userJson(), devDependencies, pg@^8.23.1 (+11 more)

### Community 137 - "keputusan/page.tsx"
Cohesion: 0.50
Nodes (3): Butir, Keputusan(), metadata

### Community 138 - "alur-kasir-keuangan.cjs"
Cohesion: 0.18
Nodes (8): asUser(), { chromium }, DB, { execFileSync }, fs, ok(), sepat(), sql()

### Community 140 - "next"
Cohesion: 0.07
Nodes (25): pindaiManifest(), go(), terimaDokumen(), metadata, metadata, Lacak(), metadata, Aksi (+17 more)

### Community 141 - "staffText.ts"
Cohesion: 0.11
Nodes (19): buildInsights(), idr(), Insight, OwnerDashboard, percentChange(), rupiahRingkas(), ACTION_LABEL, CAN_CREATE_ORDER (+11 more)

### Community 142 - "LamarForm.tsx"
Cohesion: 0.23
Nodes (7): kirimLamaran(), LamarHasil, s(), bacaPdf(), kecilkan(), LamarForm(), pilihBerkas()

### Community 144 - "resi/[id]/cetak/page.tsx"
Cohesion: 0.33
Nodes (5): Label(), LabelData, LabelStudio(), Ukuran, UKURAN

### Community 146 - "InvoiceDocument.tsx"
Cohesion: 0.33
Nodes (6): Pratinjau(), dynamic, metadata, PublicInvoice(), InvoiceActions(), InvoiceView

### Community 147 - "laba-rugi/page.tsx"
Cohesion: 0.32
Nodes (7): Grup, LabaRugi(), Lap, metadata, MODA, tglOk(), wita()

### Community 148 - "bayar-tujuan/actions.ts"
Cohesion: 0.60
Nodes (4): go(), kasirCatatBayar(), num(), tandaiSudahBayar()

### Community 149 - "kehadiran/route.ts"
Cohesion: 0.83
Nodes (3): GET(), ok(), sel()

### Community 152 - "ekspor/[jenis]/route.ts"
Cohesion: 0.27
Nodes (5): GET(), KOLOM, sel(), tgl(), tglOk()

### Community 153 - "lamaran/page.tsx"
Cohesion: 0.27
Nodes (9): hapusLamaran(), ubahLamaran(), Lamaran(), metadata, Lamaran, LamaranKartu(), LABEL_STATUS_LAMARAN, STATUS_LAMARAN (+1 more)

### Community 155 - "PengirimLangganan.tsx"
Cohesion: 0.70
Nodes (3): cariLangganan(), Langganan, PengirimLangganan()

### Community 157 - "InvoiceForm.tsx"
Cohesion: 0.50
Nodes (4): Baris, InvoiceForm(), rp(), SARAN

## Knowledge Gaps
- **10 isolated node(s):** `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1083 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `FollowupCard.tsx`, `alokasi/page.tsx`, `pusat.ts`, `tagihan/[id]/page.tsx`, `(publik)/[slug]/page.tsx`, `HubDashboard.tsx`, `keputusan/page.tsx`, `chat.ts`, `konten/actions.ts`, `akun/page.tsx`, `lib/seo.ts`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `panduan.tsx`, `kehadiran/page.tsx`, `InvoiceDocument.tsx`, `auth.ts`, `bayar-tujuan/actions.ts`, `laba-rugi/page.tsx`, `brand.ts`, `alokasi/page.tsx`, `ResiStepper.tsx`, `input-absen/page.tsx`, `lamaran/page.tsx`, `ongkir/page.tsx`, `OwnerDashboard.tsx`, `app/actions.ts`, `getRoutePairs`, `[resi]/page.tsx`, `PeranDashboard.tsx`, `waNumber`, `app/baru/page.tsx`, `(publik)/page.tsx`, `laporan/page.tsx`, `staffRpc`, `AbsenForm.tsx`, `auth.ts`, `StaffShell.tsx`, `web/package.json`, `brand.ts`, `SubmitButton.tsx`, `requireRole`, `timbang/page.tsx`, `resi/[id]/page.tsx`, `index.ts`, `cod/page.tsx`, `halamanDari`, `vendor/[token]/page.tsx`, `pegawai/page.tsx`, `PanduanAwal.tsx`, `StaffHome.tsx`, `arus/page.tsx`, `harga-publik/page.tsx`, `server.ts`, `ringkasan/page.tsx`, `margin/page.tsx`, `panduan-lanjutan.tsx`, `BiayaManifest.tsx`, `app/baru/page.tsx`, `BackLink.tsx`, `lib/repo.ts`, `src/app/layout.tsx`, `kehadiran/[id]/page.tsx`, `kas/page.tsx`, `rekrutmen/page.tsx`?**
  _High betweenness centrality (0.166) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `requireRole()` (e.g. with `Dokumen proyek (baca sebelum mengubah)` and `Matriks peran × halaman`) actually correct?**
  _`requireRole()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `alokasi/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.04644964782029316 - nodes in this community are weakly interconnected._
- **Why does `staffRpc()` connect `staffRpc` to `FollowupCard.tsx`, `alokasi/page.tsx`, `pusat.ts`, `tagihan/[id]/page.tsx`, `keputusan/page.tsx`, `konten/actions.ts`, `akun/page.tsx`, `next`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `kehadiran/page.tsx`, `auth.ts`, `bayar-tujuan/actions.ts`, `kehadiran/route.ts`, `laba-rugi/page.tsx`, `alokasi/page.tsx`, `ekspor/[jenis]/route.ts`, `input-absen/page.tsx`, `lamaran/page.tsx`, `PengirimLangganan.tsx`, `OwnerDashboard.tsx`, `brand.ts`, `app/actions.ts`, `PeranDashboard.tsx`, `waNumber`, `app/baru/page.tsx`, `laporan/page.tsx`, `auth.ts`, `SubmitButton.tsx`, `requireRole`, `timbang/page.tsx`, `resi/[id]/page.tsx`, `cod/page.tsx`, `halamanDari`, `pegawai/page.tsx`, `StaffHome.tsx`, `arus/page.tsx`, `harga-publik/page.tsx`, `server.ts`, `ringkasan/page.tsx`, `margin/page.tsx`, `BiayaManifest.tsx`, `app/baru/page.tsx`, `BackLink.tsx`, `kehadiran/[id]/page.tsx`, `kas/page.tsx`, `rekrutmen/page.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `pusat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05807200929152149 - nodes in this community are weakly interconnected._
- **Why does `bwip-js` connect `web/package.json` to `BackLink.tsx`, `audit-tampilan.cjs`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._