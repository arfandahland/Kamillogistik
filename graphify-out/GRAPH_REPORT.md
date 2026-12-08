# Graph Report - Kamillogistik  (2026-12-08)

## Corpus Check
- 1678 files · ~598,020 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 42 file(s) not represented in the graph (top: .csv 35, (none) 4, .example 1)

## Summary
- 2729 nodes · 6997 edges · 152 communities (137 shown, 15 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d8f0b435`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- CLAUDE.md
- FollowupCard.tsx
- penjualan/page.tsx
- pusat.ts
- brand.ts
- (publik)/[slug]/page.tsx
- flow.cjs
- seed.ts
- OwnerDashboard.tsx
- lib/seo.ts
- chat.ts
- konten/actions.ts
- udara/page.tsx
- Naskah Narasi: Alur Kerja Kamil Logistik Express
- manifest/[id]/page.tsx
- karyawan/actions.ts
- getRoutePairs
- kehadiran/page.tsx
- tariff.ts
- resi/[id]/page.tsx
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
- alokasi/page.tsx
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
- waNumber
- KondisiForm.tsx
- Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik
- vercel.json
- app/baru/page.tsx
- (publik)/page.tsx
- laporan/page.tsx
- korporat/[id]/page.tsx
- skenario.cjs
- Per peran
- AbsenForm.tsx
- design_system.py
- tinjau/page.tsx
- Analisis kekurangan aplikasi (November 2026)
- Daftar.tsx
- StaffShell.tsx
- web/package.json
- brand.ts
- ManifestPindai.tsx
- [resi]/page.tsx
- timbang/page.tsx
- DesignSystemGenerator
- LamarForm.tsx
- dependencies
- index.ts
- staffRpc
- Audit spesifikasi vs implementasi (Kamil Logistik)
- pentest.cjs
- UI/UX Pro Max - Design Intelligence
- format_ascii_box
- halamanDari
- lib/repo.ts
- publicRpc.ts
- ref_playwright
- core/package.json
- Pemindai.tsx
- pegawai/page.tsx
- Runbook: menjalankan, menguji, memasang, memulihkan
- PanduanAwal.tsx
- Pre-Delivery Checklist (canonical — the only one)
- Quick Reference
- search.py
- ui-ux-designer.md
- react
- arus/page.tsx
- harga-publik/page.tsx
- BackLink.tsx
- ringkasan/page.tsx
- audit-tampilan.cjs
- status.ts
- sw.js
- fake-supabase.mjs
- laporan.cjs
- akun/page.tsx
- panduan-lanjutan.tsx
- KendalaPanel.tsx
- pegawai/actions.ts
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
- BM25
- next
- HubDashboard.tsx
- kas/page.tsx
- TabBar.tsx
- middleware.ts
- scripts
- chat.test.ts
- Peta arsitektur
- _flatten_tokens
- owner.ts
- laba-rugi/page.tsx
- AbsenKartu.tsx
- Scene3D.tsx
- JenisKiriman.tsx
- alur-kasir-keuangan.cjs
- app/app/layout.tsx
- waLink
- staffText.ts
- Persiapan Simulasi Aplikasi
- bayar-tujuan/actions.ts
- keuangan/page.tsx
- pindai/actions.ts
- vendor/[token]/page.tsx
- PengirimLangganan.tsx
- LoginHelp.tsx
- kehadiran/route.ts
- owner/page.tsx
- ekspor/[jenis]/route.ts

## God Nodes (most connected - your core abstractions)
1. `staffRpc()` - 246 edges
2. `next` - 202 edges
3. `Icon()` - 145 edges
4. `requireRole()` - 123 edges
5. `react` - 94 edges
6. `BackLink()` - 84 edges
7. `tanggalWaktu()` - 69 edges
8. `SubmitButton()` - 55 edges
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

## Communities (152 total, 15 thin omitted)

### Community 0 - "CLAUDE.md"
Cohesion: 0.25
Nodes (7): Agen desain UI/UX, Dokumen proyek (baca sebelum mengubah), graphify, Poles tampilan lebih terang (arahan pemilik, Des 2026), Skill Taste (design-taste-frontend), Skill UI/UX Pro Max, Tema Malam Kamil (arahan pemilik, 23 Nov 2026)

### Community 1 - "FollowupCard.tsx"
Cohesion: 0.22
Nodes (14): tandaiDihubungi(), FollowupCard(), FOLLOWUP_LABEL, FollowupItem, FollowupKind, followupLink(), followupMessage(), rp() (+6 more)

### Community 2 - "penjualan/page.tsx"
Cohesion: 0.10
Nodes (36): Alokasi(), Baris, BAYAR, Cab, Isi(), Jual, metadata, Penjualan() (+28 more)

### Community 3 - "pusat.ts"
Cohesion: 0.07
Nodes (29): RingkasanHari, Aksi, AKUN, ARUS, BAYARTUJ, CARI, CODM, DARIDEPO (+21 more)

### Community 4 - "brand.ts"
Cohesion: 0.08
Nodes (40): metadata, PksSiap, Row, SUMBER, KorporatDetail(), KorporatFields(), metadata, STATUS_PEL (+32 more)

### Community 5 - "(publik)/[slug]/page.tsx"
Cohesion: 0.11
Nodes (42): dynamicParams, find(), generateMetadata(), generateStaticParams(), revalidate, RoutePage(), WilayahPage(), faqLd() (+34 more)

### Community 6 - "flow.cjs"
Cohesion: 0.18
Nodes (11): act(), { chromium }, ctxFor(), invoiceKasir(), login(), noOverflow(), ok(), pilihTujuan() (+3 more)

### Community 7 - "seed.ts"
Cohesion: 0.14
Nodes (16): routes(), Place, Repo, RouteService, ShipmentRecord, TrackEvent, buildEvents(), DEMO_SHIPMENTS (+8 more)

### Community 8 - "OwnerDashboard.tsx"
Cohesion: 0.15
Nodes (20): AreaChart(), BarChart(), BULAN, CountUp(), Donut(), HBars(), niceMax(), Series (+12 more)

### Community 9 - "lib/seo.ts"
Cohesion: 0.11
Nodes (29): GET(), revalidate, GET(), Kontak(), metadata, KOMITMEN, metadata, Tentang() (+21 more)

### Community 10 - "chat.ts"
Cohesion: 0.14
Nodes (21): dynamic, POST(), publicRepo, angka(), ChatCtx, ChatDeps, ChatReply, CHIPS_AWAL (+13 more)

### Community 11 - "konten/actions.ts"
Cohesion: 0.09
Nodes (34): geserKonten(), hapusKonten(), Hasil, muatBawaan(), segar(), simpanKonten(), BuktiShowcase(), JENIS (+26 more)

### Community 12 - "udara/page.tsx"
Cohesion: 0.33
Nodes (4): metadata, Unggahan, UnggahUdara(), AIR_STATUS

### Community 13 - "Naskah Narasi: Alur Kerja Kamil Logistik Express"
Cohesion: 0.13
Nodes (14): Bagian 01: Alur Resi Kamil Logistik Express, Bagian 02: Peta Besar, Bagian 03: Sebelum Resi Terbit, Bagian 04: Kasir Menerbitkan Resi, Bagian 05: Gudang Asal, Bagian 06: Urusan Uang, Bagian 07: Manifest dan Keberangkatan, Bagian 08: Perjalanan dan Tiba (+6 more)

### Community 14 - "manifest/[id]/page.tsx"
Cohesion: 0.08
Nodes (44): metadata, aksiCatatanDepo(), catatBarangLangsung(), catatSelisih(), tutupSelisih(), metadata, back(), berangkatManifest() (+36 more)

### Community 15 - "karyawan/actions.ts"
Cohesion: 0.12
Nodes (24): HasilKaryawan, koreksiAbsen(), OFFSET, resetPin(), resetWajah(), segarkan(), simpanCabang(), simpanKaryawan() (+16 more)

### Community 16 - "getRoutePairs"
Cohesion: 0.10
Nodes (19): Hub(), metadata, revalidate, Jadwal(), metadata, revalidate, alt, contentType (+11 more)

### Community 17 - "kehadiran/page.tsx"
Cohesion: 0.24
Nodes (11): Cab, dynamic, fmtMenit(), Hari, Kehadiran(), metadata, ok(), Peg (+3 more)

### Community 18 - "tariff.ts"
Cohesion: 0.14
Nodes (15): DEMO_ROUTES, applyRounding(), assertPositiveFinite(), calculateTariff(), DEFAULT_VOLUMETRIC_DIVISOR, Dimensions, PieceInput, PricingBasis (+7 more)

### Community 19 - "resi/[id]/page.tsx"
Cohesion: 0.11
Nodes (8): Detail, METODE_BAYAR, PayInfo, Pod, Baris, InvoiceForm(), rp(), SARAN

### Community 20 - "steps"
Cohesion: 0.11
Nodes (17): SITE_URL, jobs, uji, name, on, pull_request, push, branches (+9 more)

### Community 21 - "brand.ts"
Cohesion: 0.15
Nodes (13): keluar(), ganti(), GET(), dynamic, Masuk, masukGoogle(), metadata, PESAN (+5 more)

### Community 22 - "publicView.ts"
Cohesion: 0.17
Nodes (14): Proses(), ICON, ResiStepper(), SHORT, SHORT_MODA, maskName(), MODA_KATA, PUBLIC_STEPS (+6 more)

### Community 23 - "alokasi/page.tsx"
Cohesion: 0.27
Nodes (27): angka(), balik(), buatLinkVendor(), cabutLinkVendor(), daftarSJ(), desimal(), flag(), go() (+19 more)

### Community 24 - "ongkir/page.tsx"
Cohesion: 0.07
Nodes (17): POST(), metadata, Ongkir(), Calculator(), hitung(), emptyItem(), Item, num() (+9 more)

### Community 25 - "input-absen/page.tsx"
Cohesion: 0.22
Nodes (8): inputAbsen(), waktuOk(), Cab, dynamic, Hari, metadata, SUMBER, wita()

### Community 26 - "resi.ts"
Cohesion: 0.12
Nodes (20): KodeResi(), BULAN, CaraMasuk, explainResi(), formatResi(), MANIFEST_STATUS_LABEL, MASUK_KODE, MASUK_LABEL (+12 more)

### Community 27 - "Panduan untuk Pak Kamil (cukup lewat HP)"
Cohesion: 0.12
Nodes (15): Animasi proses, Aplikasi petugas (alamat: `/masuk`), Bagaimana sistem ini dijalankan, Cara minta perubahan (selalu lewat chat dengan Claude), Dashboard Pemilik (hanya memantau), Hal yang perlu diketahui, Invoice dan pembayaran, Lowongan kerja, konten website, dan akun baru (+7 more)

### Community 28 - "PeranDashboard.tsx"
Cohesion: 0.19
Nodes (26): Beranda(), KendalaBadge(), Spark(), Angka(), DepoDash(), DepoData, GudangDash(), GudangData (+18 more)

### Community 29 - "Login dengan Gmail (Google)"
Cohesion: 0.25
Nodes (7): 1. Buat kunci di Google Cloud, 2. Aktifkan di Supabase, 3. Alamat kembali, 4. Matikan pendaftaran bebas (penting), 5. Nyalakan tombol, Cara pakai, Login dengan Gmail (Google)

### Community 30 - "app/actions.ts"
Cohesion: 0.18
Nodes (18): back(), buatResi(), catatTerima(), lanjut(), num(), periksa(), serahkan(), terbitkanInvoice() (+10 more)

### Community 31 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, incremental, isolatedModules, jsx, lib, paths, plugins (+4 more)

### Community 32 - "Kamil Logistik Express"
Cohesion: 0.17
Nodes (11): Berikutnya, Catatan data (perlu konfirmasi Fase 0), Fitur inti, Fitur tambahan (migrasi 014-018), Identitas visual (dari materi promosi), Kamil Logistik Express, Keamanan dan uji penetrasi, Pricelist dan data (+3 more)

### Community 33 - "alokasi/page.tsx"
Cohesion: 0.09
Nodes (27): Dok, KIR, LANJUT, LinkV, metadata, MODA, Riwayat, metadata (+19 more)

### Community 34 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noEmit, noUncheckedIndexedAccess, resolveJsonModule, skipLibCheck (+2 more)

### Community 35 - "core.py"
Cohesion: 0.06
Nodes (32): _contains_phrase(), detect_domain(), _domain_keywords(), _exact_match_diagnostic(), _exact_row_identity(), _exact_stack_identifier(), _file_signature(), _get_bm25() (+24 more)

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
Cohesion: 0.09
Nodes (66): QrAbsen(), TinjauAbsen(), ArmadaHalaman(), BayarTujuan(), CalonMitra(), Cod(), DariDepo(), DepoLangsung() (+58 more)

### Community 49 - "validate_data.py"
Cohesion: 0.09
Nodes (38): _catalog_date(), _check_app_interface_contract(), _check_catalog_contract(), _check_catalog_summary(), _check_chart_contract(), _check_color_contract(), _check_core_data_contract(), _check_file() (+30 more)

### Community 52 - "Peta 25 fitur untuk tiap akun"
Cohesion: 0.13
Nodes (14): 1. Pemilik (hanya memantau), 2. Kepala gudang (Manajer), 3. Kasir (mitra), 4. Kurir, 5. Staf gudang, 6. Sopir kontainer, 7. HRD, 8. Admin konten (+6 more)

### Community 53 - "waNumber"
Cohesion: 0.07
Nodes (39): Armada, metadata, ST, ubahCalonMitra(), metadata, batalTugasJemput(), catatJemput(), jejakJemput() (+31 more)

### Community 54 - "KondisiForm.tsx"
Cohesion: 0.20
Nodes (9): kecilkan(), KONDISI, tambah(), Inspection, InspectionStage, isProblem(), KEMASAN_LABEL, KONDISI_LABEL (+1 more)

### Community 55 - "Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik"
Cohesion: 0.10
Nodes (20): 0. Ringkasan untuk rapat (1 halaman), 10. Keputusan yang dibutuhkan dari tim, 11. Yang belum saya verifikasi dari kode, 1. Peran dan jobdesk MV, 2.1 Atribut wajib tiap pengiriman, 2.2 Masalah yang ditemukan di kode saat ini, 2.3 Matriks akses modul MV, 2.4 Penjualan per cabang: terkelompok dan filter pintar (+12 more)

### Community 57 - "app/baru/page.tsx"
Cohesion: 0.16
Nodes (10): modaTersedia(), Baru(), metadata, CaraMasukField(), MetodeBayar(), ModaField(), SEMUA, PelangganField() (+2 more)

### Community 58 - "(publik)/page.tsx"
Cohesion: 0.18
Nodes (21): Home(), JANGKAUAN, KIRIM, LANGKAH, LAYANAN, metadata, revalidate, USP (+13 more)

### Community 59 - "laporan/page.tsx"
Cohesion: 0.28
Nodes (12): akhirBulan(), awalBulan(), bulanIni(), EKSPOR, geser(), iso(), Laporan, LaporanPemilik() (+4 more)

### Community 60 - "korporat/[id]/page.tsx"
Cohesion: 0.06
Nodes (45): aturHubTransit(), aturTempo(), aturTempoPks(), batalkanBayar(), buatPetugas(), catatBayar(), flag(), go() (+37 more)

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
Cohesion: 0.05
Nodes (35): build_design_tokens(), _button_outline_text_color(), _contrast_ratio(), _css_font_family(), _derive_dark_palette(), _detect_page_type(), format_markdown(), format_master_md() (+27 more)

### Community 65 - "tinjau/page.tsx"
Cohesion: 0.22
Nodes (12): FotoBanding, fotoBanding(), HasilTinjau, putuskanTinjau(), resetWajah(), dynamic, metadata, STATUS (+4 more)

### Community 66 - "Analisis kekurangan aplikasi (November 2026)"
Cohesion: 0.50
Nodes (3): Analisis kekurangan aplikasi (November 2026), Prioritas berikutnya, Sudah ditutup di putaran ini

### Community 68 - "Daftar.tsx"
Cohesion: 0.06
Nodes (27): metadata, METODE, Row, metadata, PILL, ST, Terbuka, Tutup (+19 more)

### Community 69 - "StaffShell.tsx"
Cohesion: 0.16
Nodes (16): Ctx, NavIndukProvider(), StaffHeader(), Me, StaffShell(), Tab, TabTopik(), Topik (+8 more)

### Community 70 - "web/package.json"
Cohesion: 0.21
Nodes (12): devDependencies, @types/node@^22, @types/react@^19, @types/react-dom@^19, typescript@^5.6.0, typescript, name, private (+4 more)

### Community 71 - "brand.ts"
Cohesion: 0.09
Nodes (33): NotFound(), BeratVolumetrik(), FAQ, metadata, Jemput(), metadata, metadata, Privasi() (+25 more)

### Community 72 - "ManifestPindai.tsx"
Cohesion: 0.24
Nodes (10): pindaiManifest(), Lacak(), metadata, ManifestPindai(), Pemindai, PemindaiPublik(), ResiForm(), isManifestCode() (+2 more)

### Community 73 - "[resi]/page.tsx"
Cohesion: 0.25
Nodes (9): GET(), dynamic, generateMetadata(), P, Track(), JalurKiriman(), kunciIp(), lacakDenganJaga (+1 more)

### Community 74 - "timbang/page.tsx"
Cohesion: 0.33
Nodes (7): cariBarangTimbang(), num(), timbangBarang(), HasilCari, angka(), fmt(), TimbangForm()

### Community 75 - "DesignSystemGenerator"
Cohesion: 0.09
Nodes (7): DesignSystemGenerator, _filter_anti_patterns_for_mode(), _resolve_dial(), apply_decision_rules(), _object_without_duplicates(), parse_decision_rules(), _validate_action()

### Community 76 - "LamarForm.tsx"
Cohesion: 0.07
Nodes (30): aturPosisi(), JemputHasil, kirimJemput(), s(), kirimLamaran(), LamarHasil, s(), kirimKlaim() (+22 more)

### Community 77 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, bwip-js@^4.11.4, @kamil/core@*, next@^15.1.0, react@^19.0.0, react-dom@^19.0.0, @supabase/supabase-js@^2.119.0, @zxing/library@^0.23.0 (+5 more)

### Community 78 - "index.ts"
Cohesion: 0.26
Nodes (9): Karir(), metadata, Buka, LamarCtx, LamarProvider(), LamarTombol(), MitraCtx, MitraProvider() (+1 more)

### Community 79 - "staffRpc"
Cohesion: 0.08
Nodes (13): GET(), catatCod(), go(), konfirmasiCod(), num(), tolakCod(), hapusBiaya(), selesai() (+5 more)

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
Cohesion: 0.06
Nodes (51): Arus(), Cari(), Hit, Man, metadata, Butir, metadata, iso() (+43 more)

### Community 85 - "lib/repo.ts"
Cohesion: 0.13
Nodes (22): isValidResi(), ASAL_HARGA, AsalHarga, Baris, cariHarga(), cariHargaBalik(), CATATAN_BALIK, CATATAN_KELOMPOK (+14 more)

### Community 86 - "publicRpc.ts"
Cohesion: 0.33
Nodes (6): kirimNilai(), NilaiHasil, kirimVendor(), NilaiForm(), TEKS, publicRpcResult()

### Community 87 - "ref_playwright"
Cohesion: 0.25
Nodes (3): { chromium }, { chromium, devices }, PAGES

### Community 88 - "core/package.json"
Cohesion: 0.13
Nodes (16): dependencies, zod@^3.23.0, devDependencies, typescript@^5.6.0, vitest@^2.1.0, typescript, main, name (+8 more)

### Community 89 - "Pemindai.tsx"
Cohesion: 0.20
Nodes (6): @zxing/browser@^0.2.1, bunyi(), HINTS, Pemindai(), Props, @zxing/browser

### Community 90 - "pegawai/page.tsx"
Cohesion: 0.17
Nodes (14): Cuti, CutiPeg, Dok, jam(), JENIS_CUTI, metadata, Papan, Pegawai() (+6 more)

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

### Community 97 - "react"
Cohesion: 0.19
Nodes (13): FormDokumen(), FotoDokumen(), Hasil, keJpeg(), posisi(), kecilkan(), pilihFoto(), sisa() (+5 more)

### Community 98 - "arus/page.tsx"
Cohesion: 0.13
Nodes (8): IKON_FASE, metadata, MODA, MODA_KEY, Param, PERAN_ARUS, Row, TUGAS

### Community 99 - "harga-publik/page.tsx"
Cohesion: 0.30
Nodes (8): back(), segarkan(), simpanCatatan(), simpanHarga(), tambahHarga(), ASAL, Baris, metadata

### Community 100 - "BackLink.tsx"
Cohesion: 0.10
Nodes (14): metadata, Row, ST, Masuk, metadata, Man, metadata, Siap (+6 more)

### Community 101 - "ringkasan/page.tsx"
Cohesion: 0.11
Nodes (20): Catatan(), metadata, NAMA, Row, dynamic, Lane, LANE_LABEL, metadata (+12 more)

### Community 102 - "audit-tampilan.cjs"
Cohesion: 0.17
Nodes (8): AKUN, { chromium }, fs, PILIH, VP, bwip, { chromium }, fs

### Community 103 - "status.ts"
Cohesion: 0.21
Nodes (15): Aksi, aksiBerikut(), ArahArus, arahArus(), BarisArus, FASE_KELUAR, FASE_MASUK, FaseArus (+7 more)

### Community 105 - "fake-supabase.mjs"
Cohesion: 0.05
Nodes (35): hapusLamaran(), ubahLamaran(), Lamaran, LamaranKartu(), b64(), here, jwt(), pool (+27 more)

### Community 106 - "laporan.cjs"
Cohesion: 0.38
Nodes (6): { chromium }, data, esc(), fs, img(), sections

### Community 107 - "akun/page.tsx"
Cohesion: 0.24
Nodes (10): ke(), ubahProfil(), Akun(), hpTampil(), inisial(), metadata, Profil, tgl() (+2 more)

### Community 108 - "panduan-lanjutan.tsx"
Cohesion: 0.16
Nodes (9): Artikel, Ctx, harga(), DATA_A, ARTIKEL_LANJUTAN, DATA_B, Bagian, Data (+1 more)

### Community 109 - "KendalaPanel.tsx"
Cohesion: 0.27
Nodes (8): back(), done(), laporKendala(), selesaikanKendala(), kecilkan(), tambah(), Issue, JENIS

### Community 110 - "pegawai/actions.ts"
Cohesion: 0.36
Nodes (9): ajukanCuti(), aturShift(), hapusDokumen(), kembali(), putusCuti(), putusCutiPegawai(), selesai(), simpanDokumen() (+1 more)

### Community 111 - "hapus-resi/page.tsx"
Cohesion: 0.25
Nodes (5): hapusResi(), Baris, metadata, STATUS, PilihSemua()

### Community 112 - "app/baru/page.tsx"
Cohesion: 0.17
Nodes (12): back(), batalkanResi(), FIELD, ubahResi(), D, NAMA, Rev, Area (+4 more)

### Community 113 - "vitest"
Cohesion: 0.09
Nodes (3): base, CASES, vitest

### Community 114 - "Keputusan bisnis dan utang teknis"
Cohesion: 0.33
Nodes (5): Gagasan yang disetujui untuk dipertimbangkan (belum dikerjakan), Keputusan bisnis dan utang teknis, Keputusan yang berlaku, Selesai (Des 2026), Utang teknis dan hal yang belum selesai

### Community 115 - "BackLink.tsx"
Cohesion: 0.07
Nodes (31): gantiQr(), Cabang, dynamic, metadata, B, dynamic, metadata, CetakManifest() (+23 more)

### Community 116 - "index.ts"
Cohesion: 0.15
Nodes (16): GET(), alt, contentType, dynamic, Og(), size, repo, usingRealData (+8 more)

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

### Community 121 - "koreksi/page.tsx"
Cohesion: 0.32
Nodes (5): ke(), koreksiStatus(), dynamic, metadata, STATUS

### Community 124 - "next"
Cohesion: 0.11
Nodes (14): metadata, PublikLayout(), TABS, AutoLabel(), Aksi, AWAL, ChatBot(), Pesan (+6 more)

### Community 125 - "HubDashboard.tsx"
Cohesion: 0.28
Nodes (7): Agenda, HubDashboard(), HubData, jam(), PERAN, STMAN, wkt()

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
Cohesion: 0.18
Nodes (8): publicRpcCached(), Alur data, Gambaran besar, Peta arsitektur, Peta folder, Tabel penting, Tampilan, Variabel lingkungan

### Community 133 - "owner.ts"
Cohesion: 0.39
Nodes (6): buildInsights(), idr(), Insight, OwnerDashboard, percentChange(), rupiahRingkas()

### Community 134 - "laba-rugi/page.tsx"
Cohesion: 0.32
Nodes (7): Grup, LabaRugi(), Lap, metadata, MODA, tglOk(), wita()

### Community 135 - "AbsenKartu.tsx"
Cohesion: 0.38
Nodes (6): AbsenKartu(), jam(), JENIS, St, STATUS, tgl()

### Community 136 - "Scene3D.tsx"
Cohesion: 0.29
Nodes (6): AMBER, Box, BOXES, MINT, SUN, TEAL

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
Cohesion: 0.16
Nodes (15): revalidate, metadata, generateMetadata(), LayananHalaman(), LANGSUNG, Menu, PERUSAHAAN, SiteNav() (+7 more)

### Community 141 - "staffText.ts"
Cohesion: 0.09
Nodes (29): ACTION_LABEL, CAN_CREATE_ORDER, CAN_PRINT_LABEL, NextAction, nextAction(), OWNER_ROLE, OWNER_VIEW, PERAN_BARU (+21 more)

### Community 142 - "Persiapan Simulasi Aplikasi"
Cohesion: 0.29
Nodes (6): A. Syarat sebelum simulasi (centang semua), B. Absensi (wajib semua karyawan), C. Skenario per peran (urutan alur barang), D. Yang diawasi saat simulasi, E. Setelah simulasi, Persiapan Simulasi Aplikasi

### Community 143 - "bayar-tujuan/actions.ts"
Cohesion: 0.60
Nodes (4): go(), kasirCatatBayar(), num(), tandaiSudahBayar()

### Community 144 - "keuangan/page.tsx"
Cohesion: 0.47
Nodes (5): Fin, Keuangan(), metadata, MoneyArea(), MoneyHBars()

### Community 146 - "vendor/[token]/page.tsx"
Cohesion: 0.33
Nodes (5): dynamic, Info, metadata, MODA, Vendor()

### Community 147 - "PengirimLangganan.tsx"
Cohesion: 0.70
Nodes (3): cariLangganan(), Langganan, PengirimLangganan()

### Community 148 - "LoginHelp.tsx"
Cohesion: 0.50
Nodes (4): LoginHelp(), Opsi, OPSI, waLinkBantuanLogin()

### Community 149 - "kehadiran/route.ts"
Cohesion: 0.83
Nodes (3): GET(), ok(), sel()

### Community 152 - "ekspor/[jenis]/route.ts"
Cohesion: 0.36
Nodes (5): GET(), KOLOM, sel(), tgl(), tglOk()

## Knowledge Gaps
- **10 isolated node(s):** `PGTZ`, `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL`, `SUPABASE_PUBLISHABLE_KEY` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1096 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `middleware.ts`, `FollowupCard.tsx`, `penjualan/page.tsx`, `pusat.ts`, `brand.ts`, `(publik)/[slug]/page.tsx`, `laba-rugi/page.tsx`, `AbsenKartu.tsx`, `OwnerDashboard.tsx`, `lib/seo.ts`, `chat.ts`, `konten/actions.ts`, `app/app/layout.tsx`, `udara/page.tsx`, `manifest/[id]/page.tsx`, `bayar-tujuan/actions.ts`, `karyawan/actions.ts`, `kehadiran/page.tsx`, `keuangan/page.tsx`, `pindai/actions.ts`, `resi/[id]/page.tsx`, `brand.ts`, `owner/page.tsx`, `alokasi/page.tsx`, `publicView.ts`, `input-absen/page.tsx`, `ongkir/page.tsx`, `vendor/[token]/page.tsx`, `PeranDashboard.tsx`, `app/actions.ts`, `alokasi/page.tsx`, `StaffHome.tsx`, `Icon`, `waNumber`, `app/baru/page.tsx`, `(publik)/page.tsx`, `laporan/page.tsx`, `korporat/[id]/page.tsx`, `AbsenForm.tsx`, `tinjau/page.tsx`, `waLink`, `Daftar.tsx`, `StaffShell.tsx`, `web/package.json`, `brand.ts`, `ManifestPindai.tsx`, `[resi]/page.tsx`, `timbang/page.tsx`, `LamarForm.tsx`, `dependencies`, `index.ts`, `staffRpc`, `getRoutePairs`, `halamanDari`, `publicRpc.ts`, `pegawai/page.tsx`, `PanduanAwal.tsx`, `arus/page.tsx`, `harga-publik/page.tsx`, `BackLink.tsx`, `ringkasan/page.tsx`, `fake-supabase.mjs`, `akun/page.tsx`, `panduan-lanjutan.tsx`, `KendalaPanel.tsx`, `pegawai/actions.ts`, `hapus-resi/page.tsx`, `app/baru/page.tsx`, `BackLink.tsx`, `index.ts`, `src/app/layout.tsx`, `kehadiran/[id]/page.tsx`, `koreksi/page.tsx`, `HubDashboard.tsx`, `kas/page.tsx`, `TabBar.tsx`?**
  _High betweenness centrality (0.145) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `requireRole()` (e.g. with `Dokumen proyek (baca sebelum mengubah)` and `Matriks peran × halaman`) actually correct?**
  _`requireRole()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PGTZ`, `../../tsconfig.base.json`, `NODE_PATH` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `penjualan/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0975609756097561 - nodes in this community are weakly interconnected._
- **Why does `staffRpc()` connect `staffRpc` to `FollowupCard.tsx`, `penjualan/page.tsx`, `brand.ts`, `laba-rugi/page.tsx`, `AbsenKartu.tsx`, `konten/actions.ts`, `udara/page.tsx`, `app/app/layout.tsx`, `manifest/[id]/page.tsx`, `bayar-tujuan/actions.ts`, `karyawan/actions.ts`, `kehadiran/page.tsx`, `keuangan/page.tsx`, `PengirimLangganan.tsx`, `pindai/actions.ts`, `kehadiran/route.ts`, `resi/[id]/page.tsx`, `alokasi/page.tsx`, `ekspor/[jenis]/route.ts`, `input-absen/page.tsx`, `brand.ts`, `PeranDashboard.tsx`, `app/actions.ts`, `alokasi/page.tsx`, `Icon`, `waNumber`, `app/baru/page.tsx`, `laporan/page.tsx`, `korporat/[id]/page.tsx`, `tinjau/page.tsx`, `Daftar.tsx`, `timbang/page.tsx`, `LamarForm.tsx`, `halamanDari`, `pegawai/page.tsx`, `arus/page.tsx`, `harga-publik/page.tsx`, `BackLink.tsx`, `ringkasan/page.tsx`, `fake-supabase.mjs`, `akun/page.tsx`, `KendalaPanel.tsx`, `pegawai/actions.ts`, `hapus-resi/page.tsx`, `app/baru/page.tsx`, `BackLink.tsx`, `kehadiran/[id]/page.tsx`, `koreksi/page.tsx`, `kas/page.tsx`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **Should `pusat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07096774193548387 - nodes in this community are weakly interconnected._
- **Why does `bwip-js` connect `dependencies` to `audit-tampilan.cjs`, `BackLink.tsx`, `web/package.json`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._