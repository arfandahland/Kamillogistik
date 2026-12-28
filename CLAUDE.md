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

## Agen analisis aplikasi
Untuk audit mendalam dan rencana perbaikan terurut (tampilan, alur, fitur per peran, daftar/data, performa, keamanan, aksesibilitas, kode, uji), gunakan agen `penganalisis-aplikasi` (`.claude/agents/penganalisis-aplikasi.md`). Agen ini hanya membaca dan melapor (tanpa mengubah kode); eksekusi perbaikan dilakukan terpisah setelah laporan disetujui.

## Skill UI/UX Pro Max
Skill `ui-ux-pro-max` (MIT, dari github.com/nextlevelbuilder/ui-ux-pro-max-skill) terpasang di `.claude/skills/ui-ux-pro-max`. Pakai untuk panduan susunan, UX, grafik, dan aksesibilitas (`python3 -I .claude/skills/ui-ux-pro-max/scripts/search.py "<kata kunci>" --domain ux`). Palet dan font dari rekomendasi skill TIDAK dipakai; warna proyek mengikuti Tema Malam Kamil. Prinsip menu bawah: tiap tombol punya satu fungsi; di HP paling banyak 5 tombol (sisanya masuk panel "Lainnya"), di komputer menu samping lengkap; statistik tampil sebagai kartu atau grafik (bukan dropdown).

## Skill Taste (design-taste-frontend)
Skill `design-taste-frontend` (tasteskill, dari github.com/Leonxlnx/taste-skill) terpasang di `.claude/skills/design-taste-frontend`. Dipakai sebagai prinsip penataan (satu ide per bagian, tepi kiri-kanan sama, kolom seimbang, tombol jelas) untuk halaman publik DAN aplikasi petugas (`/app`), tetapi hanya di dalam Tema Malam Kamil: warna dan font mengikuti token, tanpa warna baru, tanpa pipeline situs/foto/efek dari skill. Audit tampilan semua peran: `e2e/audit-tampilan.cjs` (desktop 1440 dan HP 390; lihat komentar di berkas). Skill memasang hook Stop `scripts/gate.mjs` yang hanya aktif bila ada folder `.taste-skill/`.

## Poles tampilan lebih terang (arahan pemilik, Des 2026)
Tema Malam Kamil dibuat lebih terang (gradien teal `#0d5246` ke `#062c26`) dan lebih segar. Token status semantik: `--st-ok` zamrud (selesai/lunas), `--st-go` cyan (perjalanan), `--st-wait` kuning (tiba/menunggu), `--st-bad` mawar (tertahan/belum lunas); `.pill` memakai titik. Angka (resi, kg, rupiah) memakai `--mono` tabular. `PolesUI.tsx` mengubah tabel jadi kartu di <768px lewat `data-label`/class `tkartu`; tabel yang tidak boleh diubah diberi `data-noresp`. Publik ikut segar lewat `body:not(.di-app)`. Tetap tanpa warna baru di luar token.

## Tema Malam Kamil (arahan pemilik, 23 Nov 2026)
Aplikasi petugas (`/app`) memakai tema gelap bergradien teal dari warna logo, kartu kaca, menu bawah melayang dengan tombol tengah (Pindai) menonjol, tombol utama aqua; oranye hanya untuk peringatan. Ini menggantikan aturan lama "tema warna tidak boleh diubah". Gaya ada di akhir `apps/web/src/app/globals.css` (bagian TEMA MALAM KAMIL, berlaku lewat `body.di-app`, kelas yang dipasang `KelasApp.tsx`; JANGAN pakai `body:has(...)` untuk gaya aplikasi karena membuat layar tersendat). Website publik belum memakai tema ini. Jangan menambah warna baru di luar token tema.

## Kaca 3D Kamil (arahan pemilik, 28 Des 2026)
Tampilan `/app` terbaru ada di bagian KACA 3D KAMIL di akhir `apps/web/src/app/globals.css` (terang, gradien warna logo, kartu kaca timbul, menu samping hijau tua). Ini yang berlaku bila berbeda dengan catatan tema lama di atas. Perubahan tampilan dilakukan bertahap; periksa keterbacaan semua peran dengan `e2e/audit-tampilan.cjs`.

## Dokumen proyek (baca sebelum mengubah)
- `docs/PETA-ARSITEKTUR.md`: struktur folder, alur data, tabel penting, variabel lingkungan.
- `docs/MATRIKS-PERAN.md`: peran × halaman, dibuat dari kode (`python3 tools/matriks-peran.py`; jalankan ulang setelah mengubah `requireRole`).
- `docs/RUNBOOK.md`: cara menguji, memasang migrasi, deploy, dan memulihkan. Aturan emas: migrasi produksi dipasang SEBELUM push kode yang bergantung padanya; migrasi baru didaftarkan di `db/test/run.sh` dan `e2e/setup.sh`.
- `docs/KEPUTUSAN-DAN-UTANG.md`: keputusan bisnis yang berlaku dan utang teknis. Perbarui bila ada keputusan baru.
- Aturan penting: Kasir menentukan harga resi sendiri dan hanya membatalkan resi (tidak menghapus); hapus permanen hanya Super Admin; daftar harga publik hanya estimasi di kalkulator.
