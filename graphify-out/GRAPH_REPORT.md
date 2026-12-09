# Graph Report - Kamillogistik  (2026-12-09)

## Corpus Check
- 1713 files · ~642,385 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 42 file(s) not represented in the graph (top: .csv 35, (none) 4, .example 1)

## Summary
- 2859 nodes · 7285 edges · 159 communities (141 shown, 18 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 34 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `be630fad`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- CLAUDE.md
- FollowupCard.tsx
- alokasi/page.tsx
- pusat.ts
- pindai/actions.ts
- (publik)/[slug]/page.tsx
- flow.cjs
- seed.ts
- OwnerDashboard.tsx
- lib/seo.ts
- next
- konten/actions.ts
- JemputKartu.tsx
- Naskah Narasi: Alur Kerja Kamil Logistik Express
- manifest/[id]/page.tsx
- react
- pindai/actions.ts
- kehadiran/page.tsx
- preview.py
- breadcrumbLd
- steps
- app/masuk/page.tsx
- publicView.ts
- react
- ongkir/page.tsx
- arus/page.tsx
- resi.ts
- Panduan untuk Pak Kamil (cukup lewat HP)
- PeranDashboard.tsx
- Login dengan Gmail (Google)
- chat.ts
- compilerOptions
- Kamil Logistik Express
- app/actions.ts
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
- publicRpc.ts
- KondisiForm.tsx
- Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik
- vercel.json
- ringkasan/page.tsx
- (publik)/page.tsx
- app/laporan/page.tsx
- korporat/[id]/page.tsx
- skenario.cjs
- Per peran
- AbsenForm.tsx
- design_system.py
- tinjau/page.tsx
- Analisis kekurangan aplikasi (November 2026)
- kendala/actions.ts
- StaffShell.tsx
- core/package.json
- lib/repo.ts
- SubmitButton.tsx
- Toast.tsx
- resi.test.ts
- DesignSystemGenerator
- rekrutmen/page.tsx
- web/package.json
- publicRpc.ts
- cod/actions.ts
- Audit spesifikasi vs implementasi (Kamil Logistik)
- pentest.cjs
- UI/UX Pro Max - Design Intelligence
- format_ascii_box
- cari/page.tsx
- lib/repo.ts
- HubDashboard.tsx
- ref_playwright
- layanan/[slug]/page.tsx
- Daftar.tsx
- panduan.tsx
- Runbook: menjalankan, menguji, memasang, memulihkan
- PanduanAwal.tsx
- Pre-Delivery Checklist (canonical — the only one)
- Quick Reference
- json
- ui-ux-designer.md
- resi/[id]/cetak/page.tsx
- C. APLIKASI PETUGAS `/app` (Tema Malam Kamil)
- pod/page.tsx
- karir/page.tsx
- Peta arsitektur
- audit-tampilan.cjs
- LamaranKartu.tsx
- sw.js
- fake-supabase.mjs
- laporan.cjs
- tariff.ts
- panduan-lanjutan.tsx
- koreksi/page.tsx
- index.ts
- hapus-resi/page.tsx
- RevisiPanel.tsx
- package.json
- Keputusan bisnis dan utang teknis
- getMe
- pindai/actions.ts
- laba-rugi/page.tsx
- portal/[token]/page.tsx
- audit-semua-peran.cjs
- _resolve_color_mode
- InvoiceForm.tsx
- ModaField.tsx
- chat.test.ts
- bayar-tujuan/actions.ts
- kas/page.tsx
- TabBar.tsx
- pegawai/page.tsx
- jemput/aksi.ts
- LamarForm.tsx
- react-dom
- _flatten_tokens
- staffText.ts
- kehadiran/route.ts
- Rencana Penyempurnaan Aplikasi
- input-absen/page.tsx
- ekspor/[jenis]/route.ts
- alur-kasir-keuangan.cjs
- penganalisis-aplikasi.md
- KlaimKartu.tsx
- status.ts
- Persiapan Simulasi Aplikasi
- klaim/aksi.ts
- tagihan/[id]/page.tsx
- offline/page.tsx
- Pertanyaan terbuka (butuh keputusan pemilik)
- pegawai/actions.ts
- resi/[id]/page.tsx
- PodForm.tsx
- [resi]/page.tsx
- rekrutmen/actions.ts
- PolesUI.tsx
- staffRpc
- unduh/route.ts
- middleware.ts
- scripts
- owner/page.tsx
- StatusPill.tsx

## God Nodes (most connected - your core abstractions)
1. `staffRpc()` - 257 edges
2. `next` - 209 edges
3. `Icon()` - 145 edges
4. `requireRole()` - 129 edges
5. `react` - 99 edges
6. `BackLink()` - 86 edges
7. `tanggalWaktu()` - 77 edges
8. `rupiah()` - 61 edges
9. `SubmitButton()` - 57 edges
10. `Daftar()` - 50 edges

## Surprising Connections (you probably didn't know these)
- `1. Dua jalur masuk dan dua arah` --references--> `nextStatus()`  [INFERRED]
  docs/AUDIT-SPESIFIKASI.md → packages/core/src/status.ts
- `Kepala gudang dan Staf gudang` --references--> `GudangDash()`  [INFERRED]
  docs/AUDIT-PERAN.md → apps/web/src/components/PeranDashboard.tsx
- `Dokumen proyek (baca sebelum mengubah)` --references--> `requireRole()`  [INFERRED]
  CLAUDE.md → apps/web/src/lib/auth.ts
- `Aturan kerja yang tetap` --references--> `requireRole()`  [INFERRED]
  docs/RENCANA-PENYEMPURNAAN.md → apps/web/src/lib/auth.ts
- `Jadwal kapal dan POD (migrasi 111)` --references--> `ketentuanVer()`  [INFERRED]
  docs/PETA-ARSITEKTUR.md → apps/web/src/lib/ketentuan.ts

## Import Cycles
- None detected.

## Communities (159 total, 18 thin omitted)

### Community 0 - "CLAUDE.md"
Cohesion: 0.22
Nodes (8): Agen analisis aplikasi, Agen desain UI/UX, Dokumen proyek (baca sebelum mengubah), graphify, Poles tampilan lebih terang (arahan pemilik, Des 2026), Skill Taste (design-taste-frontend), Skill UI/UX Pro Max, Tema Malam Kamil (arahan pemilik, 23 Nov 2026)

### Community 1 - "FollowupCard.tsx"
Cohesion: 0.22
Nodes (14): tandaiDihubungi(), FollowupCard(), FOLLOWUP_LABEL, FollowupItem, FollowupKind, followupLink(), followupMessage(), rp() (+6 more)

### Community 2 - "alokasi/page.tsx"
Cohesion: 0.06
Nodes (64): metadata, Alokasi(), Dok, KIR, LANJUT, LinkV, metadata, MODA (+56 more)

### Community 3 - "pusat.ts"
Cohesion: 0.07
Nodes (28): Aksi, AKUN, ARUS, BAYARTUJ, CARI, CODM, DARIDEPO, DIHUBUNGI (+20 more)

### Community 4 - "pindai/actions.ts"
Cohesion: 0.20
Nodes (6): @zxing/library@^0.23.0, bunyi(), HINTS, Pemindai(), Props, @zxing/library

### Community 5 - "(publik)/[slug]/page.tsx"
Cohesion: 0.11
Nodes (42): dynamicParams, find(), generateMetadata(), generateStaticParams(), revalidate, RoutePage(), WilayahPage(), faqLd() (+34 more)

### Community 6 - "flow.cjs"
Cohesion: 0.18
Nodes (11): act(), { chromium }, ctxFor(), invoiceKasir(), login(), noOverflow(), ok(), pilihTujuan() (+3 more)

### Community 7 - "seed.ts"
Cohesion: 0.13
Nodes (18): Place, Repo, RouteService, ShipmentRecord, TrackEvent, buildEvents(), DEMO_SHIPMENTS, ev() (+10 more)

### Community 8 - "OwnerDashboard.tsx"
Cohesion: 0.13
Nodes (26): Fin, Keuangan(), metadata, AreaChart(), BarChart(), BULAN, CountUp(), Donut() (+18 more)

### Community 9 - "lib/seo.ts"
Cohesion: 0.11
Nodes (31): GET(), revalidate, GET(), revalidate, metadata, Kontak(), metadata, KOMITMEN (+23 more)

### Community 10 - "next"
Cohesion: 0.03
Nodes (80): dynamic, metadata, STATUS, Armada, metadata, metadata, METODE, Row (+72 more)

### Community 11 - "konten/actions.ts"
Cohesion: 0.08
Nodes (37): geserKonten(), hapusKonten(), Hasil, muatBawaan(), segar(), simpanKonten(), Konten(), metadata (+29 more)

### Community 12 - "JemputKartu.tsx"
Cohesion: 0.23
Nodes (11): batalTugasJemput(), catatJemput(), jejakJemput(), ST, tugaskanJemput(), ubahJemput(), Jemput, JemputKartu() (+3 more)

### Community 13 - "Naskah Narasi: Alur Kerja Kamil Logistik Express"
Cohesion: 0.13
Nodes (14): Bagian 01: Alur Resi Kamil Logistik Express, Bagian 02: Peta Besar, Bagian 03: Sebelum Resi Terbit, Bagian 04: Kasir Menerbitkan Resi, Bagian 05: Gudang Asal, Bagian 06: Urusan Uang, Bagian 07: Manifest dan Keberangkatan, Bagian 08: Perjalanan dan Tiba (+6 more)

### Community 14 - "manifest/[id]/page.tsx"
Cohesion: 0.08
Nodes (43): catatBarangLangsung(), catatSelisih(), tutupSelisih(), back(), backJ(), berangkatManifest(), bongkarSemuaLengkap(), buatManifest() (+35 more)

### Community 15 - "react"
Cohesion: 0.25
Nodes (14): HasilKaryawan, koreksiAbsen(), OFFSET, resetPin(), resetWajah(), segarkan(), simpanCabang(), simpanKaryawan() (+6 more)

### Community 16 - "pindai/actions.ts"
Cohesion: 0.18
Nodes (3): cariKode(), metadata, HasilCari

### Community 17 - "kehadiran/page.tsx"
Cohesion: 0.24
Nodes (11): Cab, dynamic, fmtMenit(), Hari, Kehadiran(), metadata, ok(), Peg (+3 more)

### Community 18 - "preview.py"
Cohesion: 0.09
Nodes (19): _button_outline_text_color(), _contrast_ratio(), _derive_dark_palette(), _palette_is_dark(), _relative_luminance(), resolve_preview_locale(), safe_slug(), _select_palette_for_mode() (+11 more)

### Community 19 - "breadcrumbLd"
Cohesion: 0.10
Nodes (30): NotFound(), BeratVolumetrik(), FAQ, metadata, Jadwal(), metadata, revalidate, Jemput() (+22 more)

### Community 20 - "steps"
Cohesion: 0.11
Nodes (17): SITE_URL, jobs, uji, name, on, pull_request, push, branches (+9 more)

### Community 21 - "app/masuk/page.tsx"
Cohesion: 0.06
Nodes (39): keluar(), ke(), ubahProfil(), Akun(), hpTampil(), inisial(), metadata, Profil (+31 more)

### Community 22 - "publicView.ts"
Cohesion: 0.17
Nodes (14): Proses(), ICON, ResiStepper(), SHORT, SHORT_MODA, maskName(), MODA_KATA, PUBLIC_STEPS (+6 more)

### Community 23 - "react"
Cohesion: 0.05
Nodes (64): cariLangganan(), Langganan, angka(), balik(), buatLinkVendor(), cabutLinkVendor(), daftarSJ(), desimal() (+56 more)

### Community 24 - "ongkir/page.tsx"
Cohesion: 0.07
Nodes (16): POST(), metadata, Ongkir(), Calculator(), hitung(), emptyItem(), Item, num() (+8 more)

### Community 25 - "arus/page.tsx"
Cohesion: 0.13
Nodes (8): IKON_FASE, metadata, MODA, MODA_KEY, Param, PERAN_ARUS, Row, TUGAS

### Community 26 - "resi.ts"
Cohesion: 0.10
Nodes (27): Lacak(), metadata, KodeResi(), Pemindai, PemindaiPublik(), ResiForm(), BULAN, CaraMasuk (+19 more)

### Community 27 - "Panduan untuk Pak Kamil (cukup lewat HP)"
Cohesion: 0.12
Nodes (15): Animasi proses, Aplikasi petugas (alamat: `/masuk`), Bagaimana sistem ini dijalankan, Cara minta perubahan (selalu lewat chat dengan Claude), Dashboard Pemilik (hanya memantau), Hal yang perlu diketahui, Invoice dan pembayaran, Lowongan kerja, konten website, dan akun baru (+7 more)

### Community 28 - "PeranDashboard.tsx"
Cohesion: 0.18
Nodes (29): Beranda(), KendalaBadge(), PerluTindak(), Angka(), DepoDash(), DepoData, GudangDash(), GudangData (+21 more)

### Community 29 - "Login dengan Gmail (Google)"
Cohesion: 0.25
Nodes (7): 1. Buat kunci di Google Cloud, 2. Aktifkan di Supabase, 3. Alamat kembali, 4. Matikan pendaftaran bebas (penting), 5. Nyalakan tombol, Cara pakai, Login dengan Gmail (Google)

### Community 30 - "chat.ts"
Cohesion: 0.15
Nodes (20): dynamic, POST(), MODA_LABEL, angka(), ChatCtx, ChatDeps, ChatReply, CHIPS_AWAL (+12 more)

### Community 31 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, incremental, isolatedModules, jsx, lib, paths, plugins (+4 more)

### Community 32 - "Kamil Logistik Express"
Cohesion: 0.17
Nodes (11): Berikutnya, Catatan data (perlu konfirmasi Fase 0), Fitur inti, Fitur tambahan (migrasi 014-018), Identitas visual (dari materi promosi), Kamil Logistik Express, Keamanan dan uji penetrasi, Pricelist dan data (+3 more)

### Community 33 - "app/actions.ts"
Cohesion: 0.17
Nodes (19): back(), buatResi(), catatTerima(), lanjut(), num(), periksa(), serahkan(), simpanKetentuan() (+11 more)

### Community 34 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noEmit, noUncheckedIndexedAccess, resolveJsonModule, skipLibCheck (+2 more)

### Community 35 - "core.py"
Cohesion: 0.05
Nodes (33): BM25, _contains_phrase(), detect_domain(), _domain_keywords(), _exact_match_diagnostic(), _exact_row_identity(), _exact_stack_identifier(), _file_signature() (+25 more)

### Community 36 - "StaffHome.tsx"
Cohesion: 0.20
Nodes (12): Pratinjau(), ArahKartu(), ArahLencana(), Posisi, POSISI_META, URUT, Row, StaffHome() (+4 more)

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
Cohesion: 0.08
Nodes (69): QrAbsen(), TinjauAbsen(), ArmadaHalaman(), Arus(), BayarTujuan(), Cod(), DariDepo(), DepoLangsung() (+61 more)

### Community 49 - "validate_data.py"
Cohesion: 0.09
Nodes (38): _catalog_date(), _check_app_interface_contract(), _check_catalog_contract(), _check_catalog_summary(), _check_chart_contract(), _check_color_contract(), _check_core_data_contract(), _check_file() (+30 more)

### Community 52 - "Peta 25 fitur untuk tiap akun"
Cohesion: 0.13
Nodes (14): 1. Pemilik (hanya memantau), 2. Kepala gudang (Manajer), 3. Kasir (mitra), 4. Kurir, 5. Staf gudang, 6. Sopir kontainer, 7. HRD, 8. Admin konten (+6 more)

### Community 53 - "publicRpc.ts"
Cohesion: 0.18
Nodes (17): ST, ubahCalonMitra(), laporTugasJemput(), CalonMitra, CalonMitraKartu(), JENIS, STATUS_MITRA, DriverTugas() (+9 more)

### Community 54 - "KondisiForm.tsx"
Cohesion: 0.29
Nodes (6): Inspection, InspectionStage, isProblem(), KEMASAN_LABEL, KONDISI_LABEL, STAGE_LABEL

### Community 55 - "Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik"
Cohesion: 0.10
Nodes (20): 0. Ringkasan untuk rapat (1 halaman), 10. Keputusan yang dibutuhkan dari tim, 11. Yang belum saya verifikasi dari kode, 1. Peran dan jobdesk MV, 2.1 Atribut wajib tiap pengiriman, 2.2 Masalah yang ditemukan di kode saat ini, 2.3 Matriks akses modul MV, 2.4 Penjualan per cabang: terkelompok dan filter pintar (+12 more)

### Community 57 - "ringkasan/page.tsx"
Cohesion: 0.11
Nodes (20): Catatan(), metadata, NAMA, Row, dynamic, Lane, LANE_LABEL, metadata (+12 more)

### Community 58 - "(publik)/page.tsx"
Cohesion: 0.18
Nodes (21): Home(), JANGKAUAN, KIRIM, LANGKAH, LAYANAN, metadata, revalidate, USP (+13 more)

### Community 59 - "app/laporan/page.tsx"
Cohesion: 0.20
Nodes (16): iso(), Komisi(), metadata, Row, akhirBulan(), awalBulan(), bulanIni(), EKSPOR (+8 more)

### Community 60 - "korporat/[id]/page.tsx"
Cohesion: 0.07
Nodes (40): aturHubTransit(), aturTempo(), aturTempoPks(), batalkanBayar(), buatPetugas(), catatBayar(), flag(), go() (+32 more)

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

### Community 68 - "kendala/actions.ts"
Cohesion: 0.27
Nodes (8): back(), done(), laporKendala(), selesaikanKendala(), kecilkan(), tambah(), Issue, JENIS

### Community 69 - "StaffShell.tsx"
Cohesion: 0.12
Nodes (18): AutoLabel(), Gerak(), Ctx, NavIndukProvider(), Me, StaffShell(), Tab, TabTopik() (+10 more)

### Community 70 - "core/package.json"
Cohesion: 0.13
Nodes (16): dependencies, zod@^3.23.0, devDependencies, typescript@^5.6.0, vitest@^2.1.0, typescript, main, name (+8 more)

### Community 71 - "lib/repo.ts"
Cohesion: 0.12
Nodes (14): GET(), alt, contentType, dynamic, Og(), size, publicRepo, repo (+6 more)

### Community 72 - "SubmitButton.tsx"
Cohesion: 0.06
Nodes (30): Baru(), metadata, C, dynamic, metadata, ZONA, AppLayout(), dynamic (+22 more)

### Community 73 - "Toast.tsx"
Cohesion: 0.19
Nodes (10): JENIS, kirimCalonMitra(), MitraHasil, s(), MitraForm(), TargetForm(), Api, Ctx (+2 more)

### Community 75 - "DesignSystemGenerator"
Cohesion: 0.11
Nodes (4): DesignSystemGenerator, _filter_anti_patterns_for_mode(), _resolve_dial(), apply_decision_rules()

### Community 76 - "rekrutmen/page.tsx"
Cohesion: 0.17
Nodes (12): hapusLamaran(), ubahLamaran(), GUDANG, metadata, SALES, D, lama(), metadata (+4 more)

### Community 77 - "web/package.json"
Cohesion: 0.11
Nodes (23): dependencies, bwip-js@^4.11.4, @kamil/core@*, next@^15.1.0, react@^19.0.0, @supabase/supabase-js@^2.119.0, @zxing/browser@^0.2.1, devDependencies (+15 more)

### Community 78 - "publicRpc.ts"
Cohesion: 0.13
Nodes (15): kirimNilai(), NilaiHasil, kirimVendor(), dynamic, Info, metadata, MODA, Vendor() (+7 more)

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

### Community 84 - "cari/page.tsx"
Cohesion: 0.21
Nodes (12): Cari(), Hit, Man, metadata, metadata, Semua(), Pager(), Halaman (+4 more)

### Community 85 - "lib/repo.ts"
Cohesion: 0.11
Nodes (28): isValidResi(), ASAL_HARGA, AsalHarga, Baris, cariHarga(), cariHargaBalik(), CATATAN_BALIK, CATATAN_KELOMPOK (+20 more)

### Community 86 - "HubDashboard.tsx"
Cohesion: 0.32
Nodes (7): Agenda, HubDashboard(), HubData, jam(), PERAN, STMAN, wkt()

### Community 87 - "ref_playwright"
Cohesion: 0.25
Nodes (3): { chromium }, { chromium, devices }, PAGES

### Community 88 - "layanan/[slug]/page.tsx"
Cohesion: 0.19
Nodes (13): metadata, generateMetadata(), LayananHalaman(), LANGSUNG, Menu, PERUSAHAAN, WilNav, KATEGORI_LAYANAN (+5 more)

### Community 89 - "Daftar.tsx"
Cohesion: 0.08
Nodes (34): CalonMitra(), metadata, BelumDitagih(), metadata, PksSiap, Row, SUMBER, D (+26 more)

### Community 90 - "panduan.tsx"
Cohesion: 0.14
Nodes (11): metadata, Panduan(), E, revalidate, SEGMEN, sitemap(), u(), Artikel (+3 more)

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
Cohesion: 0.21
Nodes (8): D, dynamic, metadata, Label(), LabelData, LabelStudio(), Ukuran, UKURAN

### Community 98 - "C. APLIKASI PETUGAS `/app` (Tema Malam Kamil)"
Cohesion: 0.08
Nodes (24): A1. Isi aplikasi, A2. Tema (WAJIB, jangan menambah warna di luar daftar ini), A3. Komponen standar (pakai ulang di semua layar), A4. Prinsip, A. KONTEKS, GAYA, DAN ATURAN UMUM, B. WEBSITE PUBLIK (mode terang, bernuansa teal + oranye CTA), C0. Halaman bersama semua peran, C10. Konten (KONTEN) (+16 more)

### Community 99 - "pod/page.tsx"
Cohesion: 0.22
Nodes (11): Doc, dynamic, Kotak(), metadata, PodCetak(), BATAS_GANTI_RUGI_TANPA_ASURANSI, Ketentuan, KETENTUAN_AKTIF (+3 more)

### Community 100 - "karir/page.tsx"
Cohesion: 0.26
Nodes (9): Karir(), metadata, Buka, LamarCtx, LamarProvider(), LamarTombol(), MitraCtx, MitraProvider() (+1 more)

### Community 101 - "Peta arsitektur"
Cohesion: 0.22
Nodes (8): Gambaran besar, Jadwal kapal dan POD (migrasi 111), Peta arsitektur, Peta folder, Tabel penting, Tampilan, Tugas Driver otomatis (migrasi 112), Variabel lingkungan

### Community 102 - "audit-tampilan.cjs"
Cohesion: 0.29
Nodes (5): AKUN, { chromium }, fs, PILIH, VP

### Community 103 - "LamaranKartu.tsx"
Cohesion: 0.18
Nodes (12): HRD_WA, HRD_WA_TAMPIL, KELOMPOK_POSISI, LABEL_STATUS_LAMARAN, pesanKeHrd(), pesanKePelamar(), Posisi, POSISI (+4 more)

### Community 105 - "fake-supabase.mjs"
Cohesion: 0.18
Nodes (6): b64(), here, jwt(), pool, session(), userJson()

### Community 106 - "laporan.cjs"
Cohesion: 0.38
Nodes (6): { chromium }, data, esc(), fs, img(), sections

### Community 107 - "tariff.ts"
Cohesion: 0.15
Nodes (14): DEMO_ROUTES, applyRounding(), assertPositiveFinite(), calculateTariff(), DEFAULT_VOLUMETRIC_DIVISOR, Dimensions, PieceInput, RoundingMode (+6 more)

### Community 108 - "panduan-lanjutan.tsx"
Cohesion: 0.29
Nodes (6): DATA_A, ARTIKEL_LANJUTAN, DATA_B, Bagian, Data, LAYANAN

### Community 109 - "koreksi/page.tsx"
Cohesion: 0.38
Nodes (5): ke(), koreksiStatus(), dynamic, metadata, STATUS

### Community 110 - "index.ts"
Cohesion: 0.07
Nodes (23): Hub(), metadata, revalidate, PublikLayout(), TABS, metadata, PetaSitus(), revalidate (+15 more)

### Community 111 - "hapus-resi/page.tsx"
Cohesion: 0.25
Nodes (5): hapusResi(), Baris, metadata, STATUS, PilihSemua()

### Community 112 - "RevisiPanel.tsx"
Cohesion: 0.12
Nodes (17): back(), batalkanResi(), FIELD, ubahResi(), DataKendaraan(), V, JenisKiriman(), Kat (+9 more)

### Community 113 - "package.json"
Cohesion: 0.15
Nodes (13): devDependencies, pg@^8.23.1, name, private, scripts, build, dev, e2e (+5 more)

### Community 114 - "Keputusan bisnis dan utang teknis"
Cohesion: 0.22
Nodes (8): Desain Stitch = rekomendasi tampilan (arahan pemilik, 9 Des 2026), Gagasan yang disetujui untuk dipertimbangkan (belum dikerjakan), Keputusan bisnis dan utang teknis, Keputusan yang berlaku, Sales Marketing, jenis Admin Depo, serah terima disarankan (migrasi 114 dan 115, Des 2026), Selesai (Des 2026), Utang: ketentuan POD (Des 2026), Utang teknis dan hal yang belum selesai

### Community 115 - "getMe"
Cohesion: 0.19
Nodes (13): CetakManifest(), dynamic, M, metadata, dynamic, M, metadata, SuratJalan() (+5 more)

### Community 116 - "pindai/actions.ts"
Cohesion: 0.33
Nodes (6): cariBarangTimbang(), num(), timbangBarang(), angka(), fmt(), TimbangForm()

### Community 117 - "laba-rugi/page.tsx"
Cohesion: 0.32
Nodes (7): Grup, LabaRugi(), Lap, metadata, MODA, tglOk(), wita()

### Community 118 - "portal/[token]/page.tsx"
Cohesion: 0.40
Nodes (4): dynamic, LBL, metadata, P

### Community 119 - "audit-semua-peran.cjs"
Cohesion: 0.17
Nodes (8): AKUN, { chromium, devices }, fs, PUBLIK, TAUTAN, bwip, { chromium }, fs

### Community 120 - "_resolve_color_mode"
Cohesion: 0.33
Nodes (3): _query_wants_dark(), _resolve_color_mode(), _style_is_dark_primary()

### Community 121 - "InvoiceForm.tsx"
Cohesion: 0.50
Nodes (4): Baris, InvoiceForm(), rp(), SARAN

### Community 123 - "ModaField.tsx"
Cohesion: 0.67
Nodes (3): modaTersedia(), ModaField(), SEMUA

### Community 125 - "bayar-tujuan/actions.ts"
Cohesion: 0.60
Nodes (4): go(), kasirCatatBayar(), num(), tandaiSudahBayar()

### Community 126 - "kas/page.tsx"
Cohesion: 0.43
Nodes (6): cocokkan(), cocokkanKas(), go(), num(), selisihKas(), tutupKas()

### Community 127 - "TabBar.tsx"
Cohesion: 0.36
Nodes (7): Sidebar(), Tab, DenganParam(), IsiTab(), Tab, TabBar(), isActive()

### Community 128 - "pegawai/page.tsx"
Cohesion: 0.17
Nodes (14): Cuti, CutiPeg, Dok, jam(), JENIS_CUTI, metadata, Papan, Pegawai() (+6 more)

### Community 129 - "jemput/aksi.ts"
Cohesion: 0.50
Nodes (5): JemputHasil, kirimJemput(), s(), JemputForm(), LAYANAN_JEMPUT

### Community 130 - "LamarForm.tsx"
Cohesion: 0.22
Nodes (7): kirimLamaran(), LamarHasil, s(), bacaPdf(), kecilkan(), LamarForm(), pilihBerkas()

### Community 131 - "react-dom"
Cohesion: 0.50
Nodes (3): react-dom@^19.0.0, BottomSheet(), react-dom

### Community 133 - "staffText.ts"
Cohesion: 0.11
Nodes (19): buildInsights(), idr(), Insight, OwnerDashboard, percentChange(), rupiahRingkas(), ACTION_LABEL, CAN_CREATE_ORDER (+11 more)

### Community 134 - "kehadiran/route.ts"
Cohesion: 0.83
Nodes (3): GET(), ok(), sel()

### Community 135 - "Rencana Penyempurnaan Aplikasi"
Cohesion: 0.25
Nodes (7): Aturan kerja yang tetap, Rencana Penyempurnaan Aplikasi, Tahap 0 — Sebelum simulasi (minggu ini), Tahap 1 — Setelah simulasi (1–2 minggu), Tahap 2 — Pengenalan wajah (2–4 minggu), Tahap 3 — Operasional, Tahap 4 — Pertumbuhan

### Community 136 - "input-absen/page.tsx"
Cohesion: 0.21
Nodes (9): inputAbsen(), waktuOk(), Cab, dynamic, Hari, InputAbsen(), metadata, SUMBER (+1 more)

### Community 137 - "ekspor/[jenis]/route.ts"
Cohesion: 0.31
Nodes (5): GET(), KOLOM, sel(), tgl(), tglOk()

### Community 138 - "alur-kasir-keuangan.cjs"
Cohesion: 0.18
Nodes (8): asUser(), { chromium }, DB, { execFileSync }, fs, ok(), sepat(), sql()

### Community 139 - "penganalisis-aplikasi.md"
Cohesion: 0.40
Nodes (4): Aturan tetap proyek (baca dulu), Cara bekerja, Format laporan, Ruang lingkup analisis

### Community 140 - "KlaimKartu.tsx"
Cohesion: 0.29
Nodes (9): ST, ubahKlaim(), usulKlaim(), KlaimAntrean(), metadata, JENIS, Klaim, KlaimKartu() (+1 more)

### Community 141 - "status.ts"
Cohesion: 0.10
Nodes (29): Aksi, aksiBerikut(), ArahArus, arahArus(), BarisArus, FASE_KELUAR, FASE_MASUK, FaseArus (+21 more)

### Community 142 - "Persiapan Simulasi Aplikasi"
Cohesion: 0.29
Nodes (6): A. Syarat sebelum simulasi (centang semua), B. Absensi (wajib semua karyawan), C. Skenario per peran (urutan alur barang), D. Yang diawasi saat simulasi, E. Setelah simulasi, Persiapan Simulasi Aplikasi

### Community 143 - "klaim/aksi.ts"
Cohesion: 0.50
Nodes (5): kirimKlaim(), KlaimHasil, s(), KlaimForm(), JENIS_KLAIM

### Community 144 - "tagihan/[id]/page.tsx"
Cohesion: 0.14
Nodes (25): Detail, metadata, STATUS, TagihanDetail(), LABEL, metadata, Row, TABS (+17 more)

### Community 146 - "Pertanyaan terbuka (butuh keputusan pemilik)"
Cohesion: 0.40
Nodes (4): Asumsi yang dipakai pada Sales Marketing, Depo, dan serah otomatis (8 Des 2026), Perlu data atau pengukuran dulu, Perlu keputusan bisnis, Pertanyaan terbuka (butuh keputusan pemilik)

### Community 147 - "pegawai/actions.ts"
Cohesion: 0.36
Nodes (9): ajukanCuti(), aturShift(), hapusDokumen(), kembali(), putusCuti(), putusCutiPegawai(), selesai(), simpanDokumen() (+1 more)

### Community 148 - "resi/[id]/page.tsx"
Cohesion: 0.10
Nodes (9): Detail, METODE_BAYAR, PayInfo, Pod, Aturan, ATURAN, cocok(), penerimaDisarankan() (+1 more)

### Community 149 - "PodForm.tsx"
Cohesion: 0.50
Nodes (3): kecilkan(), PodForm(), pilihFoto()

### Community 150 - "[resi]/page.tsx"
Cohesion: 0.24
Nodes (9): GET(), dynamic, generateMetadata(), P, Track(), JalurKiriman(), kunciIp(), lacakDenganJaga (+1 more)

### Community 154 - "staffRpc"
Cohesion: 0.06
Nodes (30): GET(), gantiQr(), Cabang, dynamic, metadata, back(), segarkan(), simpanCatatan() (+22 more)

### Community 157 - "unduh/route.ts"
Cohesion: 0.28
Nodes (5): Baris, Ekspor, GET(), sel(), wkt()

### Community 159 - "middleware.ts"
Cohesion: 0.40
Nodes (3): @supabase/ssr@^0.6.1, config, @supabase/ssr

### Community 160 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, start, typecheck

## Knowledge Gaps
- **10 isolated node(s):** `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1164 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `pegawai/page.tsx`, `FollowupCard.tsx`, `alokasi/page.tsx`, `(publik)/[slug]/page.tsx`, `input-absen/page.tsx`, `OwnerDashboard.tsx`, `lib/seo.ts`, `konten/actions.ts`, `JemputKartu.tsx`, `KlaimKartu.tsx`, `manifest/[id]/page.tsx`, `react`, `pindai/actions.ts`, `kehadiran/page.tsx`, `tagihan/[id]/page.tsx`, `pegawai/actions.ts`, `resi/[id]/page.tsx`, `app/masuk/page.tsx`, `publicView.ts`, `react`, `rekrutmen/actions.ts`, `arus/page.tsx`, `staffRpc`, `breadcrumbLd`, `PeranDashboard.tsx`, `resi.ts`, `chat.ts`, `[resi]/page.tsx`, `ongkir/page.tsx`, `app/actions.ts`, `middleware.ts`, `StaffHome.tsx`, `owner/page.tsx`, `Icon`, `publicRpc.ts`, `ringkasan/page.tsx`, `(publik)/page.tsx`, `app/laporan/page.tsx`, `korporat/[id]/page.tsx`, `AbsenForm.tsx`, `tinjau/page.tsx`, `kendala/actions.ts`, `StaffShell.tsx`, `lib/repo.ts`, `SubmitButton.tsx`, `rekrutmen/page.tsx`, `web/package.json`, `publicRpc.ts`, `cod/actions.ts`, `cari/page.tsx`, `HubDashboard.tsx`, `layanan/[slug]/page.tsx`, `Daftar.tsx`, `offline/page.tsx`, `panduan.tsx`, `PanduanAwal.tsx`, `resi/[id]/cetak/page.tsx`, `pod/page.tsx`, `karir/page.tsx`, `panduan-lanjutan.tsx`, `koreksi/page.tsx`, `index.ts`, `hapus-resi/page.tsx`, `RevisiPanel.tsx`, `PolesUI.tsx`, `getMe`, `pindai/actions.ts`, `laba-rugi/page.tsx`, `portal/[token]/page.tsx`, `bayar-tujuan/actions.ts`, `kas/page.tsx`, `TabBar.tsx`?**
  _High betweenness centrality (0.144) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `requireRole()` (e.g. with `Ruang lingkup analisis` and `Dokumen proyek (baca sebelum mengubah)`) actually correct?**
  _`requireRole()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `alokasi/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06288448393711552 - nodes in this community are weakly interconnected._
- **Why does `staffRpc()` connect `staffRpc` to `pegawai/page.tsx`, `FollowupCard.tsx`, `alokasi/page.tsx`, `kehadiran/route.ts`, `input-absen/page.tsx`, `ekspor/[jenis]/route.ts`, `next`, `OwnerDashboard.tsx`, `JemputKartu.tsx`, `KlaimKartu.tsx`, `manifest/[id]/page.tsx`, `react`, `konten/actions.ts`, `kehadiran/page.tsx`, `pindai/actions.ts`, `pegawai/actions.ts`, `resi/[id]/page.tsx`, `app/masuk/page.tsx`, `tagihan/[id]/page.tsx`, `react`, `rekrutmen/actions.ts`, `arus/page.tsx`, `PeranDashboard.tsx`, `unduh/route.ts`, `app/actions.ts`, `Icon`, `publicRpc.ts`, `ringkasan/page.tsx`, `app/laporan/page.tsx`, `korporat/[id]/page.tsx`, `tinjau/page.tsx`, `kendala/actions.ts`, `SubmitButton.tsx`, `rekrutmen/page.tsx`, `cod/actions.ts`, `cari/page.tsx`, `Daftar.tsx`, `resi/[id]/cetak/page.tsx`, `pod/page.tsx`, `koreksi/page.tsx`, `hapus-resi/page.tsx`, `RevisiPanel.tsx`, `getMe`, `pindai/actions.ts`, `laba-rugi/page.tsx`, `bayar-tujuan/actions.ts`, `kas/page.tsx`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Should `pusat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07389162561576355 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `FollowupCard.tsx`, `jemput/aksi.ts`, `LamarForm.tsx`, `pindai/actions.ts`, `alokasi/page.tsx`, `react-dom`, `OwnerDashboard.tsx`, `lib/seo.ts`, `next`, `konten/actions.ts`, `JemputKartu.tsx`, `KlaimKartu.tsx`, `manifest/[id]/page.tsx`, `react`, `tagihan/[id]/page.tsx`, `klaim/aksi.ts`, `breadcrumbLd`, `app/masuk/page.tsx`, `PodForm.tsx`, `rekrutmen/actions.ts`, `ongkir/page.tsx`, `PolesUI.tsx`, `resi.ts`, `publicView.ts`, `[resi]/page.tsx`, `staffRpc`, `StaffHome.tsx`, `Icon`, `publicRpc.ts`, `(publik)/page.tsx`, `AbsenForm.tsx`, `tinjau/page.tsx`, `kendala/actions.ts`, `StaffShell.tsx`, `SubmitButton.tsx`, `Toast.tsx`, `rekrutmen/page.tsx`, `web/package.json`, `publicRpc.ts`, `layanan/[slug]/page.tsx`, `Daftar.tsx`, `panduan.tsx`, `PanduanAwal.tsx`, `resi/[id]/cetak/page.tsx`, `karir/page.tsx`, `index.ts`, `RevisiPanel.tsx`, `pindai/actions.ts`, `InvoiceForm.tsx`, `ModaField.tsx`, `TabBar.tsx`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._