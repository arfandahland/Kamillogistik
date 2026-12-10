# SEO dan Google: yang sudah ada dan yang perlu dikerjakan pemilik

Terakhir diperbarui 10 Des 2026. Pelengkap `docs/STRATEGI-SEO.html`.

## Sudah ada di kode

- **102 artikel panduan** (82 sebelumnya di `apps/web/src/lib/panduan.tsx` dan `panduan-lanjutan-a.ts` / `-b.ts`, ditambah 20 artikel Des 2026 di `-c.ts` dan `-d.ts`: pembanding kurir paket, cara memilih ekspedisi, istilah, hitungan berat volume, biaya tambahan, rute balik Makassar/Surabaya, COD, kiriman proyek). Tanpa angka tarif; perkiraan biaya selalu lewat kalkulator.
- **Data terstruktur**: Organization, LocalBusiness (3 kantor), WebSite + SearchAction, Service per layanan dan rute, Article + FAQPage + BreadcrumbList per artikel, CollectionPage + ItemList untuk indeks panduan.
- **Gambar pratinjau sendiri tiap artikel** (`panduan/[slug]/opengraph-image.tsx`) untuk WhatsApp, Facebook, Discover.
- **Tautan antar artikel**: blok "Baca juga" memilih 6 artikel paling dekat topiknya (`lib/panduanTerkait.ts`, urutan tetap). Footer semua halaman memuat 6 panduan populer.
- Sitemap bertingkat 4 segmen, `robots.txt`, `llms.txt`, canonical, kata kunci per halaman, `max-snippet` terbuka.

## Yang tidak bisa dikerjakan dari kode (urut prioritas)

1. **Google Search Console**: pasang kode verifikasi di Vercel sebagai `GOOGLE_SITE_VERIFICATION`, lalu kirim `https://kamillogistik.com/sitemap.xml`. Tanpa ini Google tidak memberi laporan indeks.
2. **Profil Bisnis Google (Google Business Profile)**: ini sumber utama tampil di Maps dan bintang ulasan. Buat profil untuk tiap kantor (Jakarta, Makassar, Surabaya) dengan alamat, jam, dan nomor yang sama persis dengan halaman Kontak, kategori "Jasa ekspedisi" atau "Jasa kargo". Unggah foto gudang dan armada asli.
3. **Tautan ulasan**: dari profil, salin "tautan minta ulasan", isi di Vercel sebagai `GOOGLE_REVIEW_URL`. Setelah itu tautan muncul di footer dan di formulir penilaian setelah barang diterima.
4. **Tanggapi setiap ulasan** dalam 1 hari, termasuk yang buruk. Itu juga sinyal peringkat.
5. **Tautan masuk (backlink)** dari sumber nyata: direktori logistik, asosiasi, media lokal, mitra dan pelanggan korporat yang mau menautkan.

## Soal rating Google

Rating tidak bisa dan tidak boleh dinaikkan dengan ulasan palsu, ulasan beli, atau pemberian imbalan khusus untuk bintang lima. Google menghapus ulasan seperti itu dan bisa menurunkan profil. Cara sah yang sudah disiapkan: minta ulasan hanya kepada pelanggan yang barangnya benar-benar sudah tiba (formulir penilaian muncul saat resi selesai), lalu arahkan yang puas ke Google. Skema `AggregateRating` sengaja TIDAK dipasang di situs karena Google hanya mengizinkannya bila ulasan nyata dan terlihat di halaman yang sama.

## Realistis soal pesaing besar

JNE, J&T, dan Lion Parcel memiliki puluhan tahun merek dan jutaan tautan masuk; tidak ada pengaturan teknis yang membuat situs baru menyalip mereka untuk kata kunci umum seperti "ekspedisi". Peluang nyata ada di kata kunci spesifik (barang besar, kendaraan, alat berat, rute Jakarta/Surabaya/Makassar ke Sulawesi, Maluku, Papua) dan pencarian lokal, yang digarap lewat artikel di atas, halaman rute, dan profil Google. Perkiraan waktu bagi artikel baru untuk mulai tampil di hasil pencarian: 4 sampai 12 minggu setelah diindeks.

## Rutin bulanan

- Tambah 4 sampai 8 artikel dari pertanyaan nyata pelanggan (CS bisa mencatat).
- Cek Search Console: halaman "ditemukan, belum diindeks", kueri yang muncul tetapi jarang diklik (perbaiki judul dan deskripsi).
- Perbarui tanggal artikel yang isinya diperbarui (`updated` / `u`).
