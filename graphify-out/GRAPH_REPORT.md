# Graph Report - Kamillogistik  (2026-12-04)

## Corpus Check
- 1633 files · ~542,199 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 41 file(s) not represented in the graph (top: .csv 35, (none) 3, .example 1)

## Summary
- 2541 nodes · 6539 edges · 147 communities (130 shown, 17 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `72bb2eab`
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
- laporan/page.tsx
- PeranDashboard.tsx
- lib/seo.ts
- karir/page.tsx
- konten/actions.ts
- timbang/page.tsx
- ringkasan/page.tsx
- manifest/[id]/page.tsx
- karyawan/actions.ts
- [resi]/page.tsx
- kehadiran/page.tsx
- seed.ts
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
- panduan.tsx
- validate_data.py
- web/vercel.json
- Peta 25 fitur untuk tiap akun
- pusat/page.tsx
- waLink
- Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik
- vercel.json
- (publik)/layout.tsx
- (publik)/page.tsx
- HitungVolume.tsx
- app/actions.ts
- skenario.cjs
- Icon
- react
- design_system.py
- preview.py
- Analisis kekurangan aplikasi (November 2026)
- panduan-lanjutan.tsx
- StaffShell.tsx
- dependencies
- LamarForm.tsx
- web/package.json
- AbsenForm.tsx
- resi.test.ts
- DesignSystemGenerator
- klaim/aksi.ts
- rekrutmen/page.tsx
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
- json
- ui-ux-designer.md
- staffRpc
- harga-publik/page.tsx
- TabBar.tsx
- inspection.ts
- tanda-terima/[id]/page.tsx
- CariPilih
- status.ts
- sw.js
- chat.test.ts
- laporan.cjs
- KendalaPanel.tsx
- resi/[id]/page.tsx
- arus.ts
- Pemindai.tsx
- hapus-resi/page.tsx
- app/baru/page.tsx
- [resi]/page.tsx
- Keputusan bisnis dan utang teknis
- resi/[id]/cetak/page.tsx
- chat.ts
- src/app/layout.tsx
- cari/page.tsx
- getMe
- _resolve_color_mode
- arus/page.tsx
- jemput/aksi.ts
- middleware.ts
- scripts
- manifest/[id]/cetak/page.tsx
- Scene3D.tsx
- Peta arsitektur
- ManifestPindai.tsx
- InvoiceForm.tsx
- kehadiran/route.ts
- _flatten_tokens
- TeruskanPanel.tsx
- owner.ts
- offline/page.tsx
- auth.ts
- laba-rugi/page.tsx
- supabaseServer
- koreksi/page.tsx
- JenisKiriman.tsx
- audit-semua-peran.cjs
- ekspor/[jenis]/route.ts
- tagihan/page.tsx
- riwayat/page.tsx
- owner/page.tsx
- PolesUI.tsx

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
- `Alur data` --references--> `publicRpcCached()`  [INFERRED]
  docs/PETA-ARSITEKTUR.md → apps/web/src/lib/publicRpc.ts
- `Alur data` --references--> `publicRpc()`  [INFERRED]
  docs/PETA-ARSITEKTUR.md → apps/web/src/lib/publicRpc.ts
- `Matriks peran × halaman` --references--> `requireRole()`  [INFERRED]
  docs/MATRIKS-PERAN.md → apps/web/src/lib/auth.ts

## Import Cycles
- None detected.

## Communities (147 total, 17 thin omitted)

### Community 0 - "CLAUDE.md"
Cohesion: 0.29
Nodes (6): Agen desain UI/UX, Dokumen proyek (baca sebelum mengubah), graphify, Poles tampilan lebih terang (arahan pemilik, Des 2026), Skill UI/UX Pro Max, Tema Malam Kamil (arahan pemilik, 23 Nov 2026)

### Community 1 - "FollowupCard.tsx"
Cohesion: 0.22
Nodes (14): tandaiDihubungi(), FollowupCard(), FOLLOWUP_LABEL, FollowupItem, FollowupKind, followupLink(), followupMessage(), rp() (+6 more)

### Community 2 - "alokasi/page.tsx"
Cohesion: 0.07
Nodes (59): metadata, Alokasi(), Item, KIRIMAN_JENIS, metadata, BerandaMV(), metadata, Baris (+51 more)

### Community 3 - "pusat.ts"
Cohesion: 0.09
Nodes (23): Aksi, AKUN, ARUS, CARI, CODM, DIHUBUNGI, G(), grupPusatAsli() (+15 more)

### Community 4 - "rupiah"
Cohesion: 0.15
Nodes (22): Detail, metadata, STATUS, TagihanDetail(), Pratinjau(), dynamic, metadata, PublicInvoice() (+14 more)

### Community 5 - "(publik)/[slug]/page.tsx"
Cohesion: 0.11
Nodes (41): dynamicParams, find(), generateMetadata(), generateStaticParams(), revalidate, RoutePage(), WilayahPage(), faqLd() (+33 more)

### Community 6 - "flow.cjs"
Cohesion: 0.17
Nodes (11): act(), { chromium }, ctxFor(), invoiceKasir(), login(), noOverflow(), ok(), pilihTujuan() (+3 more)

### Community 7 - "laporan/page.tsx"
Cohesion: 0.28
Nodes (12): akhirBulan(), awalBulan(), bulanIni(), EKSPOR, geser(), iso(), Laporan, LaporanPemilik() (+4 more)

### Community 8 - "PeranDashboard.tsx"
Cohesion: 0.20
Nodes (27): Beranda(), KendalaBadge(), Spark(), Angka(), DepoDash(), DepoData, GudangDash(), GudangData (+19 more)

### Community 9 - "lib/seo.ts"
Cohesion: 0.10
Nodes (36): GET(), revalidate, GET(), revalidate, Kontak(), metadata, generateMetadata(), LayananHalaman() (+28 more)

### Community 10 - "karir/page.tsx"
Cohesion: 0.18
Nodes (14): Karir(), metadata, LANGKAH, MANFAAT, metadata, Mitra(), Buka, LamarCtx (+6 more)

### Community 11 - "konten/actions.ts"
Cohesion: 0.09
Nodes (34): geserKonten(), hapusKonten(), Hasil, muatBawaan(), segar(), simpanKonten(), BuktiShowcase(), JENIS (+26 more)

### Community 12 - "timbang/page.tsx"
Cohesion: 0.24
Nodes (9): cariBarangTimbang(), num(), timbangBarang(), dynamic, Info, metadata, angka(), fmt() (+1 more)

### Community 13 - "ringkasan/page.tsx"
Cohesion: 0.11
Nodes (20): Catatan(), metadata, NAMA, Row, dynamic, Lane, LANE_LABEL, metadata (+12 more)

### Community 14 - "manifest/[id]/page.tsx"
Cohesion: 0.14
Nodes (30): back(), berangkatManifest(), bongkarSemuaLengkap(), buatManifest(), bukaSegel(), hapusManifest(), hasil(), isiModa() (+22 more)

### Community 15 - "karyawan/actions.ts"
Cohesion: 0.19
Nodes (17): HasilKaryawan, koreksiAbsen(), OFFSET, resetPin(), segarkan(), simpanCabang(), simpanKaryawan(), ubahAktif() (+9 more)

### Community 16 - "[resi]/page.tsx"
Cohesion: 0.11
Nodes (24): dynamic, POST(), GET(), GET(), alt, contentType, dynamic, Og() (+16 more)

### Community 17 - "kehadiran/page.tsx"
Cohesion: 0.24
Nodes (11): Cab, dynamic, fmtMenit(), Hari, Kehadiran(), metadata, ok(), Peg (+3 more)

### Community 18 - "seed.ts"
Cohesion: 0.08
Nodes (31): Place, RouteService, ShipmentRecord, TrackEvent, buildEvents(), DEMO_ROUTES, DEMO_SHIPMENTS, ev() (+23 more)

### Community 19 - "staffRpc"
Cohesion: 0.12
Nodes (24): aturHubTransit(), aturTempo(), batalkanBayar(), buatPetugas(), catatBayar(), flag(), go(), hardcopyDiterima() (+16 more)

### Community 20 - "steps"
Cohesion: 0.11
Nodes (17): SITE_URL, jobs, uji, name, on, pull_request, push, branches (+9 more)

### Community 21 - "brand.ts"
Cohesion: 0.09
Nodes (24): dynamic, M, metadata, dynamic, Masuk, metadata, PESAN, NotFound() (+16 more)

### Community 22 - "publicView.ts"
Cohesion: 0.17
Nodes (14): Proses(), ICON, ResiStepper(), SHORT, SHORT_MODA, maskName(), MODA_KATA, PUBLIC_STEPS (+6 more)

### Community 23 - "alokasi/page.tsx"
Cohesion: 0.12
Nodes (44): angka(), balik(), buatLinkVendor(), cabutLinkVendor(), daftarSJ(), desimal(), flag(), go() (+36 more)

### Community 24 - "ongkir/page.tsx"
Cohesion: 0.07
Nodes (15): POST(), metadata, Ongkir(), Calculator(), hitung(), emptyItem(), Item, num() (+7 more)

### Community 25 - "input-absen/page.tsx"
Cohesion: 0.22
Nodes (8): inputAbsen(), waktuOk(), Cab, dynamic, Hari, metadata, SUMBER, wita()

### Community 26 - "resi.ts"
Cohesion: 0.13
Nodes (19): KodeResi(), BULAN, CaraMasuk, explainResi(), formatResi(), MANIFEST_STATUS_LABEL, MASUK_KODE, MASUK_LABEL (+11 more)

### Community 27 - "Panduan untuk Pak Kamil (cukup lewat HP)"
Cohesion: 0.12
Nodes (15): Animasi proses, Aplikasi petugas (alamat: `/masuk`), Bagaimana sistem ini dijalankan, Cara minta perubahan (selalu lewat chat dengan Claude), Dashboard Pemilik (hanya memantau), Hal yang perlu diketahui, Invoice dan pembayaran, Lowongan kerja, konten website, dan akun baru (+7 more)

### Community 28 - "OwnerDashboard.tsx"
Cohesion: 0.13
Nodes (25): Fin, Keuangan(), metadata, AreaChart(), BarChart(), BULAN, CountUp(), Donut() (+17 more)

### Community 29 - "Login dengan Gmail (Google)"
Cohesion: 0.25
Nodes (7): 1. Buat kunci di Google Cloud, 2. Aktifkan di Supabase, 3. Alamat kembali, 4. Matikan pendaftaran bebas (penting), 5. Nyalakan tombol, Cara pakai, Login dengan Gmail (Google)

### Community 30 - "rekrutmen/page.tsx"
Cohesion: 0.05
Nodes (34): hapusLamaran(), ubahLamaran(), LamaranKartu(), b64(), here, jwt(), pool, session() (+26 more)

### Community 31 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, incremental, isolatedModules, jsx, lib, paths, plugins (+4 more)

### Community 32 - "Kamil Logistik Express"
Cohesion: 0.17
Nodes (11): Berikutnya, Catatan data (perlu konfirmasi Fase 0), Fitur inti, Fitur tambahan (migrasi 014-018), Identitas visual (dari materi promosi), Kamil Logistik Express, Keamanan dan uji penetrasi, Pricelist dan data (+3 more)

### Community 33 - "publicRpc.ts"
Cohesion: 0.21
Nodes (9): kirimVendor(), dynamic, Info, metadata, MODA, Vendor(), JENIS, VendorForm() (+1 more)

### Community 34 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noEmit, noUncheckedIndexedAccess, resolveJsonModule, skipLibCheck (+2 more)

### Community 35 - "core.py"
Cohesion: 0.05
Nodes (33): BM25, _contains_phrase(), detect_domain(), _domain_keywords(), _exact_match_diagnostic(), _exact_row_identity(), _exact_stack_identifier(), _file_signature() (+25 more)

### Community 36 - "StaffHome.tsx"
Cohesion: 0.17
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

### Community 48 - "panduan.tsx"
Cohesion: 0.10
Nodes (12): alt, contentType, Og(), revalidate, size, E, revalidate, SEGMEN (+4 more)

### Community 49 - "validate_data.py"
Cohesion: 0.09
Nodes (38): _catalog_date(), _check_app_interface_contract(), _check_catalog_contract(), _check_catalog_summary(), _check_chart_contract(), _check_color_contract(), _check_core_data_contract(), _check_file() (+30 more)

### Community 52 - "Peta 25 fitur untuk tiap akun"
Cohesion: 0.13
Nodes (14): 1. Pemilik (hanya memantau), 2. Kepala gudang (Manajer), 3. Kasir (mitra), 4. Kurir, 5. Staf gudang, 6. Sopir kontainer, 7. HRD, 8. Admin konten (+6 more)

### Community 53 - "pusat/page.tsx"
Cohesion: 0.20
Nodes (9): AppLayout(), dynamic, metadata, Hari, metadata, RingkasanHari, PERAN_PUSAT, PusatItem (+1 more)

### Community 54 - "waLink"
Cohesion: 0.09
Nodes (33): BeratVolumetrik(), FAQ, metadata, Hub(), metadata, revalidate, Jadwal(), metadata (+25 more)

### Community 55 - "Spesifikasi Divisi MV (Mitra Vendor) untuk Kamil Logistik"
Cohesion: 0.10
Nodes (20): 0. Ringkasan untuk rapat (1 halaman), 10. Keputusan yang dibutuhkan dari tim, 11. Yang belum saya verifikasi dari kode, 1. Peran dan jobdesk MV, 2.1 Atribut wajib tiap pengiriman, 2.2 Masalah yang ditemukan di kode saat ini, 2.3 Matriks akses modul MV, 2.4 Penjualan per cabang: terkelompok dan filter pintar (+12 more)

### Community 57 - "(publik)/layout.tsx"
Cohesion: 0.15
Nodes (12): PublikLayout(), TABS, AutoLabel(), Gerak(), GoogleTag(), Window, LANGSUNG, Menu (+4 more)

### Community 58 - "(publik)/page.tsx"
Cohesion: 0.17
Nodes (22): Home(), JANGKAUAN, KIRIM, LANGKAH, LAYANAN, metadata, revalidate, USP (+14 more)

### Community 59 - "HitungVolume.tsx"
Cohesion: 0.60
Nodes (3): f(), HitungVolume(), n()

### Community 60 - "app/actions.ts"
Cohesion: 0.24
Nodes (14): back(), buatResi(), catatTerima(), lanjut(), num(), periksa(), serahkan(), terbitkanInvoice() (+6 more)

### Community 61 - "skenario.cjs"
Cohesion: 0.23
Nodes (11): act(), { chromium }, direction(), fs, login(), ok(), periksaDulu(), pick() (+3 more)

### Community 62 - "Icon"
Cohesion: 0.08
Nodes (61): QrAbsen(), Cod(), HapusResiPage(), HargaPublik(), JemputAntrean(), PengaturanAbsen(), KaryawanHalaman(), Kendala() (+53 more)

### Community 63 - "react"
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

### Community 68 - "panduan-lanjutan.tsx"
Cohesion: 0.29
Nodes (6): DATA_A, ARTIKEL_LANJUTAN, DATA_B, Bagian, Data, LAYANAN

### Community 69 - "StaffShell.tsx"
Cohesion: 0.18
Nodes (14): Ctx, NavIndukProvider(), StaffHeader(), Me, StaffShell(), Tab, TabTopik(), Topik (+6 more)

### Community 70 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, bwip-js@^4.11.4, @kamil/core@*, next@^15.1.0, react@^19.0.0, react-dom@^19.0.0, @supabase/supabase-js@^2.119.0, @zxing/library@^0.23.0 (+5 more)

### Community 71 - "LamarForm.tsx"
Cohesion: 0.23
Nodes (7): kirimLamaran(), LamarHasil, s(), bacaPdf(), kecilkan(), LamarForm(), pilihBerkas()

### Community 72 - "web/package.json"
Cohesion: 0.21
Nodes (12): devDependencies, @types/node@^22, @types/react@^19, @types/react-dom@^19, typescript@^5.6.0, typescript, name, private (+4 more)

### Community 73 - "AbsenForm.tsx"
Cohesion: 0.25
Nodes (13): absenCatat(), absenPortal(), ajukanCuti(), cek(), HasilAbsen, HasilPortal, Absen(), dynamic (+5 more)

### Community 75 - "DesignSystemGenerator"
Cohesion: 0.11
Nodes (4): DesignSystemGenerator, _filter_anti_patterns_for_mode(), _resolve_dial(), apply_decision_rules()

### Community 76 - "klaim/aksi.ts"
Cohesion: 0.50
Nodes (5): kirimKlaim(), KlaimHasil, s(), KlaimForm(), JENIS_KLAIM

### Community 77 - "rekrutmen/page.tsx"
Cohesion: 0.16
Nodes (9): metadata, aturPosisi(), D, lama(), metadata, Rekrutmen(), WARNA, Lamaran (+1 more)

### Community 78 - "HubDashboard.tsx"
Cohesion: 0.16
Nodes (8): Agenda, HubDashboard(), HubData, jam(), PERAN, STMAN, wkt(), StatItem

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
Cohesion: 0.14
Nodes (20): Arus(), Cari(), iso(), Komisi(), metadata, Row, metadata, Semua() (+12 more)

### Community 85 - "lib/repo.ts"
Cohesion: 0.11
Nodes (26): isValidResi(), ASAL_HARGA, AsalHarga, Baris, cariHarga(), cariHargaBalik(), CATATAN_BALIK, CATATAN_KELOMPOK (+18 more)

### Community 86 - "Icon.tsx"
Cohesion: 0.13
Nodes (14): modaTersedia(), Baru(), metadata, CaraMasukField(), P, MetodeBayar(), ModaField(), SEMUA (+6 more)

### Community 87 - "laporan.cjs"
Cohesion: 0.22
Nodes (5): { chromium, devices }, PAGES, bwip, { chromium }, fs

### Community 88 - "vitest"
Cohesion: 0.09
Nodes (18): dependencies, zod@^3.23.0, devDependencies, typescript@^5.6.0, vitest@^2.1.0, typescript, main, name (+10 more)

### Community 89 - "publicRpc.ts"
Cohesion: 0.10
Nodes (23): ST, ubahCalonMitra(), catatJemput(), ST, ubahJemput(), ST, ubahKlaim(), usulKlaim() (+15 more)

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

### Community 95 - "json"
Cohesion: 0.22
Nodes (5): _object_without_duplicates(), parse_decision_rules(), _validate_action(), dump(), rows()

### Community 96 - "ui-ux-designer.md"
Cohesion: 0.29
Nodes (6): Aturan tetap proyek, Cara bekerja, Kecerdasan desain: skill ui-ux-pro-max, Prinsip menu bawah (tombol navbar), Sistem tata letak (pakai ulang, jangan membuat gaya baru tanpa alasan), Yang kamu hindari

### Community 97 - "staffRpc"
Cohesion: 0.06
Nodes (35): GET(), gantiQr(), dynamic, metadata, CalonMitra(), metadata, angka(), daftarKorporat() (+27 more)

### Community 98 - "harga-publik/page.tsx"
Cohesion: 0.30
Nodes (8): back(), segarkan(), simpanCatatan(), simpanHarga(), tambahHarga(), ASAL, Baris, metadata

### Community 99 - "TabBar.tsx"
Cohesion: 0.36
Nodes (7): Sidebar(), Tab, DenganParam(), IsiTab(), Tab, TabBar(), isActive()

### Community 100 - "inspection.ts"
Cohesion: 0.20
Nodes (9): kecilkan(), KONDISI, tambah(), Inspection, InspectionStage, isProblem(), KEMASAN_LABEL, KONDISI_LABEL (+1 more)

### Community 101 - "tanda-terima/[id]/page.tsx"
Cohesion: 0.22
Nodes (6): B, dynamic, metadata, dynamic, metadata, TT

### Community 102 - "CariPilih"
Cohesion: 0.40
Nodes (9): CariPilih(), ambil(), buka(), pasang(), pasangChip(), pindai(), sinkron(), Item (+1 more)

### Community 103 - "status.ts"
Cohesion: 0.09
Nodes (29): ACTION_LABEL, CAN_CREATE_ORDER, CAN_PRINT_LABEL, NextAction, nextAction(), OWNER_ROLE, OWNER_VIEW, PERAN_BARU (+21 more)

### Community 106 - "laporan.cjs"
Cohesion: 0.38
Nodes (6): { chromium }, data, esc(), fs, img(), sections

### Community 107 - "KendalaPanel.tsx"
Cohesion: 0.11
Nodes (18): metadata, Row, ST, C, dynamic, metadata, ZONA, back() (+10 more)

### Community 109 - "arus.ts"
Cohesion: 0.26
Nodes (13): Aksi, aksiBerikut(), ArahArus, arahArus(), BarisArus, FASE_KELUAR, FASE_MASUK, FaseArus (+5 more)

### Community 110 - "Pemindai.tsx"
Cohesion: 0.18
Nodes (7): @zxing/browser@^0.2.1, bunyi(), HasilCari, HINTS, Pemindai(), Props, @zxing/browser

### Community 111 - "hapus-resi/page.tsx"
Cohesion: 0.25
Nodes (5): hapusResi(), Baris, metadata, STATUS, PilihSemua()

### Community 112 - "app/baru/page.tsx"
Cohesion: 0.17
Nodes (12): back(), batalkanResi(), FIELD, ubahResi(), D, NAMA, Rev, Area (+4 more)

### Community 113 - "[resi]/page.tsx"
Cohesion: 0.16
Nodes (11): kirimNilai(), NilaiHasil, Lacak(), metadata, dynamic, P, Track(), JalurKiriman() (+3 more)

### Community 114 - "Keputusan bisnis dan utang teknis"
Cohesion: 0.33
Nodes (5): Gagasan yang disetujui untuk dipertimbangkan (belum dikerjakan), Keputusan bisnis dan utang teknis, Keputusan yang berlaku, Selesai (Des 2026), Utang teknis dan hal yang belum selesai

### Community 115 - "resi/[id]/cetak/page.tsx"
Cohesion: 0.21
Nodes (8): D, dynamic, metadata, Label(), LabelData, LabelStudio(), Ukuran, UKURAN

### Community 116 - "chat.ts"
Cohesion: 0.18
Nodes (17): PEMBAGI_VOLUME, angka(), ChatDeps, ChatReply, CHIPS_AWAL, has(), jawab(), KODE_BOLEH (+9 more)

### Community 117 - "src/app/layout.tsx"
Cohesion: 0.21
Nodes (9): metadata, RootLayout(), viewport, Bar(), NavProgress(), hariIni(), PromptEvent, PwaRegister() (+1 more)

### Community 118 - "cari/page.tsx"
Cohesion: 0.19
Nodes (8): Hit, Man, metadata, Baris, Ekspor, GET(), sel(), wkt()

### Community 119 - "getMe"
Cohesion: 0.21
Nodes (8): BaruManifest(), metadata, cariKode(), metadata, dynamic, metadata, R, getMe

### Community 120 - "_resolve_color_mode"
Cohesion: 0.33
Nodes (3): _query_wants_dark(), _resolve_color_mode(), _style_is_dark_primary()

### Community 121 - "arus/page.tsx"
Cohesion: 0.13
Nodes (8): IKON_FASE, metadata, MODA, MODA_KEY, Param, PERAN_ARUS, Row, TUGAS

### Community 123 - "jemput/aksi.ts"
Cohesion: 0.50
Nodes (5): JemputHasil, kirimJemput(), s(), JemputForm(), LAYANAN_JEMPUT

### Community 124 - "middleware.ts"
Cohesion: 0.40
Nodes (3): @supabase/ssr@^0.6.1, config, @supabase/ssr

### Community 125 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, start, typecheck

### Community 126 - "manifest/[id]/cetak/page.tsx"
Cohesion: 0.26
Nodes (8): CetakManifest(), dynamic, M, metadata, SuratJalan(), Cetak(), barcodeSvg(), qrSvg()

### Community 127 - "Scene3D.tsx"
Cohesion: 0.29
Nodes (6): AMBER, Box, BOXES, MINT, SUN, TEAL

### Community 128 - "Peta arsitektur"
Cohesion: 0.25
Nodes (7): Alur data, Gambaran besar, Peta arsitektur, Peta folder, Tabel penting, Tampilan, Variabel lingkungan

### Community 129 - "ManifestPindai.tsx"
Cohesion: 0.38
Nodes (7): pindaiManifest(), ManifestPindai(), Pemindai, PemindaiPublik(), isManifestCode(), normalizeResi(), splitItem()

### Community 130 - "InvoiceForm.tsx"
Cohesion: 0.50
Nodes (4): Baris, InvoiceForm(), rp(), SARAN

### Community 131 - "kehadiran/route.ts"
Cohesion: 0.83
Nodes (3): GET(), ok(), sel()

### Community 133 - "TeruskanPanel.tsx"
Cohesion: 0.50
Nodes (3): Hub, Leg, MODA

### Community 134 - "owner.ts"
Cohesion: 0.39
Nodes (6): buildInsights(), idr(), Insight, OwnerDashboard, percentChange(), rupiahRingkas()

### Community 136 - "auth.ts"
Cohesion: 0.06
Nodes (33): metadata, metadata, Row, metadata, Row, D, dynamic, fmt() (+25 more)

### Community 137 - "laba-rugi/page.tsx"
Cohesion: 0.32
Nodes (7): Grup, LabaRugi(), Lap, metadata, MODA, tglOk(), wita()

### Community 138 - "supabaseServer"
Cohesion: 0.33
Nodes (6): keluar(), ganti(), GET(), masukGoogle(), supabaseConfigured, supabaseServer()

### Community 139 - "koreksi/page.tsx"
Cohesion: 0.38
Nodes (5): ke(), koreksiStatus(), dynamic, metadata, STATUS

### Community 140 - "JenisKiriman.tsx"
Cohesion: 0.38
Nodes (5): DataKendaraan(), V, JenisKiriman(), Kat, PILIHAN

### Community 141 - "audit-semua-peran.cjs"
Cohesion: 0.29
Nodes (5): AKUN, { chromium, devices }, fs, PUBLIK, TAUTAN

### Community 142 - "ekspor/[jenis]/route.ts"
Cohesion: 0.53
Nodes (5): GET(), KOLOM, sel(), tgl(), tglOk()

### Community 143 - "tagihan/page.tsx"
Cohesion: 0.40
Nodes (4): LABEL, metadata, Row, TABS

### Community 144 - "riwayat/page.tsx"
Cohesion: 0.50
Nodes (4): H, metadata, Riwayat(), Ubah()

## Knowledge Gaps
- **10 isolated node(s):** `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1003 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `waLink` to `FollowupCard.tsx`, `alokasi/page.tsx`, `ManifestPindai.tsx`, `rupiah`, `(publik)/[slug]/page.tsx`, `laporan/page.tsx`, `auth.ts`, `laba-rugi/page.tsx`, `PeranDashboard.tsx`, `konten/actions.ts`, `koreksi/page.tsx`, `ringkasan/page.tsx`, `manifest/[id]/page.tsx`, `karyawan/actions.ts`, `[resi]/page.tsx`, `kehadiran/page.tsx`, `tagihan/page.tsx`, `staffRpc`, `riwayat/page.tsx`, `brand.ts`, `owner/page.tsx`, `alokasi/page.tsx`, `publicView.ts`, `input-absen/page.tsx`, `ongkir/page.tsx`, `PolesUI.tsx`, `OwnerDashboard.tsx`, `rekrutmen/page.tsx`, `publicRpc.ts`, `StaffHome.tsx`, `offline/page.tsx`, `lib/seo.ts`, `panduan.tsx`, `karir/page.tsx`, `pusat/page.tsx`, `supabaseServer`, `(publik)/layout.tsx`, `(publik)/page.tsx`, `app/actions.ts`, `timbang/page.tsx`, `Icon`, `panduan-lanjutan.tsx`, `StaffShell.tsx`, `dependencies`, `web/package.json`, `AbsenForm.tsx`, `rekrutmen/page.tsx`, `HubDashboard.tsx`, `cod/page.tsx`, `halamanDari`, `Icon.tsx`, `publicRpc.ts`, `pegawai/page.tsx`, `PanduanAwal.tsx`, `staffRpc`, `harga-publik/page.tsx`, `TabBar.tsx`, `tanda-terima/[id]/page.tsx`, `KendalaPanel.tsx`, `resi/[id]/page.tsx`, `hapus-resi/page.tsx`, `app/baru/page.tsx`, `[resi]/page.tsx`, `resi/[id]/cetak/page.tsx`, `src/app/layout.tsx`, `cari/page.tsx`, `getMe`, `arus/page.tsx`, `middleware.ts`, `manifest/[id]/cetak/page.tsx`?**
  _High betweenness centrality (0.148) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `requireRole()` (e.g. with `Dokumen proyek (baca sebelum mengubah)` and `Matriks peran × halaman`) actually correct?**
  _`requireRole()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../../tsconfig.base.json`, `NODE_PATH`, `SITE_URL` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `alokasi/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07002012072434607 - nodes in this community are weakly interconnected._
- **Why does `staffRpc()` connect `staffRpc` to `FollowupCard.tsx`, `alokasi/page.tsx`, `kehadiran/route.ts`, `rupiah`, `laporan/page.tsx`, `auth.ts`, `laba-rugi/page.tsx`, `PeranDashboard.tsx`, `konten/actions.ts`, `koreksi/page.tsx`, `ringkasan/page.tsx`, `ekspor/[jenis]/route.ts`, `karyawan/actions.ts`, `manifest/[id]/page.tsx`, `kehadiran/page.tsx`, `tagihan/page.tsx`, `staffRpc`, `riwayat/page.tsx`, `brand.ts`, `alokasi/page.tsx`, `input-absen/page.tsx`, `OwnerDashboard.tsx`, `rekrutmen/page.tsx`, `pusat/page.tsx`, `supabaseServer`, `app/actions.ts`, `timbang/page.tsx`, `Icon`, `rekrutmen/page.tsx`, `cod/page.tsx`, `halamanDari`, `Icon.tsx`, `publicRpc.ts`, `pegawai/page.tsx`, `harga-publik/page.tsx`, `tanda-terima/[id]/page.tsx`, `KendalaPanel.tsx`, `resi/[id]/page.tsx`, `hapus-resi/page.tsx`, `app/baru/page.tsx`, `resi/[id]/cetak/page.tsx`, `cari/page.tsx`, `getMe`, `arus/page.tsx`, `manifest/[id]/cetak/page.tsx`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `pusat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09057971014492754 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Icon.tsx` to `FollowupCard.tsx`, `InvoiceForm.tsx`, `ManifestPindai.tsx`, `rupiah`, `alokasi/page.tsx`, `auth.ts`, `lib/seo.ts`, `karir/page.tsx`, `konten/actions.ts`, `JenisKiriman.tsx`, `timbang/page.tsx`, `karyawan/actions.ts`, `[resi]/page.tsx`, `PolesUI.tsx`, `brand.ts`, `publicView.ts`, `alokasi/page.tsx`, `ongkir/page.tsx`, `OwnerDashboard.tsx`, `rekrutmen/page.tsx`, `publicRpc.ts`, `StaffHome.tsx`, `panduan.tsx`, `pusat/page.tsx`, `(publik)/layout.tsx`, `(publik)/page.tsx`, `HitungVolume.tsx`, `Icon`, `react`, `StaffShell.tsx`, `dependencies`, `LamarForm.tsx`, `web/package.json`, `AbsenForm.tsx`, `klaim/aksi.ts`, `rekrutmen/page.tsx`, `HubDashboard.tsx`, `publicRpc.ts`, `PanduanAwal.tsx`, `staffRpc`, `TabBar.tsx`, `inspection.ts`, `CariPilih`, `KendalaPanel.tsx`, `Pemindai.tsx`, `app/baru/page.tsx`, `[resi]/page.tsx`, `resi/[id]/cetak/page.tsx`, `src/app/layout.tsx`, `jemput/aksi.ts`, `Scene3D.tsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._