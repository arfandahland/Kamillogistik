# SEO kamillogistik.com

## Alamat yang siap diberikan ke vendor tautan (setelah tayang)
| Alamat | Porsi | Contoh teks tautan |
|---|---|---|
| https://kamillogistik.com/ | 60% | Kamil Logistik, Kamil Logistik Express, kamillogistik.com |
| https://kamillogistik.com/ekspedisi-jakarta-makassar | 15% | ekspedisi Jakarta Makassar, cek tarif di sini |
| https://kamillogistik.com/ekspedisi-surabaya-ternate | 15% | kargo Surabaya Ternate, kunjungi halaman rute |
| https://kamillogistik.com/kargo-bandung-makassar | 10% | ekspedisi Bandung Makassar, informasi selengkapnya |

Peta situs untuk Google Search Console: https://kamillogistik.com/sitemap.xml

## Data usaha (salin persis, jangan diubah susunannya)
Nama: Kamil Logistik. Telepon utama: 0853-4223-8748. Situs: https://kamillogistik.com
- Jakarta: Gudang Sarinah, Jl. Pancoran Timur II No. 4, Cikoko, Pancoran, Jakarta Selatan 12770
- Makassar: Jl. Ir. Sutami No. A2/6, RT 001/RW 06, Parang Loe, Tamalanrea, Kota Makassar 90244
- Surabaya: Jl. Kalimas Baru 1 Blok C-5 No. 29, Perak Utara, Pabean Cantian, Surabaya 60165

Sumber: `apps/web/src/lib/perusahaan.ts`. Tidak ada kantor Bandung di data ini.

## Aturan di kode
- Teks tiga rute prioritas: `apps/web/src/lib/ruteUnggulan.ts`. Tarif tidak ditulis di sana; tarif muncul sendiri setelah diisi di aplikasi.
- Judul, deskripsi, kanonik, dan kartu bagikan halaman publik: `metaSeo` di `apps/web/src/lib/meta.ts`. Halaman baru wajib memakainya.

## Yang masih perlu dilengkapi Pemilik
1. Tarif dan lama kirim Surabaya–Ternate dan Bandung–Makassar.
2. Pastikan penjemputan di Bandung dan penerimaan di Surabaya sesuai teks halaman.
3. Pastikan alamat Jakarta: "Gudang Sarinah" atau "Gudang Sarinah 2" (di kode ada keduanya).
4. Google Business Profile untuk tiap kantor, dengan data yang sama persis.
5. Foto armada dan gudang asli.

## Kecepatan halaman publik
- Halaman publik tidak memakai animasi pembuka, dan di HP tidak ada gerak hiasan tanpa henti (`.page.publik` dan blok terakhir `globals.css`).
- Halaman rute yang tarifnya belum ada di data rute memasang kalkulator publik yang sudah terisi (`lib/ruteKalkulator.ts`); angka tarif per kg dari daftar harga juga ditulis di halaman (pilihan pemilik).
- Berikutnya bila perlu dipercepat lagi: pisahkan gaya aplikasi petugas dari `globals.css` (berkas gaya masih menahan tampilan pertama di HP).
