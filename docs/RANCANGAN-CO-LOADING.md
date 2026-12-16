# Rancangan alur co-loading (mitra ekspedisi menumpang muat)

Status: RANCANGAN. Belum dibangun di kode. Dibuat 16 Des 2026 sebagai jawaban atas kebutuhan "numpang muat" mitra ekspedisi.

## Masalah yang diselesaikan
Mitra ekspedisi menitipkan muatan di kontainer atau armada Kamil. Tiga risiko: (1) berat dan volume di sistem mitra berbeda dengan sistem Kamil sehingga tagihan selisih, (2) barang mitra tertukar dengan barang pelanggan Kamil saat bongkar, (3) data pelanggan akhir mitra bocor ke Kamil, atau sebaliknya.

## Prinsip
1. **Sumber kebenaran ukuran adalah timbangan dan meteran Kamil.** Angka mitra hanya deklarasi awal.
2. **Selisih tidak disembunyikan.** Selisih di atas toleransi ditandai dan harus dikonfirmasi kedua pihak sebelum manifest disegel.
3. **Co-loading buta data.** Kamil tidak perlu nama dan alamat pelanggan akhir mitra. Cukup nomor referensi mitra, tujuan hub, jumlah koli, dan ukuran.
4. **Dua kode di tiap koli.** Kode koli Kamil (QR marking ringkas) dan nomor referensi mitra. Keduanya dipindai saat serah terima dan saat bongkar.

## Alur
| Tahap | Pelaku | Yang terjadi | Yang tercatat |
|---|---|---|---|
| 1. Daftar mitra | Pemilik / Finance Pusat | Mitra didaftarkan sebagai pelanggan korporat jenis "Mitra co-loading", dengan PKS dan tempo | profil, kontak, tarif per CBM atau per kg |
| 2. Booking ruang | Mitra (portal sederhana) atau CS | Mitra memesan ruang (CBM atau kg) pada jadwal kapal atau manifest tujuan tertentu | alokasi, tujuan, tanggal batas serah |
| 3. Deklarasi | Mitra | Mengirim daftar koli: nomor referensi, jumlah koli, berat dan CBM menurut mitra | deklarasi mitra (tidak bisa diubah setelah dikirim) |
| 4. Serah terima fisik | Kasir dan Kepala gudang Kamil | Tiap koli dipindai, ditimbang, diukur, ditempel marking ringkas. Foto kontainer dan segel | berat dan CBM terukur Kamil, foto, petugas, jam |
| 5. Rekonsiliasi | Sistem | Membandingkan deklarasi mitra dan terukur Kamil per koli dan total | selisih kg, selisih CBM, status Cocok atau Perlu konfirmasi |
| 6. Konfirmasi | Mitra dan Kepala gudang | Bila selisih melewati toleransi: kedua pihak melihat angka yang sama dan menyetujui atau mengajukan ukur ulang | persetujuan berstempel waktu, ukur ulang bila diminta |
| 7. Segel | Kasir | Manifest disegel hanya bila semua selisih sudah dikonfirmasi. Nomor segel dicatat dan dibagikan ke mitra | nomor segel, resi induk dicetak dan ditempel pada koli terakhir |
| 8. Bongkar | Gudang tujuan | Pindai tiap koli. Sistem mencocokkan dengan daftar. Koli kurang atau lebih langsung jadi temuan | berita acara bongkar, temuan |
| 9. Tagihan | Finance Pusat | Invoice ke mitra memakai berat tagih dari ukuran Kamil yang sudah dikonfirmasi | invoice, riwayat revisi |

## Aturan toleransi (usulan, perlu angka dari Pemilik)
- Toleransi berat: ... % atau ... kg per koli.
- Toleransi volume: ... % per koli.
- Di dalam toleransi: sistem memakai angka Kamil, selisih hanya dicatat.
- Di luar toleransi: wajib konfirmasi tahap 6 sebelum segel.

Angka toleransi belum diisi karena menyangkut kesepakatan bisnis. Isi dulu sebelum dibangun.

## Keamanan dan privasi
- Mitra hanya melihat muatan miliknya sendiri. Tidak ada daftar resi pelanggan Kamil.
- Kamil tidak menyimpan nama dan alamat pelanggan akhir mitra untuk koli titipan. Dipakai nomor referensi mitra.
- Petugas Kamil yang bukan Kasir atau Kepala gudang tidak melihat nomor HP di resi (mengikuti aturan topeng data yang sudah dibuat).
- Semua perubahan angka tercatat (siapa, kapan, nilai lama dan baru). Angka deklarasi mitra tidak bisa diubah setelah dikirim; koreksi dibuat sebagai catatan baru.
- Ekspor dan portal memakai login tersendiri; tidak memakai akun @uji.id atau akun staf.

## Pencegahan barang tertukar
1. Marking ringkas Kamil memuat nomor manifest, tujuan, dan koli ke-n dari N, tanpa data pribadi.
2. Satu resi induk per kiriman mitra, ditempel pada koli terakhir, berisi total koli, berat, CBM, nomor segel.
3. Pindai wajib pada serah terima dan pada bongkar. Koli yang tidak terdaftar ditolak sistem.
4. Foto kontainer terbuka, terisi, dan tersegel.

## Yang sudah ada di aplikasi
- Pelanggan korporat dengan PKS dan tempo.
- Timbang dan ukur per koli lewat pindai oleh Kepala gudang.
- Manifest, segel, berita acara bongkar, temuan.
- Marking ringkas dan resi induk (16 Des 2026).
- Pelanggan korporat ditagih per kg atau per m3 sesuai kontrak.

## Yang perlu dibangun (urutan usulan)
1. Jenis pelanggan "Mitra co-loading" dan nomor referensi mitra pada koli.
2. Unggah daftar deklarasi mitra (CSV) dan kolom selisih di halaman manifest.
3. Aturan toleransi dan status konfirmasi, serta penahan segel bila selisih belum dikonfirmasi.
4. Portal mitra baca-saja: status muatan, selisih, tagihan.
5. Laporan selisih per mitra untuk Finance Pusat.

## Keputusan yang dibutuhkan dari Pemilik
1. Angka toleransi berat dan volume.
2. Apakah tagihan selalu memakai angka Kamil, atau boleh memakai angka mitra bila lebih besar.
3. Siapa yang menanggung biaya ukur ulang bila deklarasi mitra terbukti salah.
4. Apakah mitra boleh melihat foto bongkar di tujuan.
