## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.

## Agen desain UI/UX

Untuk merapikan tampilan (tata letak HP dan komputer, form, kartu angka, pembagian fitur per peran), gunakan agen `ui-ux-designer` (`.claude/agents/ui-ux-designer.md`). Agen ini mengikuti Tema Malam Kamil (lihat di bawah); ia bekerja dari tangkapan layar nyata dan memakai komponen tata letak yang sudah ada di `apps/web/src/app/globals.css`.

## Skill UI/UX Pro Max
Skill `ui-ux-pro-max` (MIT, dari github.com/nextlevelbuilder/ui-ux-pro-max-skill) terpasang di `.claude/skills/ui-ux-pro-max`. Pakai untuk panduan susunan, UX, grafik, dan aksesibilitas (`python3 -I .claude/skills/ui-ux-pro-max/scripts/search.py "<kata kunci>" --domain ux`). Palet dan font dari rekomendasi skill TIDAK dipakai; warna proyek mengikuti Tema Malam Kamil. Prinsip menu bawah: tiap tombol punya satu fungsi; jumlah tombol bebas (6 sampai 8 boleh) asal jelas di HP dan rapi di komputer; statistik tampil sebagai kartu atau grafik (bukan dropdown).

## Tema Malam Kamil (arahan pemilik, 23 Nov 2026)
Aplikasi petugas (`/app`) memakai tema gelap bergradien teal dari warna logo, kartu kaca, menu bawah melayang dengan tombol tengah (Pindai) menonjol, tombol utama aqua; oranye hanya untuk peringatan. Ini menggantikan aturan lama "tema warna tidak boleh diubah". Gaya ada di akhir `apps/web/src/app/globals.css` (bagian TEMA MALAM KAMIL, berlaku lewat `body:has(.appshell)`). Website publik belum memakai tema ini. Jangan menambah warna baru di luar token tema.

## Dokumen proyek (baca sebelum mengubah)
- `docs/PETA-ARSITEKTUR.md`: struktur folder, alur data, tabel penting, variabel lingkungan.
- `docs/MATRIKS-PERAN.md`: peran × halaman, dibuat dari kode (`python3 tools/matriks-peran.py`; jalankan ulang setelah mengubah `requireRole`).
- `docs/RUNBOOK.md`: cara menguji, memasang migrasi, deploy, dan memulihkan. Aturan emas: migrasi produksi dipasang SEBELUM push kode yang bergantung padanya; migrasi baru didaftarkan di `db/test/run.sh` dan `e2e/setup.sh`.
- `docs/KEPUTUSAN-DAN-UTANG.md`: keputusan bisnis yang berlaku dan utang teknis. Perbarui bila ada keputusan baru.
- Aturan penting: Kasir menentukan harga resi sendiri dan hanya membatalkan resi (tidak menghapus); hapus permanen hanya Super Admin; daftar harga publik hanya estimasi di kalkulator.

## Alur kerja hybrid: Google AI Studio (UI) dan Claude Code (Backend)
Kode aplikasi ada di `apps/web/src/` (monorepo; tidak ada `src/` di akar). Semua jalur di bawah relatif terhadap `apps/web/`.

### Pembagian wilayah
- **AI Studio (Frontend):** `src/components/**` dan tampilan JSX/CSS di `src/app/**/page.tsx`.
- **Claude Code (Backend):** `src/app/api/**`, `src/services/**`, `src/lib/**`, `src/types/**`, `src/middleware.ts`, skema dan migrasi database (`db/`), autentikasi, `packages/core`, webhook, dan payment gateway. WhatsApp tetap manual (tautan wa.me), bukan webhook otomatis.
- Catatan: gaya proyek ini adalah CSS biasa di `src/app/globals.css` (Tema Malam Kamil), bukan Tailwind. Jangan menambahkan Tailwind atau warna di luar token tema.

### Saat menarik perubahan dari branch AI Studio (`git merge` / `git pull`)
- Jangan menimpa styling CSS, layout mobile, atau komponen 3D/Framer Motion di `src/components/`. Bila konflik, pertahankan sisi AI Studio untuk tampilan.
- Menyambung UI ke backend: ganti data tiruan (mock) dengan pemanggilan fungsi dari `src/services/*`, tanpa mengubah class CSS atau struktur DOM. Nama `id`, `name`, dan teks tombol dipertahankan karena dipakai `e2e/flow.cjs`.
- Konflik `package.json`: gabungkan kedua daftar dependency (UI AI Studio + Backend), jangan menghapus salah satunya. Lalu jalankan `npm install` agar `package-lock.json` sinkron sebelum push.

### Kontrak data
- Semua tipe utama ada di `src/types/logistics.ts` (`ShipmentManifest`, `ManifestRingkas`, `TrackingLog`, `BranchLedger`, `TariffRate`, `ServiceResult`). Bentuknya mengikuti hasil RPC database sebenarnya.
- Fungsi siap pakai di `src/services/` (kini `manifestService.ts`; `trackingService.ts` dan `financeService.ts` menyusul). Fungsi mengembalikan `ServiceResult<T>`: `{ ok: true, data }` atau `{ ok: false, error }`. Komponen tidak memanggil Supabase atau `staffRpc` langsung.
- Berkas di `src/services/` memakai `server-only`: panggil dari Server Component atau Server Action, jangan dari komponen klien.

### Git workflow
- AI Studio diarahkan push ke branch `feat/ui-studio`.
- Hanya Claude Code yang menggabungkan ke `main`, dan hanya setelah `npm run build -w @kamil/web` dan `cd apps/web && npx tsc --noEmit -p .` lulus. Migrasi produksi dipasang SEBELUM push kode yang bergantung padanya (lihat `docs/RUNBOOK.md`).
- Peringatan: setiap push ke branch yang tersambung Vercel menjadi deploy produksi. Cabang kerja Claude Code saat ini `claude/admiring-hamilton-b8lpc2` tersambung ke produksi; sambungan Vercel ke `main` perlu dicek sebelum alur `feat/ui-studio` dipakai.
