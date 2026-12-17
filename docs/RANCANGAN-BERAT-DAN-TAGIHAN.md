# Rancangan: berat aktual yang baru diketahui di tujuan, dan tagihan

Status: rancangan (16 Des 2026). Belum dibuat kodenya. Menunggu jawaban pemilik atas pertanyaan di bagian akhir.

## Masalah
Pelanggan menyerahkan barang ke PIC Depo (Kontainer atau Curah) di kota asal. Yang diketahui di sana hanya jumlah koli, volume (m³), dan perkiraan berat. Kamil menagih berdasarkan **berat aktual hasil timbang**, yang baru ada setelah barang tiba di Makassar (timbang Kepala Gudang). Jadi tagihan tidak bisa final di kota asal.

## Yang sudah ada
- PIC Depo mencatat "Barang langsung ke depo": pengirim, penerima, tujuan, barang, jumlah koli, perkiraan berat, volume, berat kontainer. Otomatis masuk antrean Kasir (`depo_intake_*`, halaman Dari Depo).
- Kasir membuat resi dan menentukan harga sendiri; Kasir boleh melengkapi berat dan volume.
- Saat Kepala Gudang selesai menimbang semua barang, `berat_tagih_kg` dibulatkan ke minimum (50 kg dekat, 100 kg pelosok).
- Invoice diterbitkan Finance Pusat.

## Usulan: dua tahap tagihan, "perkiraan" lalu "final"
1. **Di kota asal (PIC Depo → Kasir).** Resi dibuat dengan status harga **PERKIRAAN**. Kasir memakai berat/volume dari PIC dan menghitung perkiraan. Pelanggan diberi tahu jelas: harga final mengikuti timbang di tujuan. Opsi uang muka sebesar perkiraan (bukan pelunasan).
2. **Di Makassar (Kepala Gudang timbang).** Berat aktual masuk. Sistem menghitung selisih terhadap perkiraan.
   - Selisih di dalam toleransi: harga otomatis jadi **FINAL**, invoice terbit.
   - Selisih di luar toleransi: resi masuk antrean **"Perlu persetujuan harga"** ke Kasir asal. Kasir menyetujui atau mengubah harga, Finance menerbitkan invoice.
3. **Invoice** memuat dua angka bersebelahan: perkiraan di asal dan aktual di tujuan, plus selisih, supaya pelanggan tidak kaget.
4. **Payment gate di tujuan** memakai angka final: barang dirilis setelah invoice final dilunasi.

### Pengaman supaya akurat
- Timbang tujuan wajib per koli (sudah ada lewat pindai), dengan foto timbangan untuk selisih besar.
- Berat tagih memakai yang lebih besar antara berat aktual dan berat volume bila pemilik memutuskan demikian (lihat pertanyaan).
- Semua perubahan harga tercatat di riwayat resi (siapa, kapan, dari berapa ke berapa).
- Alarm bila selisih rata-rata satu PIC Depo konsisten tinggi (indikasi salah input atau curang).
- Untuk kontainer penuh (FCL) dan curah borongan: tagihan memakai tarif per kontainer atau per tonase kapal, bukan per kg, sehingga masalah berat hampir hilang.

## Pertanyaan untuk pemilik
Lihat jawaban di percakapan; ringkasannya akan dicatat di sini setelah diputuskan.
