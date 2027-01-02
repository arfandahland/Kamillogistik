# Keputusan bisnis dan utang teknis

Daftar ini supaya keputusan tidak diperdebatkan ulang tanpa alasan dan masalah yang belum selesai tidak hilang. Tambahkan baris baru di bagian atas tiap tabel.

## Keputusan yang berlaku

| Topik | Keputusan | Sejak |
|---|---|---|
| Absensi per cabang, selfie kamera, absen lapangan | (1) QR absen dibuat dari pusat (Finance, HRD, Super Admin) dan **khusus per cabang/kantor**; QR tunggal lama dicabut. (2) **Semua karyawan wajib absen** (Super Admin, Pemilik, dan sejak Des 2026 Konten tidak). Tombol absen satu ketukan di menu Akun dihapus. (3) **Selfie wajib** tiap absen masuk dan pulang, diambil langsung dari kamera depan (`getUserMedia`), tanpa unggah galeri; foto gelap/tertutup ditolak. (4) **Absen lapangan** (`/absen/lapangan`) untuk petugas yang langsung ke depo atau lokasi lain: butuh izin HRD, selfie dan GPS wajib; lokasi dicocokkan ke cabang/gudang/depo terdaftar, bila tidak cocok ditandai untuk ditinjau HRD. (5) Absen ditandai (QR cabang lain, di luar radius, tanpa lokasi, lapangan di luar lokasi dikenal, foto acuan pertama) masuk antrean **Tinjau absen** HRD. (6) **Foto acuan wajah** per karyawan: selfie pertama jadi calon acuan, disetujui HRD, lalu HRD membandingkan selfie berikutnya berdampingan. Pencocokan wajah otomatis belum ada (kolom skor sudah disiapkan). Ditolak HRD tetap tercatat; jam diperbaiki lewat Koreksi absen. (Migrasi 108) | Des 2026 |
| Rincian barang di resi | Tidak wajib; yang dipegang sistem adalah jumlah koli. Satu baris tanpa jumlah mengambil sisa koli, kekurangan dicatat "Belum dirinci", hanya total yang melebihi koli (atau baris yang tidak bisa dihitung) yang ditolak. Dirapikan di `packages/core` (`rapikanRincian`); database tetap menuntut total sama dengan koli. Batas 1.000 koli per resi. | Des 2026 |
| Koreksi koli setelah berangkat | Kasir asal mengajukan (alasan + foto), Kepala Gudang tujuan menyetujui setelah menghitung fisik (Super Admin cadangan). Sudah dibayar: Finance juga menyetujui. Tagihan tidak diubah otomatis, berat total dipertahankan, tagihan per unit dan resi pecahan ditolak. Migrasi 257. |
| Nama kolom formulir | Jangan memakai `name="id"` pada formulir yang tombol kirimnya membawa `name`/`value`: React tidak ikut mengirim pilihan tombolnya (pernah membuat "Barang ditemukan" terbaca "Tidak ditemukan"). |
| Invoice hanya diterbitkan Finance Pusat | (peran FINANCE, tanpa cabang). Kasir hanya menerbitkan resi, mencatat pembayaran di loket (`kasir_catat_bayar`), dan mengirim data; Kasir tidak punya halaman Tagihan. Dasar invoice: data transaksi Kasir cabang + Surat Jalan Kembali (PKS). (Migrasi 103) | Des 2026 |
| Cabang operasional aktif: Jakarta (pusat), Makassar, Surabaya. | HUB BPN dan MRW dinonaktifkan bila belum dipakai. Titik MITRA tujuan (~90) sengaja tetap aktif sebagai tujuan kiriman. | Des 2026 |
| Admin Keuangan Cabang | Peran FINANCE_CABANG, terikat cabang. Tugasnya diatur di baris "Keuangan Cabang" di bawah (pengeluaran dan aset saja). Status Sudah Bayar di cabang tujuan ditandai Kasir (`/app/bayar-tujuan`). | Des 2026 |
| Gerbang bayar di cabang tujuan | Barang retail yang belum lunas **terkunci** di gudang tujuan: tidak bisa diantar, diserahkan ke Driver, diambil sendiri, dikirim vendor, atau ditutup, sampai pembayaran tercatat (loket, invoice lunas, atau tanda Sudah Bayar). Mitra PKS (tempo) tidak terkunci. Pintu darurat hanya Pemilik/Super Admin dengan alasan tercatat (`owner_lepas_barang`). Menggantikan migrasi 135 (hanya tanda). Migrasi 228. | Des 2026 |
| PKS Net 30 | hitung mundur 30 hari mulai saat Surat Jalan Kembali terkonfirmasi (diterima Kasir/MV/diserahkan ke Finance) atau saat barang diterima bila tanpa SJ. Tabel `pks_billing`; antrean "Siap terbit invoice" di Finance Pusat (`pks_antrean`); tombol Tagih via WhatsApp memakai rekening pusat (`finance_rekening`). Tempo bawaan 30 hari menggantikan `top_days` perusahaan. (Migrasi 104) | Des 2026 |
| Tutup Kas | per shift/hari di setiap cabang (`cash_closings`), terkunci sebelum dicocokkan Finance Pusat (status TERKUNCI → DICOCOKKAN / SELISIH). **Serah ke Kasir** berlaku untuk paket dan dokumen termasuk Surat Jalan Kembali (`doc_handovers`). (Migrasi 105) | Des 2026 |
| Kendaraan dan alat berat melewati timbang | langsung SORTED_INVOICED ke stok Manajer Gudang (audit `lewati_timbang`). (Migrasi 106) | Des 2026 |
| Resi terusan (nomor baru, tertaut induk) | dari cabang transit (mis. Makassar) Kasir atau Kepala gudang bisa "Buat resi terusan": resi baru ke kota akhir (mis. Mamuju) dengan `parent_id` ke resi induk, biaya penerusan (`forward_fee`) masuk rincian biaya lain; resi induk ditutup dengan catatan nomor terusan. Alur lama "teruskan tetap satu resi" tetap ada. Uji `db/test/resi_terusan.sql`. (Migrasi 107) | Des 2026 |
| Biaya lain-lain | diisi Kasir saat membuat resi (hingga 3 baris keterangan + jumlah, disimpan di `details.extra.biayaLain`); otomatis terisi sebagai baris biaya di invoice Finance Pusat, jadi ikut total tagihan dan laporan keuangan. Tanpa migrasi. | Des 2026 |
| Serah terima satu aksi | halaman Serah memakai satu tombol utama "Terima barang" atau "Terima semua"; dokumen (Serah ke Kasir) tetap dicatat di bagian bawah. | Des 2026 |
| Harga resi | Kasir bebas menentukan harga tiap resi karena kondisi lapangan tiap cabang berbeda. Master tarif hanya usulan awal. | Des 2026 (ditegaskan) |
| Daftar harga publik | Hanya estimasi di kalkulator ongkir pelanggan, bukan janji harga. Disimpan di database, diatur Super Admin. Daftar harga per kota tidak lagi ditampilkan di halaman Hitung ongkir (agar fokus pada kalkulator). | Des 2026 |
| Tarif di halaman rute prioritas | Halaman Surabaya–Ternate dan Bandung–Makassar menampilkan angka tarif per kg dari daftar harga publik, berlabel perkiraan (pengecualian dari baris di atas, atas pilihan pemilik). | Des 2026 |
| Dua sumber harga | Master Kasir (`routes_services`) dan harga publik (`price_list`) sengaja terpisah dan boleh berbeda. Disamakan sekali pada 1 Des 2026; setelah itu tidak otomatis. | Des 2026 |
| Hapus vs batal resi | Kasir tidak bisa menghapus resi, hanya membatalkan (invoice di-void, resi berhenti diproses, riwayat tetap). Hapus permanen hanya Super Admin untuk data contoh. Dijaga di database (migrasi 095). | Des 2026 |
| Menu Pemilik dan Super Admin | Satu halaman induk per topik dengan tab di dalamnya: Operasi, Uang, Orang, Mitra, Harga, Sistem. | Des 2026 |
| Pemilik vs Super Admin | Pemilik (OWNER) hanya memantau. Pengelolaan (akun, mitra, korporat, pengaturan, konten, hapus resi) hanya Super Admin. | sebelum Des 2026 |
| Pembuatan resi | Hanya Kasir (satu pintu per gudang atau gerai). Berat tagih minimal 50 kg. | sebelum Des 2026 |
| WhatsApp | Dikirim manual oleh orangnya; aplikasi hanya menyiapkan pesan. | sebelum Des 2026 |
| Tampilan | Tema Malam Kamil untuk aplikasi petugas; tanpa warna baru di luar token tema; oranye hanya untuk peringatan. Situs publik belum memakai tema ini. | 23 Nov 2026 |
| Peran Dispatcher | Koordinator armada dan kurir: menugaskan jemput, memantau status armada (IDLE/ON_DUTY), memastikan tidak ada jemput terlewat. Tanpa akses transaksi, resi, dan tagihan. Kasir juga boleh menugaskan kurir. Penugasan tercatat di `pickup_events` dan audit (migrasi 101). | Des 2026 |
| PIC Depo (tahap 3) | Menu dipisah per jenis (Kontainer / Muatan). Alih ke curah wajib alasan; resi "dalam pemindahan" tampil sampai PIC Curah menerima manifest baru. Lembar Verifikasi Muatan bisa dicetak. Belum: master daftar kontainer. Migrasi 230. | Des 2026 |
| Tarif kendaraan | Per tipe dan rute dengan tanggal berlaku, diubah Finance Pusat atau Super Admin. Di Buat Resi menjadi harga awal yang **boleh diubah Kasir** (keputusan pemilik). Harga terkunci pada resi. Migrasi 231. | Des 2026 |
| Foto untuk pelanggan | Bawaan tertutup. Petugas menandai satu per satu, paling banyak 4 per resi; foto bersama tidak boleh. Belum ada kewajiban foto kendaraan. Migrasi 232. | Des 2026 |
| Aplikasi Android Driver | Semua Driver memakai Android. Aplikasi membungkus web (folder `android/`); posisi dikirim tiap 60 detik selama ada tugas, juga saat layar mati. Kunci tanda tangan tidak disimpan di repo. Migrasi 233. | Des 2026 |
| Peta pantauan | Peta jalan OpenStreetMap (Leaflet) berisi kota, muatan, dan posisi driver. Peramban memuat ubin langsung dari OpenStreetMap (kebijakan pemakaian wajar); bila pemakaian besar, pindah ke penyedia ubin berbayar. | Des 2026 |
| Kata sandi | Sandi buatan admin (akun baru atau reset) wajib diganti pemiliknya saat masuk. Selama belum diganti, akun itu masih bisa dipakai siapa pun yang tahu sandinya. Migrasi 235. Kewajiban ini dijaga di tampilan aplikasi, belum di fungsi database. | Des 2026 |
| Foto profil | Petugas mengunggah fotonya sendiri di Akun saya (JPEG kecil, disimpan di database, migrasi 236). Terlihat oleh sesama petugas. | Des 2026 |
| Keuangan Cabang | Hanya mencatat pengeluaran dan aset cabang; tidak memegang kas, tidak tutup kas, tidak memvalidasi pembayaran. Disetor tidak ada. | Des 2026 |
| Pencarian Kepala Ops | Kepala Operasional boleh mencari resi dan manifest cabangnya sendiri (asal atau tujuan); tidak lewat nomor tagihan. Migrasi 264. | Jan 2027 |
| Persetujuan pengeluaran | Hanya pengeluaran Keuangan Cabang yang menunggu persetujuan Finance Pusat (atau Super Admin); gerai Kasir langsung berlaku. Cabang hanya bisa membatalkan selagi menunggu. | Des 2026 |
| Surat Jalan Driver | Kepala Ops menggabungkan beberapa manifest (cabang asal sama) ke satu kendaraan, nomor `SJD-`. PIC memindai QR lalu menerima tiap manifest. Selama belum diterima, Driver tidak bisa diganti per manifest; batalkan surat jalannya. Plat dan jenis kendaraan masih diketik (data armada belum ada). | Des 2026 |
| Selisih kas | Penutupan dengan selisih otomatis tertahan. Selesai lewat penjelasan penyesuaian, atau Berita Acara (`BAK-`) yang disetujui Super Admin atau Pemilik dan bukan oleh pembuatnya. Hari berikutnya tetap bisa tutup kas. | Des 2026 |
| Data armada | Kepala Ops (cabangnya) dan Super Admin mengisi; Pemilik melihat. Kendaraan servis, rusak, atau nonaktif tidak bisa dipakai surat jalan. Surat dan servis diingatkan 30 hari sebelum jatuh tempo, tidak memblokir. Kapasitas baru dicatat, belum dibandingkan dengan muatan. | Des 2026 |
| Tempo pelanggan | Finance mengatur lama tempo dan titik mulai per pelanggan (tanggal resi, surat jalan kembali, atau invoice diterima). Kosong berarti perilaku lama. Berlaku untuk invoice yang terbit setelahnya. | Des 2026 |
| Pajak | Rekap penjualan diunduh Excel/CSV/PDF. PPh 23 = 2% DPP untuk pelanggan yang ditandai memotong, bisa diubah per resi (tarif perlu dikonfirmasi akuntan). Nomor faktur diisi manual. | Des 2026 |
| Rapor cabang (Pemilik) | Omset di luar PPN menurut cabang asal. Nilai = 100 dikurangi kendala ×5 (maks 30), klaim ×10 (20), selisih kas ×10 (30), invoice lewat tempo ×2 (20), barang diam >3 hari ×2 (20). Rumus sudah disetujui pemilik. Ringkasan WhatsApp dikirim manual lewat tombol (otomatis butuh WhatsApp Business API). | Des 2026 |
| Konten | Mengubah teks, foto, media sosial, tautan profil web, dan membuat QR; langsung tayang tanpa persetujuan. Nama, alamat halaman, logo, tema, kontak, cabang, dan publish tetap Super Admin. Tidak wajib absen. Migrasi 245. | Des 2026 |
| Artikel berita | Ditulis Konten atau Super Admin, tayang di `/berita` tanpa persetujuan; isi teks biasa (tanpa HTML); alamat halaman tetap walau judul diubah. Migrasi 246. | Des 2026 |
| SEO berita | Draf otomatis dari data tarif (bukan AI), nilai SEO, judul Google, tanya jawab, RSS, IndexNow. Peringkat 1 Google tidak bisa dijamin; artikel wajib dibaca ulang sebelum tayang. Migrasi 247. | Des 2026 |
| Menu bawah HP | Paling banyak 5 tombol. Bila peran punya lebih, tampil 4 tombol kerja + "Lainnya" (panel dari bawah berisi semua menu). Menggantikan arahan lama 6 sampai 8 tombol; disetujui pemilik lewat rancangan tahap 4. | Des 2026 |
| Gaya Kaca 3D | Aplikasi petugas memakai latar gradien warna logo, kartu kaca timbul, tombol 3D, menu samping hijau tua, hover di perangkat bertetikus. Blur hanya di komputer. Dipasang di akhir `globals.css`. | Des 2026 |
| Kepala Cabang | Hanya memantau (tanpa persetujuan): kesiapan tim, barang masuk-keluar, laporan. | Des 2026 |
| Kepala Operasional | Menugaskan Driver secara manual, mengelola armada; manifest dan kapal urusan Kasir. | Des 2026 |
| Tugas Driver | Jemput **ditugaskan Kepala Operasional** (Manajer Operasional) di Tugas Operasional; Driver tidak mengambil sendiri dan hanya melihat tugasnya (dijaga database, migrasi 229). Antar tetap lewat serah terima oleh petugas gudang. Menggantikan tugas otomatis migrasi 112. | Des 2026 |
| Surat jalan terima | Kasir tidak lagi menerima dokumen/surat jalan (form di Serah dan kartu beranda dihapus); penerimaan surat jalan kembali hanya di MV cabang terkait. RPC `kasir_terima_dokumen` tetap ada di DB (tidak dipakai UI). Kartu "Hasil kerja saya hari ini" (Gudang, Depo) dan "Riwayat perjalanan" (Sopir) dihapus agar beranda ringkas. | Des 2026 |
| Penjaga keamanan fungsi | Semua fungsi SECURITY DEFINER wajib mengunci search_path dan tidak boleh dipanggil anonim kecuali awalan absen_, public_, login_guard_, vendor_link_ dan jadwal_kapal_publik (tes `db/test/keamanan_fungsi.sql`; migrasi 113 mencabut hak publik `manifest_depart`). Daftar punya peringatan batas data (BatasData) dan filter tanggal memakai jam perangkat. Pertanyaan yang belum diputuskan: `docs/PERTANYAAN-TERBUKA.md`. | Des 2026 |
| Admin Depo | Hanya validasi fisik: A (barang akan tiba, bongkar), B (muat kontainer dari barang yang dinyatakan siap oleh gudang), C (masuk langsung, dicatat lalu diteruskan ke Kasir yang membuat resi). Tidak lagi membuat resi atau menyusun manifest (migrasi 102). | Des 2026 |
| Rekonsiliasi manifest | Barang kurang wajib catatan detail; barang fisik belum terdata masuk ke manifest aktif tanpa resi baru. Penutupan selisih oleh Kasir, Kepala gudang, atau Super Admin. | Des 2026 |
| Klaim ganti rugi | Finance mengelola penuh (setujui dengan nilai, tandai dibayar); CS hanya mengusulkan; Pemilik hanya melihat. Setiap perubahan masuk `claim_events` (migrasi 100). | Des 2026 |
| Kepala Cabang | Peran `KEPALA_CABANG` (Makassar, Surabaya) hanya MELIHAT performa dan proses cabangnya sendiri lewat `my_branch()` dan `kacab_dashboard`. Tanpa hak ubah, harga/margin, atau akun. Kepala Cabang Jakarta = Pemilik. Migrasi 110. | Des 2026 |
| COD | **Ditutup** untuk semua tujuan: resi baru tidak bisa COD (dijaga database), menu Setoran COD dan tombol catat COD Driver dihapus, riwayat lama tetap tersimpan. Penerima yang membayar di tujuan mentransfer ke rekening perusahaan; Driver tidak memegang uang. Migrasi 228. | Des 2026 |
| Tempo PKS bebas | Hitung mundur jatuh tempo PKS 0 sampai 365 hari (bukan hanya 30). Awal = tempo mitra bila diisi, selain itu 30; Finance bisa ubah per resi lewat `pks_set_tempo`. Migrasi 109. | Des 2026 |
| Tanggal resi manual | Kasir cabang asal boleh menyetel tanggal resi ke masa lalu (maks 365 hari, tidak untuk resi batal), tercatat di audit. Migrasi 109. | Des 2026 |
| Absensi per cabang | QR absen satu per cabang (Finance/HRD membuat); selfie wajib dari kamera; absen lapangan (GPS wajib) untuk jabatan lapangan; HRD meninjau absen janggal dan foto acuan wajah. QR tunggal lama dicabut, harus dicetak ulang. Migrasi 108. | Des 2026 |
| Jadwal kapal | Kasir cabang asal menyusun jadwal kapal (kapal, voyage, ETD, ETA) di Manifest > Jadwal kapal dan mengikat manifest jalur laut ke jadwal yang rutenya sama. Data kapal di manifest mengikuti jadwal; kapal, voyage, berangkat, dan tiba tampil ke pelanggan di cek resi dan di /jadwal. | Des 2026 |
| Packing kayu dan asuransi wajib dicatat | Saat membuat resi Kasir wajib memilih packing kayu (pakai / pelanggan menolak / tidak perlu), asuransi (pakai / menolak), dan mencentang bahwa pelanggan sudah diberi tahu ketentuan. Pilihan tersimpan di resi dengan nomor versi ketentuan dan tercetak di POD. | Des 2026 |
| POD cetak | Kasir mencetak POD (surat serah terima) dari detail resi; driver membawanya, penerima menandatangani. Memuat pilihan layanan, klausul ketentuan berversi, dan kolom kondisi barang. Saat driver mencatat bukti terima di aplikasi, kondisi barang (baik / ada catatan) wajib diisi. | Des 2026 |
| Menu Finance | Lima tombol: Ringkasan, Pemasukan, Pengeluaran, Klaim, Laporan. | Des 2026 |
| Menu Kapal | Halaman `/app/kapal` (hanya baca): tiap jadwal kapal beserta manifest yang terikat, plus daftar manifest laut yang belum terikat kapal. Ada di menu bawah Kasir, Kepala Ops, PIC, Kepala Gudang, Kepala Cabang; di Pusat untuk MV, Finance, Finance Cabang, Owner, Super Admin. Jadwal tetap dibuat Kasir di `/app/manifest/jadwal`. Cabang hanya melihat kapal yang menyentuh cabangnya (Kasir: asal saja). Migrasi 197. | Des 2026 |
| Driver tujuan | Driver cabang tujuan yang membawa barang dari pelabuhan ke gudang dicatat per orang di manifest (nama, waktu, pencatat; masuk audit). Dicatat Kepala Ops, PIC, atau Kepala Gudang cabang tujuan setelah kapal berangkat. Wajib sebelum Kepala Gudang menekan "diterima gudang". Migrasi 198. | Des 2026 |
| Tes alur lengkap | `db/test/alur_lengkap.sql` menjalankan satu resi dari Kasir sampai penerima hanya lewat RPC: terbit, periksa dan timbang, tagihan dan bayar, manifest, Kepala Ops serah ke PIC, PIC terima, sortir, kunci, berlayar, tiba, bongkar, Driver tujuan, scan gudang, terima gudang, serah ke Driver, antar, POD, lacak publik. Wajib lolos sebelum push. | Des 2026 |
| Manifest ke kota tanpa petugas | Kota tujuan tanpa akun petugas gudang (mis. Manado, jalur langsung): Divisi MV menutup manifest lewat "Sudah tiba, tutup manifest"; manifest juga tertutup otomatis bila semua resinya selesai atau batal. Migrasi 261. | Jan 2027 |
| Manifest otomatis lewat hub | Kartu "Lewat <kota hub>" di halaman Manifest Kasir menggabungkan barang kota hub dan kota yang singgah di sana. Resi FCL tidak ikut. Kelompok per kota tetap ada untuk jalur langsung. Satu resi tidak dipecah ke dua jalur: buat dua resi. Migrasi 261. | Jan 2027 |
| Data harga v2 | 86 baris tanpa provinsi di berkas diisi "Jawa Tengah". Baris Kerinci yang kembar diberi label "Kerinci (Riau)". Kota yang memang muncul dua kali dengan tarif berbeda dibiarkan seperti di berkas. | Des 2026 |
| Pindai Pintar (tahap 1, migrasi 262) | Satu pindai memberi satu saran langkah sesuai peran, gudang, dan status; tombolnya membuka layar aksi yang sudah ada, status tidak berubah oleh pindai atau GPS. Akun menentukan gudang, posisi HP hanya bukti dan peringatan (lebih dari 2 km). Tiap pindaian dicatat (termasuk yang ditolak); jejaknya terlihat oleh Super Admin, Pemilik, Kepala Gudang, dan Kepala Operasional di halaman resi. Hak lihat resi tidak diperluas. | Jan 2027 |
| Koordinat gudang | Peringatan jarak hanya bekerja untuk cabang yang koordinatnya sudah diisi. | Jan 2027 |
| Pengingat belum berangkat (migrasi 263) | Manifest tersegel yang belum berangkat muncul di Tugas Saya dan di atas halaman Manifest (sisi kota asal; PIC hanya miliknya; Super Admin dan Pemilik semua). Ditandai terlambat setelah 24 jam sejak disegel atau lewat jadwal berangkat. Hanya di dalam aplikasi, belum ada WhatsApp. | Jan 2027 |

## Utang teknis dan hal yang belum selesai

| Prioritas | Masalah | Catatan |
|---|---|---|
| Sedang | Pengenalan wajah otomatis | Saat ini selfie dibandingkan HRD secara manual dengan foto acuan. Tahap berikut: pencocokan di peramban (embedding wajah, skor disimpan di `in_wajah_skor`/`out_wajah_skor`) dan deteksi kehidupan sederhana. Perlu uji coba di HP petugas sungguhan lebih dulu. |
| Rendah | Selfie "langsung" tidak bisa dibuktikan 100% | Peramban tidak bisa menjamin foto bukan hasil kamera virtual. Mitigasi: tanpa input file, waktu server, GPS, ID perangkat, deteksi perangkat bersama, dan tinjauan HRD. |
| Tinggi | Aksi pemilik akun | Perlindungan kata sandi bocor (Supabase Auth), nonaktifkan akun uji `@kamil-uji.test`, ganti kata sandi sementara. |
| Sedang | Pencarian dan paginasi sisi database | Daftar panjang masih disaring di klien. Perlu dipindah ke database begitu resi menumpuk. |
| Sedang | E2E sangat lambat (±80 menit) | Pecah jadi tes cepat untuk tiap push dan tes penuh untuk rilis. |
| Selesai | Ejaan nama tujuan | Nama di database sudah dirapikan sejak migrasi 152. Pemetaan wilayah (`packages/core/src/service/wilayah.ts`) kini menerima ejaan baru dan lama (Manokwari, Boalemo, Parepare, Tolitoli, Baubau, Bolaang Mongondow); ada tesnya. Sisa: rute Makassar → Jakarta belum cocok dengan Excel (Excel membedakan lima wilayah Jakarta). |
| Sedang | Pembagian rute antar per zona | Dispatcher baru bisa memberi label zona pada jemput; rute antar otomatis per zona belum ada. |
| Selesai | `e2e/flow.cjs` (E2E penuh) sudah disesuaikan | Invoice kini lewat akun Finance Pusat; asersi lama (menu Kasir, form kendaraan, rute HRD, `/app/serah`) diperbarui. Run penuh Des 2026: 667 dari 670 lolos; 3 GAGAL sisanya adalah asersi usang dan sudah diperbaiki (belum dijalankan ulang penuh, ±80 menit). |
| Selesai | E2E penuh dijalankan ulang 20 Des 2026 | 746 dari 747 lolos; satu gagal (ST4, salin ringkasan WA) karena tes tidak memberi izin papan klip dan menekan tombol yang tersembunyi di HP; tes dan pesan galat tombol Salin sudah diperbaiki. |
| (lama) | E2E penuh belum dijalankan ulang | Sejak poles tampilan, menu, PWA, Dispatcher, Admin Depo, dan Finance baru `e2e/alur-baru.cjs` dan tes SQL yang dijalankan. |
| Rendah | Timbang tetap ada di Admin Depo | Dipertahankan karena membantu validasi fisik; tinjau bila dianggap tidak relevan. |
| Rendah | `docs/FITUR-PER-PERAN.md` usang | Sudah diberi tanda "Usang" di judulnya. Rujukan terkini: `MATRIKS-PERAN.md` (dibuat dari kode). |
| Selesai (mulai mengumpulkan) | Data pemakaian halaman | Tanpa itu sulit memutuskan fitur mana yang dibuang (kandidat: Peta pantauan, skor mitra, dashboard rekrutmen terpisah dari lamaran). |

- Cari: saat kolom kosong kini menampilkan 10 resi terbaru (20 Des 2026). Pencarian sendiri sudah di database (`staff_search`, batas 100).

- Tugas Saya (20 Des 2026): lonceng di header HP, menu samping di komputer, dan halaman `/app/tugas-saya`. Angkanya dihitung langsung dari antrean yang sudah ada (serah terima, timbang, jemput, kas, kendala, perlu dihubungi, barang mengendap, selisih manifest, resi siap ditagih, PKS siap, invoice lewat tempo), tanpa tabel baru. Belum ada: notifikasi WhatsApp otomatis dan tugas Admin Keuangan Cabang, Depo, Sales.
- Tugas Saya diperluas (20 Des 2026): Finance Cabang melihat "barang terkunci menunggu validasi bayar" (`bayar_tujuan_list`); Owner dan Super Admin melihat invoice lewat jatuh tempo. Depo dan Sales belum punya antrean khusus (Sales memakai "perlu dihubungi"). Notifikasi WhatsApp otomatis belum dibuat (butuh keputusan pemilik soal penyedia dan biaya).
- Pesanan jadi banyak resi (20 Des 2026, migrasi 187): satu pesanan Sales/catatan depo boleh punya banyak resi lewat tabel `depo_intake_resi` (satu resi hanya milik satu pesanan). Resi pertama tetap menandai "Resi dibuat"; Kasir menambah resi berikutnya dari tombol "Tambah resi lagi untuk pesanan ini" di kartu. Pesanan yang sudah punya resi tidak bisa dibatalkan. Belum ada uji peramban untuk alur ini (hanya uji database).
- Foto lembar dibatasi cabang (20 Des 2026, migrasi 188): dari audit alur ditemukan Kepala Gudang cabang lain bisa menimpa foto dan delapan peran bisa membaca foto lembar bila tahu ID resi. Kini hanya resi dengan asal atau tujuan cabang petugas (Owner, Finance pusat, Super Admin melihat semua); penimpaan foto lama tercatat di audit. 184 sudah di produksi, jadi 188 perlu segera dipasang.

- Audit tampilan 20 Des 2026 (Kasir dan Kepala Gudang): target sentuh HP diperbaiki (halaman HP memakai zoom `--z`, jadi tinggi minimal dibagi `--z`); kartu angka di beranda Kepala Gudang tidak lagi menimpa kartu "Yang perlu kamu lakukan"; penanda KOSONG di audit adalah salah deteksi (isi ada di luar `<main>`), pemeriksa diperbaiki. Belum diaudit: form tagihan Kasir panjang di HP dan scroll bottom sheet.

- Pemakaian halaman (migrasi 186, 20 Des 2026): tiap pindah halaman di `/app` dicatat ke `page_usage` (hari, peran, bentuk alamat dengan id diganti [id]; tanpa nama orang). Laporan di `/app/pemakaian` (Super Admin, Pemilik; menu Sistem). Tunggu 2 sampai 4 minggu sebelum memutuskan fitur yang dibuang.
- Peringatan Supabase: `resi_siap_muat` dikunci search_path (migrasi 185). Tabel tanpa kebijakan RLS itu disengaja: semua akses lewat fungsi RPC SECURITY DEFINER. Perlindungan kata sandi bocor tetap aksi pemilik di dasbor Supabase.
- Galat hidrasi #418 di Ringkasan harian tidak muncul pada uji 20 Des 2026 (Asia/Makassar dan UTC, HP dan komputer). Dugaan: ekstensi peramban atau terjemahan otomatis; pantau lewat log Vercel bila muncul lagi.

- **Tambalan React di Next 15.5 (galat #418 saat buka penuh):** `apps/web/tambal-react.mjs` menyalin perbaikan resmi React 19.3 ke React bawaan Next saat build. Hapus berkas itu dan pemanggilannya di `next.config.mjs` setelah naik ke Next 16.

## Gagasan yang disetujui untuk dipertimbangkan (belum dikerjakan)
- Penghitung pemakaian halaman per peran selama 2 sampai 4 minggu.
- Unggah bukti bayar oleh pelanggan dari halaman invoice (keputusan 'bukti bayar pelanggan' masih terbuka, begitu juga distribusi APK).
- Peringatan keterlambatan: **muatan lewat ETA sudah ada** (halaman Resi terlambat, migrasi 097). Belum ada: piutang lewat tempo dan kendala belum ditangani 24 jam dalam satu tempat.
- Daftar tugas kurir berurutan dengan tombol peta, serta mode kerja saat sinyal buruk. (Catatan: keputusan lama "tanpa mode offline" perlu ditinjau ulang lebih dulu.)


## Selesai (Des 2026)
- Bug absensi zona waktu: `hr_my_status` memakai WITA tetap, `hr_attend` memakai zona cabang. Diperbaiki di migrasi 096; tes SQL kini berjalan dengan zona WITA (`TEST_TZ`).
- Galat hidrasi #418 di Kepegawaian tab Shift tidak bisa direproduksi saat dijalankan sendiri; diduga sesekali muncul saat navigasi cepat. Dipantau lewat e2e.

## Utang: ketentuan POD (Des 2026)
- Teks klausul di `apps/web/src/lib/ketentuan.ts` adalah DRAF, perlu ditinjau Pemilik/penasihat hukum. Batas ganti rugi bila barang tidak diasuransikan (`BATAS_GANTI_RUGI_TANPA_ASURANSI`) sengaja kosong sampai Pemilik menetapkan angkanya; mengubah klausul = tambah versi baru dan naikkan `KETENTUAN_AKTIF`.
- Tanda tangan pengirim tetap di kertas POD. Sejak migrasi 184 (20 Des 2026) foto lembar yang sudah ditandatangani bisa diunggah dari halaman Bukti Serah Terima (Kasir cabang asal, Kepala Gudang, Super Admin; resi berstatus DELIVERED). Disimpan sebagai JPEG terkompresi di `proof_of_deliveries.lembar_foto`, dilihat lewat `/app/foto-lembar/[id]` (tidak publik). Menunggu dipasang ke produksi bersama push berikutnya.

## Sales Marketing, jenis Admin Depo, serah terima disarankan (migrasi 114 dan 115, Des 2026)
- Peran baru `MARKETING`: Kasir memilih marketing per resi (`shipments.marketing_user_id`, lewat `resi_set_marketing`); marketing melihat resi, omzet, dan capaian target miliknya (`/app/marketing`); Pemilik, Finance, Admin Keuangan Cabang, dan Kepala Cabang melihat `/app/marketing/laporan`; Super Admin mengatur target (`marketing_target`).
- Admin Depo punya penanda jenis (`employee_profiles.depo_jenis`: CURAH atau KONTAINER); peran dan hak akses tetap `DEPO`.
- Penerima serah terima disarankan sistem (`lib/penerimaSerah.ts`); pilihan petugas lain tersembunyi di bawah tombol utama.

## Desain Stitch = rekomendasi tampilan (arahan pemilik, 9 Des 2026)
Hasil Stitch (`_stitch_export/`) hanya acuan tata letak dan komponen yang lebih rapi, profesional, dan jelas. Alur kerja dan fitur yang sudah berjalan di aplikasi tetap yang berlaku; isi karangan Stitch (angka, fitur, jam batas) tidak dipakai. Brief ke Stitch harus memuat isi nyata halaman (lihat `_stitch_export/kasir-beranda-v2` sebagai contoh). Tema terang Des 2026 tetap dipertahankan (kartu tidak digelapkan seperti hasil Stitch). Sudah diterapkan: Beranda Kasir (tombol Buat resi menonjol, label kartu angka lebih terbaca).

## Fondasi Kamil Logistik Core (branch feat/kamil-logistik-core)
- Keputusan pemilik: dibangun sebagai TAMBAHAN di atas sistem yang berjalan (bukan skema baru). Tabel dan peran yang ada dipertahankan (`branches_partners`, `users`/`employee_profiles`, `shipments`, `manifests`, peran MITRA_POS dst.).
- Migrasi 116 (`warehouses`, `shipments.warehouse_id`, `shipments.placement_status`; seed Jakarta 1 gudang, Makassar Gudang 1 dan 2). Sudah terpasang di produksi (dicek 12 Des 2026).
- Utilitas siap pakai tanpa logika bisnis: antrean offline IndexedDB (`lib/offline/queue.ts`, `kompres.ts`, foto maks 400 KB), kerangka PDF (`lib/pdf/dokumen.ts`: invoice corporate, berita acara tertinggal, surat jalan cadangan), hook realtime (`hooks/useRealtimeNotif.ts`).
- Utang: tabel notifikasi dalam aplikasi belum ada (`notifications` = antrean WhatsApp); RPC penempatan, QC resi (sementara pakai `shipment_inspections`), serah terima mitra (`forwarding_handovers`), dan pemasangan antrean offline ke halaman driver/PIC belum dikerjakan.

## PIC Pelabuhan = Admin Depo (keputusan pemilik, 9 Des 2026)
Tidak ada peran PIC Pelabuhan tersendiri. PIC Pelabuhan adalah Admin Depo (peran `DEPO`), satu akun per orang. Pembeda tanggung jawab lewat `depo_jenis`: CURAH (kapal curah) dan KONTAINER (kapal kargo kontainer), masing-masing punya admin sendiri. Bypass (`pic_bypass`) dan Bongkar Tag Lokal/Transit dibuat untuk peran DEPO, tanpa peran baru dan tanpa migrasi peran.

## Keputusan audit 11 poin (arahan pemilik, 9 Des 2026)
- Berat barang tidak ada di form resi. Petugas gudang menyampaikan hasil timbang ke Kasir cabang pengirim, lalu Kasir melengkapi berat dan volume (migrasi 119: Kasir boleh `measure_*`). Depo memakai berat volume.
- Staf Gudang dihentikan (migrasi 122, sudah terpasang di produksi): staf gudang cukup melapor ke Kepala gudang (HUB_MANAGER); Kepala gudang yang mengisi berat dan volume rinci, dan datanya otomatis terlihat Kasir cabang pengirim (Kasir juga tetap bisa menimbang). Migrasi 122 hanya menonaktifkan akun WAREHOUSE lama (status INACTIVE + banned); tidak ada akun dihapus dan peran tidak diubah. Kode, menu, dan layar Staf Gudang sudah dihapus dari web dan core; fixture e2e gudang@uji.id dan gudang.mks@uji.id kini Kepala gudang. UTANG kecil: nilai WAREHOUSE masih ada di CHECK dan fungsi DB lama (tak terpakai, aman).
- Flag Wajib TTD Disclaimer di POD bila asuransi ditolak atau packing kayu ditolak. Peringatan prioritas (bypass PIC, barang tertinggal) tampil sebagai banner untuk Kasir dan Kepala gudang.
- Auto-ETA 5 sampai 10 hari saat manifest berangkat tanpa ETA. Barang tertinggal saat bongkar ditandai, diberi peringatan ke cabang asal, dan dijadwal ulang oleh Kasir.
- Terusan: armada sendiri atau mitra ekspedisi (nama, resi mitra, foto serah terima wajib).
- Migrasi 120: cabang dengan satu gudang aktif menempatkan resi otomatis saat tiba; cabang dua gudang menunggu pilihan Kepala gudang.
- Surat jalan digital (QR besar, tujuan PIC Curah atau Kontainer) tampil di HP pada halaman surat jalan.
- Migrasi 117 sampai 121 sudah terpasang di produksi (dicek 12 Des 2026).
- **Hitung koli (migrasi 227, Des 2026):** pindai Resi Induk berisi lebih dari 1 koli tidak menandai apa pun; petugas menghitung per tumpukan (sortir PIC Depo, bongkar, terima gudang; juga tanpa sinyal). Data antrean offline yang ditolak server tidak dibuang: disimpan beserta alasannya sampai dikirim ulang atau dihapus petugas.
- Antrean offline ada untuk pindai bongkar (`/api/bongkar`, idempoten) dan catatan bypass PIC (`/api/depo-intake`; bila respons hilang di jaringan, catatan bisa ganda dan dibatalkan Kasir); peringatan tempo habis SUDAH ADA (migrasi 121, banner Finance/Pemilik).

## Alur resi serba otomatis (arahan pemilik, 10 Des 2026; migrasi 126)
- Kasir input resi, Kepala gudang menimbang, resi otomatis berstatus siap kirim (stok siap muat). Tidak ada pilihan manual di antaranya.
- Di Manifest, Kasir melihat kartu "Siap dimuat" per tujuan dan jalur; satu ketukan "Buat manifest dan masukkan semua" membuat manifest (atau memakai yang masih terbuka) dan memasukkan semua resi siap (`manifest_siap_muat`, `manifest_otomatis`). Resi yang punya kendala terbuka dilewati.
- Yang tetap manual dengan sengaja: penyegelan muatan (konfirmasi fisik) dan serah ke PIC oleh Kepala Operasional.

## Dispatcher ditiadakan (arahan pemilik, 10 Des 2026; migrasi 127)
- Peran Dispatcher dihapus. Armada dan penugasan jemput dipegang Kepala Operasional (menu Tugas, Jemput, Armada, Akun). Kasir tetap boleh menugaskan jemput. Alur manifest (segel, serah ke sopir, berangkat) tidak berubah.
- Akun baru berperan Dispatcher ditolak di database. Akun Dispatcher lama tidak diubah otomatis; Super Admin memindahkannya ke peran lain secara sadar.
- Utang: nilai DISPATCHER masih ada di CHECK constraint `employee_profiles` dan `staff_invites` (dibiarkan agar data lama tidak rusak); hapus setelah tidak ada akun berperan itu.

## Rapikan beranda per peran (arahan pemilik, 11 Des 2026)
- Staf gudang sudah tidak ada. Kepala gudang yang mengisi berat barang (Timbang); hasilnya langsung terlihat di Kasir.
- Gudang 1 dan 2 hanya ada di Makassar; cabang lain satu gudang. Penempatan dan QC serta Sortir tetap di menu Gudang.
- Beranda Kepala gudang: empat angka (di gudang, diterima, dimuat, sampai ke penerima), satu kartu "Perlu tindakan" (barang mengendap, selisih manifest, serah terima macet), agenda manifest, lalu lipatan Lainnya (papan gudang, kinerja tim, laporan shift ke WhatsApp Pemilik yang dipertahankan untuk laporan harian tiap divisi). Target harian, tombol pintas ganda, dan daftar resi di bawah beranda dibuang.
- Menu bawah Kepala gudang: Beranda, Manifest, Pindai, Serah, Gudang (Timbang, Penempatan dan QC, Sortir, Kendala, Arus, Cari). Arus Kasir pindah ke Pusat.
- Berikutnya: PIC, CS, Owner/Super Admin (tumpang tindih Tarif, Karyawan/Pegawai/Absensi, laporan).

## Poles Kasir (arahan pemilik, 11 Des 2026; migrasi 129 dan 130)
- Resi baru lebih pendek: `KML-<asal>-<tujuan>-<YYMMDD>-<urut4>` (tanpa huruf moda, jemput, jam, dan huruf cek). Resi lama (format panjang, KLX) tetap sah dan bisa dilacak. Kode manifest tidak berubah.
- Pencarian resi, barcode, dan manifest mengabaikan tanda hubung (migrasi 129), jadi `KMLJKTMKS2612110001` tetap ketemu.
- Form resi Kasir satu kartu bernomor 1 sampai 5 (Rute, Pengirim, Penerima, Barang, Jadwal dan pembayaran) dengan tombol "Buat resi" menempel di bawah. Tanpa wizard.
- Marketing dipilih lewat kotak pilih yang bisa dicari. Packing kayu punya rincian opsional yang masuk biaya lain dan catatan kondisi.
- Menu bawah Kasir: Beranda, Resi baru, Manifest, Lainnya (tanpa Serah). Tindak lanjut: satu tombol Chat WhatsApp yang otomatis mencatat "sudah dihubungi". Tutup kas, tindak lanjut, dan kendala memakai daftar pintar (cari, saring, halaman).
- Kendala pengiriman: Kasir hanya memantau; melapor dan menyelesaikan tetap tugas Kepala gudang (RPC `issue_open`/`issue_resolve`).
- Utang: 8 uji unit `packages/core` peninggalan era staf gudang masih gagal (sama sebelum perubahan ini).

## Revisi menyeluruh Kepala gudang, Driver, Operasional, Depo (arahan pemilik, 11 Des 2026; migrasi 131 sampai 134)
- **Kepala gudang:** beranda 6 kartu angka (Paket belum diproses, Stok siap kirim, Transit/sortir, Barang masuk, Barang keluar, Kendala) plus Papan gudang dan laporan shift. Serah Terima dihapus dari menu (Kasir, Kepala gudang, Driver). Pindai, timbang, dan penempatan dijadikan satu alur; "Stok belum siap" dari `hub_stok_belum_siap` (migrasi 131).
- **Kinerja tim** dipindah dari Kepala gudang ke Kepala Cabang (`kacab_kinerja_tim`, migrasi 132). "Pelanggan perlu dihubungi" dihapus dari Kepala gudang.
- **Driver:** Sopir Kontainer digabung ke Driver (migrasi 133). Semua fungsi yang mengizinkan CONTAINER_DRIVER kini mengizinkan DRIVER; akun lama dikonversi. Nilai CONTAINER_DRIVER tetap sah di CHECK untuk riwayat, tetapi tidak dipakai lagi. Beranda Driver: tab kapsul Jemput, Sudah dijemput, Antar.
- **Kepala Operasional:** menugaskan manifest ke Driver tertentu, melihat beban tiap Driver, mengalihkan, dan peringatan resi mengendap lebih dari 3 hari (migrasi 134). Driver melihat manifest yang ditugaskan di berandanya.
- **PIC Depo:** daftar Siap muat dan Langsung ringkas berhalaman.
- **Utang:** release gate Keuangan Cabang/MV sebelum berangkat, gerbang pengantaran akhir (Lunas/COD/ACC), e-Surat Jalan ber-QR, rekap Driver, input Berat Volume dan Berat Kontainer di Depo Langsung, alat bantu Depo baru (Seal Tracker, Monitoring CBM, Stuffing/Stripping Log). 8 tes unit `packages/core` era Staf gudang masih gagal (lama).

## Gerbang bayar dan rilis jadi tanda, plus Driver/PIC (Des 2026, migrasi 135 dan 136)
- Keputusan pemilik: gerbang bayar sebelum antar akhir dan gerbang rilis sebelum kapal berangkat TIDAK mengunci; hanya tanda atau peringatan ("Belum bayar, tagih"). Fleksibel, ditagih belakangan (`_gate_bayar` tidak lagi menolak; migrasi 135).
- Driver: Riwayat (`/app/riwayat`, RPC `driver_riwayat`, migrasi 136), tombol Lapor kendala dari kartu tugas, tautan Surat Jalan QR pada manifest yang ditugaskan.
- PIC/Depo: beranda hanya menampilkan manifest yang diserahkan Kepala Operasional; "Akan tiba" berupa daftar ringkas berhalaman.
- Ditunda atas arahan pemilik: Seal Tracker, Monitoring CBM/berat kontainer, Stuffing/Stripping Log, penghapusan alat lama Depo. Belum jelas gunanya; dikerjakan bila ada kebutuhan nyata.

## Gudang asal satu alur (12 Des 2026)
- Kepala Gudang memproses resi baru lewat `/app/terima/[id]`: terima fisik, ukur berat/volume tiap barang, QC, dan pilih gudang (Gudang 1/2 hanya Makassar) dalam satu layar; hasilnya otomatis stok siap muat (`SORTED_INVOICED`) untuk Kepala Operasional. RPC: `gudang_asal_antrean`, `gudang_asal_ambil`, `gudang_asal_proses` (migrasi 138).
- Resi baru Kasir (status CREATED, diantar sendiri) kini tampil di beranda dan `/app/pindai` Kepala Gudang. Memindai resi atau barcode barang langsung membuka layar proses.
- Utang: manifest belum menolak resi tanpa QC asal (`origin_qc_status`) karena banyak uji lama memakai jalur ukur lama; jalur lama (`measure_item`) masih ada. Tutup setelah uji disesuaikan.

## Stok gudang dan strip "Perlu diselesaikan" (12 Des 2026)
- Kepala Gudang punya menu **Stok** (`/app/stok`, RPC `gudang_stok`): ringkasan, isi tiap gudang, saringan pintar (Dikerjakan hari ini, Perlu saya proses, Menunggu Kepala Ops, Dalam proses, Selesai 14 hari, Tiba di sini) dan daftar resi bernomor halaman.
- Semua peran: RPC `menu_tertunda` menghitung tugas yang menunggu per menu. Hasilnya tampil sebagai strip "Perlu diselesaikan" di atas halaman dan lencana angka di menu bawah/samping. Menambah tugas baru cukup menambah satu blok di fungsi itu.

## Alur otomatis tanpa serah manual (12 Des 2026)
- Barang lolos QC di gudang asal = stok siap kirim, otomatis terlihat Kepala Operasional (bagian "Stok siap kirim" di Tugas). Kartu "Serahkan barang ke petugas lain" disembunyikan untuk Kepala Gudang pada tahap ini.
- QC rusak atau kurang membuka kendala otomatis (stok bermasalah): tampil di Stok Kepala Gudang (saringan Bermasalah) dan di Tugas Kepala Ops; resi tidak bisa masuk manifest sampai kendala selesai (penjaga lama `shipment_issue_guard`).
- Migrasi 140 (`ops_stok`, patch `gudang_asal_proses`, `gudang_stok`, `menu_tertunda`).

## Keputusan pemilik 12 Des 2026 (Makassar)
- Kasir membuat manifest; Kepala Operasional memproses manifest itu untuk keberangkatan (PIC dan Driver). Kepala Ops tidak membuat manifest.
- Barang bermasalah diselesaikan Kepala Gudang. Bila selesai (lanjut), resi otomatis kembali jadi stok siap kirim di Kepala Ops. Bila tidak bisa dilanjutkan, ada ganti rugi lewat Finance Pusat; penelusuran sumber masalah sebagian manual, hasil analisisnya masuk ke Finance.
- Dispatcher tidak dipakai (fitur dan penanda menu dihapus; migrasi 141). Armada dan jemput dipegang Kepala Ops.
- Utang: tombol "ajukan ganti rugi ke Finance" langsung dari kendala belum ada (klaim lewat alur klaim yang ada).

## Pemisahan tugas Kepala Operasional dan Kepala Gudang (12 Des 2026, mig 142)
Arahan pemilik: tugas satu peran tidak boleh muncul di peran lain (tanpa kerja ganda).
- **Kepala Operasional (KEPALA_OPS)**: serah manifest ke sopir di kota asal, tombol Berangkat, revisi ETA, armada, PIC/Driver. Melihat manifest dan resi cabangnya (hanya baca). Tab: Tugas, Manifest, Armada, Akun.
- **Kepala Gudang (HUB_MANAGER)**: terima/timbang/QC/penempatan/stok, selesaikan kendala, terima dan bongkar manifest di kota tujuan. Tidak lagi punya Armada, Berangkat, serah ke sopir, revisi ETA, biaya manifest.
- **Kasir**: resi, manifest (isi/segel), kas. Dispatcher tidak dipakai.
- Utang: `e2e/skenario.cjs` belum disesuaikan (tidak ada di run.sh); fungsi armada di DB masih menerima HUB_MANAGER (halaman sudah menutup).

## QC sebelum manifest, kembali ke stok, Armada (12 Des 2026, mig 143; terpasang di produksi 12 Des 2026)
- Resi hanya bisa masuk manifest bila `origin_qc_status = 'LOLOS'` (atau resi leg kedua/terusan). Resi kendaraan, alat berat, dan terusan otomatis LOLOS lewat trigger `_qc_otomatis_jalur_khusus`. Berlaku di `manifest_add`, `manifest_candidates`, `manifest_siap_muat`, `manifest_otomatis`.
- Kendala RUSAK yang diselesaikan dengan LANJUT oleh Kepala Gudang mengembalikan QC jadi LOLOS, sehingga barang kembali ke stok siap kirim.
- Resi lama yang ditimbang lewat jalur lama dan belum masuk manifest perlu diproses Kepala Gudang (QC) sebelum Kasir memanifestkannya.
- `staff_fleet` (Armada) hanya Super Admin, Owner, Kepala Operasional.
- Utang: satu definisi "siap kirim" (`_siap_kirim`) belum dipakai di `hub_dashboard`, `gudang_stok`, `ops_stok`, `menu_tertunda`.

## Poles tampilan semua peran (12 Des 2026)
- Audit tangkapan layar desktop 1440 dan HP 390 untuk Kasir, Finance, HRD, Kepala Gudang, Depo, Kurir, Sopir, CS, MV, Kepala Ops, Kepala Cabang, Super Admin (`e2e/audit-tampilan.cjs`, `WAIT` mengatur jeda sebelum foto; akun uji harus ada di database uji).
- Perbaikan di akhir `globals.css` (bagian UI1): satu kartu pada form resi, pemilih (dropdown) 48px rata kiri, chip dan segmen terpilih berteks putih, tombol aksi turun baris rapi, kartu angka lima baris satu di komputer, rentang tanggal dua kolom, halaman Tugas Kepala Ops dua kolom, menu samping memudar di ujung bawah, label peran di header tanpa tanda kurung.


## Alur manifest, PIC, Dispatcher dihapus (12 Des 2026, mig 143 sampai 149; semua terpasang di produksi)
- 144: Kepala Operasional boleh membuka detail resi dari manifest dan stok. 145: segel manifest opsional (otomatis `AUTO-<kode>`), manifest yang diikat Kasir langsung jadi stok siap berangkat Kepala Operasional. 146: Kepala Operasional menugaskan Driver, manifest otomatis diserahkan ke PIC asal (jenis depo sesuai surat jalan), PIC menerima, Berlayar, lalu PIC tujuan tiba dan membongkar, resi masuk gudang tujuan. 147: Admin Keuangan Cabang boleh membuka daftar resi di beranda.
- 148: peran **Dispatcher dihapus** (6 akun yang belum pernah login ikut dihapus; nilai DISPATCHER dicabut dari CHECK). 149: **sortir PIC per resi**: PIC asal wajib memindai resi atau barcode tiap barang (atau tekan "Semua sesuai") sebelum Berlayar; barang di luar manifest ditolak. PIC tujuan wajib sejenis (Kontainer/Curah) dengan surat jalan.
- Migrasi **143 (QC wajib sebelum manifest) terpasang di produksi 12 Des 2026** (atas persetujuan pemilik, aplikasi belum dipakai kerja nyata). 20 resi aktif yang belum punya QC asal tidak muncul di daftar muat Kasir sampai Kepala Gudang melakukan QC.
- Vercel paket gratis membatasi 100 deploy per hari (`api-deployments-free-per-day`); kumpulkan perubahan dalam satu deploy.
- Pemilik: Laporan lengkap kini punya pintasan Hari ini, Kemarin, Minggu ini, dan pembanding dengan periode sebelumnya yang sama panjang; beranda Pemilik punya pintasan Harian/Mingguan/Bulanan.
- Mig 150 (terpasang): satu definisi "siap muat" lewat fungsi `resi_siap_muat(s)` (SORTED_INVOICED, belum dimanifestkan, QC LOLOS atau resi lanjutan); dipakai `menu_tertunda`. `gudang_stok`/`ops_stok` sengaja tetap menghitung seluruh stok gudang (bukan hanya siap muat).
- Mig 151 (terpasang 12 Des 2026): (a) hanya Kasir yang mengatur manifest; Kepala Gudang tidak lagi boleh mengubah tujuan surat jalan (biaya manifest tetap boleh, itu bukan membuat manifest). (b) Berat tagih minimal 50 kg; 100 kg untuk tujuan pelosok. Zona pelosok ada di tabel `zona_berat_minimum` (awal: Papua*, Maluku*, NTT*; Pemilik/Super Admin bisa menambah lewat `zona_berat_simpan`, belum ada halamannya). Saat Kepala Gudang selesai menimbang semua barang resi, `shipments.berat_tagih_kg` dibulatkan ke minimal itu; `invoice_issue` ikut memakai minimal zona (sebelumnya 30 kg). (c) Kapal curah (`sj_tujuan = CURAH`) tidak memakai segel. (d) Dua dokumen manifest laut: "Kamil" (lengkap, cetak dan CSV) dan "pelayaran" (`?jenis=pelayaran`: hanya volume m3, tanpa berat dan data pengirim/penerima).

## Jenis kapal dari resi (mig 152–153, Des 2026)
- Mig 152: nama mitra dibetulkan (Manokwari, Boalemo, Parepare, Tolitoli, Baubau, Bolaang Mongondow Utara/Timur/Selatan); slug tetap.
- Mig 153: Kasir memilih "Jenis kapal" (kontainer/curah) sekali saat membuat resi laut (`extra.jenisKapal`; kendaraan/alat berat default curah). Manifest, PIC (Kontainer/Curah) dan segel mengikuti otomatis. Satu manifest tidak boleh campur jenis (ditolak); `manifest_otomatis` memisah per jenis. Pemilihan manual surat jalan di halaman manifest dihapus.

## Mitra vendor: HPP hanya MV, pantauan mitra (mig 154, Des 2026)
- Biaya/HPP manifest (`manifest_cost_add/delete`, mig 155 mengoreksi 154): hanya Divisi MV cabang asal dan Finance (semua cabang) yang boleh mencatat dan menghapus; Super Admin, Kepala Gudang, Kasir tidak (Kepala Gudang dan Kasir hanya melihat). HPP per resi darat sudah MV saja; Finance hanya mencocokkan dan mengunci (`hpp_match`) dan membayar vendor.
- Menu baru MV "Pantau mitra" (`/app/mv/mitra`): tahap Belum diserahkan, Di tangan vendor, Tiba (SJ belum kembali), SJ kembali, SJ terlambat. MV menyerahkan surat jalan ke vendor dengan nama penerima (`mv_sj_serah`, kolom `sj_serah_at/ke/oleh`), alokasi otomatis berstatus Berangkat; SJ balik dipantau lewat tabel `sj_returns` (khusus darat).
- Belum: alur penugasan armada sendiri (Kepala Operasional/Driver) otomatis berhenti ketika MV memilih vendor mitra; saat ini pemisahan lewat alokasi MV saja.
- Foto bukti serah terima barang diunggah Divisi MV dari kartu resi di Pantau mitra atau halaman Alokasi (mig 156: boleh dari galeri dengan alasan; hanya foto kondisi tiba yang wajib kamera). Saat alokasi ditandai Selesai, SJ balik muncul otomatis (semua moda yang memakai vendor mitra) dan tampil di detail resi MV.
- Resi yang sudah dialokasikan ke vendor mitra lepas dari tugas driver sendiri (jemput, antar ke gudang, antar ke penerima). Driver tetap terikat cabangnya: hanya resi asal cabang sendiri. Asumsi: resi mitra tetap timbang dan QC di gudang sebelum diserahkan (belum ada jawaban pemilik).

## Komputer: menu ciut dan palet perintah (13 Des 2026)
Terinspirasi skill `kamil-logistik-architect` (hanya pola susunan; palet warna, daftar 16 peran, status, dan rumus berat dari skill itu TIDAK dipakai karena bentrok dengan Tema Malam Kamil dan aturan proyek). Ditambahkan: menu samping bisa diciutkan (84px, pilihan diingat di `localStorage` `kml-side`), palet perintah `Ctrl/Cmd+K` (`PaletPerintah.tsx`: lompat ke menu mana pun atau cari resi lewat `/app/cari?q=`), tombol "Cari cepat" di bilah atas komputer. Hanya aktif di layar >= 1024px.
Belum dikerjakan (utang): drawer detail resi/manifest di sisi kanan daftar (perlu parallel/intercepting route), antrean luring untuk Kasir dan pindai (antrean bukti POD sudah ada di `lib/offline/queue`; resi baru butuh kunci idempotensi dulu), dan bungkus app native (Capacitor/Tauri, butuh Android SDK/Xcode di mesin build).

## Catatan 14 Des 2026 (malam sebelum simulasi)
- PIC Curah mencatat tonase dan nama kapal di halaman manifest kapal curah (migrasi 161, terpasang di produksi). Laporan akhir shift gudang: tombol kirim manual dan rekam otomatis 23.30 Wita (migrasi 160).
- Driver: pindai manifest yang dipegang (fungsi `manifest_find` sudah mengizinkan DRIVER), tombol Bukti terima di daftar Antar ke penerima (membuka form bukti di resi).
- Kepala Operasional: tab Armada dihapus dari menu bawah; daftar kurir bebas dan bertugas dibuka dari tab Driver di Tugas.
- Akun uji: 47 akun `@uji.id`, sandi 12345 (ditambah `owner@uji.id` dan `kcjkt@uji.id`). WAJIB dihapus atau diganti sandinya sebelum pemakaian nyata. Akun `audit.*@kamil-uji.test` (16) sudah nonaktif; tidak bisa dihapus karena punya riwayat data (kunci asing).
- Panduan alur untuk tim: `docs/PANDUAN-ALUR-SIMULASI.pdf`.
- Supabase: paket gratis, database sekitar 23 MB. Vercel: paket belum terkonfirmasi lewat alat; kemungkinan Hobby (tidak untuk komersial menurut ketentuan Vercel). Pertimbangkan Pro untuk keduanya setelah simulasi.

## Cetak langsung ke printer Bluetooth (15 Des 2026)
- `apps/web/src/lib/printBt.ts` + `components/BtPrint.tsx`: dokumen/label dijadikan gambar hitam-putih lalu dikirim lewat Web Bluetooth (BLE) sebagai ESC/POS (struk 58/80 mm) atau TSPL (label 10x15). Tombol ada di `PrintButton` (semua dokumen) dan `LabelStudio`.
- Batasan: hanya printer BLE (bukan Bluetooth klasik/SPP), hanya Chrome/Edge/Brave Android dan desktop (Brave perlu `brave://flags/#brave-web-bluetooth-api` = Enabled), tidak jalan di iPhone. Mode TSPL belum diuji di printer asli. Dokumen A4 di kertas 58 mm teksnya kecil: untuk dokumen panjang tetap pakai Cetak/PDF.
- Ketajaman (15 Des 2026): teks dirender 2x lalu dikecilkan bertahap; barcode/QR digambar ulang per titik dengan lebar modul BULAT (`gambarKode` di `printBt.ts`); dokumen ditata ulang selebar kertas (tabel lebar dilebarkan sampai muat). Diuji: barcode Code128 dan QR dari bitmap yang dikirim terbaca ulang oleh ZXing di semua ukuran kertas. Batas fisik: Code128 resi ~310 modul, jadi di kertas 58/76 mm hanya muat 1 titik per modul (rapat); QR tetap bulat 4-5 titik dan dianjurkan sebagai pemindaian utama.

## Skema layanan, muatan, label ringkas, privasi (16 Des 2026)
- Form resi memuat **Skema layanan** (DTD, DTP, PTD, PTP) dan **Jenis muatan** (LCL, FCL, LTL, FTL; ukuran kontainer 20/40/40HC bila FCL). Disimpan di `extra` resi (migrasi 164, harus dipasang di produksi SEBELUM push kode). Istilah ada di `lib/logistik.ts`.
- Keputusan lama tetap: **Kasir menentukan harga sendiri**. Skema dan muatan hanya menyiapkan baris komponen di form invoice (jemput, sewa kontainer atau truk, antar) dan menyarankan Borongan untuk muatan penuh; angka diisi Kasir. Rumus harga otomatis per skema TIDAK dibuat karena belum ada angka tarif dari Pemilik.
- Label: **Marking ringkas** (QR, tujuan, koli ke-n, manifest, tanpa data pribadi; bawaan bila resi lebih dari satu koli) dan **Resi induk** (rangkuman total koli, berat, CBM, manifest; ditempel pada barang terakhir). Label lengkap lama tetap ada.
- Privasi: peran OWNER, MV, MV_MASTER, MARKETING, DEPO melihat nomor HP tersamar dan alamat jalan disembunyikan di detail resi (`lib/topeng.ts`). Daftar peran ini usulan; ubah bila Pemilik berbeda pendapat.
- Menu: tombol Marketing dihapus dari menu bawah Keuangan Cabang; tombol Akun dihapus dari menu bawah Marketing dan Kepala Operasional (Akun ada di avatar header semua peran). Marketing di Kepala Cabang dipertahankan (memantau).
- Co-loading mitra ekspedisi: lihat `docs/RANCANGAN-CO-LOADING.md` (rancangan, belum dibangun; butuh angka toleransi dari Pemilik).

## Berat aktual, tagihan, dan catatan PIC Depo (16 Des 2026, migrasi 165)
Keputusan pemilik: (1) berat tagih = yang terbesar antara berat aktual dan berat volume; pembagi standar kurir (udara 6000, darat dan laut 4000, setara 1 m³ = 250 kg), sudah dipakai di Timbang. (2) Tidak ada pengembalian atau potongan bila aktual lebih ringan dari perkiraan. (3) Timbang resmi hanya di gudang tujuan (mis. Makassar); di asal hanya perkiraan. (4) Uang muka fleksibel, bila dipakai paling banyak 50% (belum dibuat). (5) Harga final adalah hasil kesepakatan; barang tidak dianggap final sebelum ada kesepakatan. (6) Kasir asal menyetujui selisih besar. (7) FCL = satu pengirim, LCL = gabungan; kategori kontainer sudah ada lewat Jenis muatan FCL.
Dibuat: catatan PIC Depo kini punya kolom kode/nama PT, penanda barang berbahaya, volume m³, dan berat kontainer. PIC Kontainer WAJIB mengisi kode PT (barang kiriman langsung korporat atau mitra); PIC Curah opsional. Kasir melihatnya di catatan, di banner Resi baru, dan kolom Kode PT plus Barang berbahaya tersimpan di resi.
Belum dibuat: status harga PERKIRAAN lalu FINAL, antrean persetujuan selisih, uang muka, kirim perkiraan dan hasil final ke WhatsApp pelanggan. Rancangan: `docs/RANCANGAN-BERAT-DAN-TAGIHAN.md`.

## Tagihan di resi cetak dan data pelanggan ditutup bintang (16 Des 2026, migrasi 166)
Arahan bos Kamil: resi yang dicetak untuk pelanggan harus sudah memuat tagihan, dan semua data pelanggan di resi wajib ditutup bintang.
- Form Kasir punya bagian "Tagihan untuk pelanggan": tipe pelanggan (Biasa, Korporat, Mitra) dan dasar hitung (Terbesar otomatis, Berat aktual, Berat volume, Kubikasi). Kubikasi = P × L × T (cm) ÷ 1.000.000 per koli, dikali jumlah koli. Berat volume memakai pembagi standar kurir (udara 6000, darat dan laut 4000). Dasar "Terbesar otomatis" memilih yang terbesar antara aktual dan volume; kg minimal 50. Server menghitung ulang angkanya (`lib/tagihan.ts`), isian layar tidak dipercaya. Tersimpan di `extra.tagihan` dan `extra.tipePelanggan` (migrasi 166).
- Angka di resi adalah ESTIMASI. Invoice final tetap lewat InvoiceForm setelah timbang gudang tujuan; tidak ada pengembalian bila aktual lebih ringan.
- Resi cetak (label induk, label barang tunggal, resi induk): nama jadi `B*** S******`, HP jadi `0812****7890`, alamat jalan tidak dicetak (hanya kecamatan, kota, provinsi). Marking ringkas memang tanpa data pelanggan. Data lengkap tetap di aplikasi untuk peran yang berwenang.
- Belum: tipe pelanggan belum mengubah tarif otomatis (tarif tetap diisi Kasir); POD cetak belum ditutup bintang; belum ada kirim WhatsApp otomatis.

## Koreksi dasar tagihan, gelombang, dan koli besar (16 Des 2026, migrasi 167)
- **Tagihan ditentukan di cabang pengirim**, bukan menunggu timbang Makassar: PIC Kontainer memberi ukuran (P × L × T cm) per gelombang, rumus kubikasi P × L × T / 1.000.000 menghasilkan m³ dan berat volume (4000 darat/laut, 6000 udara). Kasir tetap mengisi tarif manual. Timbang di gudang tujuan hanya verifikasi, tanpa potongan.
- **Gelombang** (`depo_intakes.gelombang`): tiap baris = kelompok koli berukuran sama (nama, koli, P, L, T). Server menghitung total koli dan m³; paling banyak 50 gelombang, 5000 koli per gelombang. Kasir melihat total m³ dan mengisinya di kolom "Total m³ dari PIC" pada form tagihan (menggantikan P × L × T tunggal).
- **Batas koli per resi naik dari 100 jadi 1000** (semua varian `create_shipment_full`, dan baris rincian barang). Form Kasir ikut `max=1000`.
- **Cetak resi besar**: halaman cetak hanya membuat 60 label per rentang (`?dari=61`); resi di atas 60 koli membuka "Resi induk" (1 label) lebih dulu. Printer thermal lambat, jadi cetak induk dan marking per rentang, bukan 700 label sekaligus.
- **Timbang banyak kelompok sekaligus** (Manajer Gudang): `TimbangKelompok` memanggil `measure_items_bulk` per baris; total koli, berat, m³, berat volume dan tertagih tampil otomatis.
- **POD cetak** kini menutup nama dan HP dengan bintang dan hanya mencetak wilayah (tanpa alamat jalan).
- Belum ada: uji cetak Bluetooth sungguhan, kirim WhatsApp otomatis, uang muka fleksibel (maks 50%), antrean persetujuan selisih.

## Menu Kasir 6 tombol dan catatan sekilas Driver (17 Des 2026, migrasi 168)
Arahan pemilik: rapikan menu Kasir tanpa mengubah kolom, validasi, atau logika yang ada.
- **Menu bawah Kasir tepat 6 tombol**: Resi (`/app/baru`, halaman awal setelah login), Driver (`/app/dari-driver`), Manifest, Ops (`/app/ops`), Cari, Log (`/app/log`). Tombol "Pusat" dihapus dari menu bawah Kasir; menu lainnya ada di bawah halaman Log dan di sisi kiri komputer. Diuji 360 sampai 430 px tanpa geser samping.
- **Resi Baru** memuat 4 kartu ringkas (Tertahan gudang, Total manifest, Kiriman driver, Input hari ini) dan di bawah form daftar "Antrean gudang dan stok resi" (cari + 15 resi terbaru). Edit/Batalkan ada di detail resi. "Hapus" bagi Kasir = batalkan; hapus permanen tetap hanya Super Admin.
- **Catatan Driver** (`driver_intakes`, `driver_intake_create/list/set`): Driver mengisi hanya pengirim + foto barang (tombol "Kirim ke Kasir"). Kasir melihat di tab Driver dengan tanda PERLU DILENGKAPI; "Proses / Lengkapi data" membuka Resi Baru dengan pengirim terisi (`?drv=`), dan setelah resi terbit catatan jadi DIPROSES. Foto hanya diambil bila diminta (`p_photos`).
- **Ops** (`/app/ops`) hanya baca untuk Kasir: filter Semua, Siap jalan, Muat, Berjalan, Tiba. Penugasan driver tetap oleh Kepala Operasi di `/app/operasi`.
- **Log**: sub-tab "Audit per trip" (manifest dikelompokkan per kapal/kontainer dan tujuan, tanda Lengkap/selisih) dan "Dokumen manifest".
- Tab Manifest dan Cari tidak dibuat ulang: sudah punya "Buat manifest dan masukkan semua" dan pencarian resi/nama/HP/manifest.
- Belum: pratinjau foto di daftar Dokumen manifest; kode manifest Salin/Acak; migrasi 165 sampai 168 belum dipasang ke produksi.

## Label "Banyak koli 76×50" (17 Des 2026)
Untuk resi dengan banyak koli: setengah dari label 76×100 mm. Di halaman cetak pilih "Banyak koli 76×50" (ukuran kertas otomatis 76 × 50 mm; ukuran 76 × 100 juga tersedia). Isi: logo Kamil, "Best Price · Best Service", rute (JKT ➜ MKS), nomor manifest, "KOLI n / total" besar, QR dan barcode. Tanpa nama, HP, atau alamat. Tidak ada perubahan database.
- Revisi (17 Des 2026): label "Banyak koli" memakai kertas 76×100 berisi 2 label 76×50 dalam kotak dipisah garis (satu kertas = 2 koli; pilih ukuran 76×50 untuk 1 label per kertas). Urutan isi: kode resi (besar) + barcode + QR + KOLI n/total, lalu kode manifest di bawahnya, lalu ringkasan (pengirim ➜ penerima bertanda bintang, moda, berat, isi, cara masuk, tanggal). Catatan: foto resolusi sangat besar kadang gagal dibaca pemindai foto (zxing); foto biasa/kamera langsung tidak bermasalah.
- Penanda pelanggan di label (17 Des 2026): tiap label memuat strip hitam RETAIL / KORPORAT · nama PT / MITRA · nama (dari tipe pelanggan di form Kasir + kolom perusahaan). Kertas 76×100 kini punya tata letak sendiri untuk label lengkap, induk, marking, dan resi induk (kelas `.s76`).

## Sumber pelanggan: Dari Owner (arahan pemilik, 17 Des 2026)
- Kebanyakan pelanggan datang dari Owner. Di form Resi Baru, Kasir WAJIB memilih satu: **Dari Owner**, **Marketing** (lalu pilih nama), atau **Datang langsung** (kolom `shipments.sumber_pelanggan`, migrasi 169; RPC `resi_set_sumber`).
- Penjualan sumber Owner TIDAK masuk peringkat, target, atau komisi marketing (`marketing_user_id` dikosongkan) dan tidak dihitung "tanpa marketing".
- Dashboard Pemilik (dan Super Admin) punya kartu "Penjualan dari Owner" (`owner_penjualan_owner`): omzet bulan berjalan dari faktur tidak batal, jumlah resi, porsi terhadap seluruh omzet, perbandingan dengan periode sebelumnya, dan daftar resi. Resi batal tidak dihitung. Pemilik tetap hanya memantau.
- Pelanggan tetap membawa marketing-nya: memilih pelanggan langganan otomatis memilih Marketing + namanya.
- Utang: belum ada tombol mengubah sumber pada resi yang sudah dibuat (RPC sudah ada; tinggal tombol di halaman resi Kasir). Resi lama yang punya marketing otomatis bertanda Marketing; resi lama tanpa marketing bersumber kosong.

## Beranda Driver (17 Des 2026)
- Tiga tab (Jemput, Dijemput, Antar) dibuat sama lebar dalam satu baris di HP; teks penjelasan diringkas; tombol "Catat barang ke Kasir" ada di tab Jemput.

## Resi bertahap, Tunai, dan ubah cepat (Des 2026)
- **Resi Baru 3 langkah** (`LangkahResi.tsx`): langkah 1 rute dan pengirim, langkah 2 penerima dan barang, langkah 3 pembayaran lalu tombol Buat resi. "Lanjut" memeriksa isian langkah itu; "Lihat semua" menampilkan lima bagian sekaligus. Peramban otomatis (`navigator.webdriver`) langsung memakai "semua" supaya uji e2e lama yang mengisi semua bidang tetap jalan; uji WZ1 sampai WZ6 memilih mode bertahap lewat `localStorage["kamil:wz"]="langkah"`.
- **Cara bayar Tunai** dipilih di form resi (Transfer, COD, Tunai). Migrasi 170 mengizinkan TUNAI di semua fungsi yang memeriksa cara bayar.
- **Ubah cepat (Kasir, halaman resi)**: `UbahCepat.tsx` memanggil `resi_set_sumber` dan `resi_set_bayar` (migrasi 169/170); info sumber dibaca lewat `resi_sumber_info`. COD hanya untuk tujuan Sulawesi Selatan, tidak bisa diubah setelah Terkirim/Batal, dan tidak bisa meninggalkan COD bila sudah ada setoran COD aktif. Semua perubahan tercatat di audit.
- **Halaman resi di HP**: kartu Data awal dan Riwayat terlipat (`LipatHP.tsx`), terbuka di komputer.
- Migrasi 169 dan 170 belum dipasang ke produksi sampai ada izin deploy.

## Cetak label lembar potong untuk printer biasa (17 Des 2026)
Kasir memakai komputer dan printer Epson L3250 (kertas A4). Di halaman Cetak label ada ukuran "Lembar potong": beberapa label per kertas (2, 4, 6, 8 atau kolom x baris sendiri), ukuran kertas A4/A5/F4/A6 atau ukuran sendiri, tepi kertas, garis potong putus-putus, putar 90 derajat, dan "lewati kotak awal" untuk memakai kertas yang masih sisa. Label diskalakan pas di tiap kotak, urut dari koli terkecil. Pengaturan diingat di peramban kasir (`kamil.lembar`, `kamil.ukuran`). Rentang koli per halaman naik ke 200 (resi 1000 koli = 5 rentang). Cetak langsung tanpa jendela: Chrome dengan opsi `--kiosk-printing`. Cetak tidak lagi menambah halaman kosong (CSS cetak menyembunyikan cangkang aplikasi).

## Paginasi seragam dan ringkasan resi (17 Des 2026)
- Semua daftar panjang memakai pembagi halaman 10 baris (`halamanDari` + `Pager`): Petugas, Mitra, Pantau Mitra MV, Tinjau absen, Komisi marketing, Cabang absen, Laporan shift, Jadwal kapal, Pegawai (cuti portal), Korporat (tagihan dan tarif khusus), dan Rekrutmen (pelamar perlu dihubungi).
- Daftar resi di halaman Resi Baru kini memakai `Daftar` (cari, saring status, tanggal, halaman). Server mengirim paling banyak 100 resi terbaru.
- Menu "…" pada baris resi menampilkan ringkasan (status, rute, penerima, waktu dibuat) di atas daftar aksi.

## Perbaikan menu Kasir dan catatan Driver (17 Des 2026)
- Menu bawah Kasir 5 tombol: Resi, Driver, Manifest, Cari, Riwayat. Tab Ops dihapus dari Kasir; `/app/ops` mengalihkan Kasir ke Manifest. Keberangkatan hanya di Manajer Operasional, yang hanya menerima manifest yang sudah disegel Kasir.
- "Log" diganti "Riwayat manifest" dengan penjelasan fungsi (audit per trip dan dokumen manifest).
- Tombol melayang "Lanjut ke langkah N" digeser naik agar tidak menempel menu bawah di HP.
- Migrasi 171: catatan Driver kini memuat penerima (nama, HP, alamat) dan tanda tangan pengirim (PNG, maks 400 KB) sebagai bukti serah saat jemput. Resi Baru dari catatan driver terisi otomatis. Fungsi lama 5 argumen tetap ada.
- Manifest: bagian "Siap dimuat" dikelompokkan per kota tujuan dan jalur dengan kode kelompok, dan resi tiap kelompok bisa dilihat sebelum membuat manifest. Catatan: daftar isi kelompok berasal dari `staff_list_shipments` (maks 100), jadi jumlah bisa sedikit berbeda dari hitungan kelompok bila lebih dari 100 resi siap.
- Belum dibuat: cetak gabungan beberapa resi sekaligus dalam satu lembar dari daftar resi.

## Resi besar sampai 1000 koli (18 Des 2026)
- Bug diperbaiki (migrasi 172): nomor koli 100 ke atas memakai lpad 2 digit sehingga terpotong dan barcode kembar; resi di atas 99 koli gagal dibuat. Kini …-01 sampai …-99, lalu …-100 sampai …-1000. Penguraian kode resi menerima nomor koli sampai 4 digit.
- Terukur di uji lokal: buat resi 1000 koli sekitar 1,3 detik, buka detail 1 detik, timbang massal 1000 koli sekali jalan. Cetak label dibagi per rentang 200 koli supaya printer tidak macet.
- Uji beban: `e2e/beban-1000.cjs` (setelah setup dan server aktif). Regresi: blok BB di `e2e/flow.cjs` dan `db/test/timbang_massal.sql`.

## Cetak gabungan beberapa resi (18 Des 2026)
- Halaman `/app/cetak-gabungan` (tautan dari Resi Baru): Kasir mencari dan mencentang sampai 30 resi (dari 100 terbaru), lalu seluruh labelnya masuk satu antrean cetak di studio label yang sama (lembar potong, 76×100, dll). Maksimal 1000 koli per antrean; di atas itu cetak per resi.
- Susunan label tiap resi dipakai bersama lewat `lib/labelResi.ts`. Privasi tetap: data pelanggan ditutup bintang. Tombol salin kode dan WhatsApp disembunyikan pada mode gabungan.

## Kunci kontainer, curah, dan pemecahan resi (keputusan pemilik, 18 Des 2026; BELUM dibuat)
- Jalur kontainer: sebelum Berlayar, PIC Kontainer asal wajib mengisi nomor kontainer dan nomor segel asli (plus foto segel). Segel otomatis `AUTO-` tidak dipakai untuk jalur ini. Setelah dikunci, isi kontainer tidak bisa diubah.
- Yang boleh membuka kunci: HANYA PIC Kontainer, tanpa persetujuan Kepala Operasional. Wajib alasan tertulis dan tercatat di audit. Dibuat fleksibel (bisa dibuka dan dikunci ulang bila isi perlu dikoreksi sebelum berangkat).
- Jalur curah: tanpa nomor kontainer dan segel. PIC Curah hanya menandai barang masuk kapal dan jadwalnya; kapal siap berangkat bila semua manifest di jadwalnya sudah ditandai.
- Kontainer penuh: koli resi yang tidak muat otomatis menjadi manifest curah di jadwal kapal curah terdekat. Nomor resi tetap satu. Pendekatan yang dipilih: koli per manifest (cara A), bukan resi anak.
- Utang: saat ini satu resi hanya bisa masuk satu manifest (`shipments.manifest_id`); cara A menyentuh pemindaian, bongkar, dan penandaan tiba.

## Usulan alur: stok gudang sampai depo, scan surat jalan driver (Des 2026, menunggu persetujuan pemilik)
Status: USULAN, belum dibangun. Dasar: permintaan pemilik 18 Des 2026.

1. Stok siap kirim di gudang (lolos QC) -> Kepala Operasional menyerahkan ke PIC dan menugaskan driver -> sistem menerbitkan SATU surat jalan berkode QR per muatan driver (sudah ada halaman Surat jalan QR per manifest).
2. Sampai di depo (kontainer atau kapal curah): PIC depo memindai QR surat jalan di tangan driver. Sistem membuka daftar resi dan koli di surat jalan itu. Ini menjadi bukti serah terima driver ke PIC (waktu, driver, PIC, depo).
3. Bongkar: tiap koli wajib dipindai saat turun dari truk. Koli yang belum terpindai ditandai "belum diterima"; surat jalan tidak bisa ditutup sebelum semua koli terpindai atau dicatat sebagai selisih (hilang, rusak) oleh PIC dan driver bersama.
4. Keputusan tujuan muat ditulis PIC pada saat memindai: Kontainer (isi nomor kontainer, nomor segel, jadwal kapal) atau Curah (jadwal kapal). Karena keputusan sering berubah, yang dicatat adalah penempatan terakhir per koli, dengan riwayat perubahan; status resi selalu menunjukkan "dimuat di mana".
5. Kontainer penuh: koli sisa dari resi yang sama dialihkan ke manifest curah pada jadwal kapal curah terdekat (aturan "koli per manifest" yang sudah dicatat). Nomor resi tetap satu.
6. Keamanan: surat jalan sekali pakai per muatan, kode berubah bila diterbitkan ulang; pemindaian dibatasi PIC depo tujuan; semua tindakan masuk catatan audit; foto bukti serah terima opsional dengan tanda tangan driver dan PIC.
7. Kunci kontainer: tetap sesuai keputusan sebelumnya (hanya PIC Kontainer yang boleh membuka, wajib alasan tertulis).

## Usulan: pengeluaran harian, mingguan, bulanan (menunggu persetujuan pemilik)
Status: USULAN. Opsional, tidak wajib bagi cabang. Peran baru "Admin Pengeluaran" memegang input dan pemeriksaan; Pemilik hanya memantau. Tiap catatan: tanggal, kategori, jumlah, keterangan, foto nota (opsional), periode (harian, mingguan, bulanan), cabang. Ringkasan per periode masuk ke laba rugi.

### Tahap 1 alur depo (dibangun 18 Des 2026, disetujui pemilik)
- PIC depo memindai QR surat jalan driver lewat menu Pindai (juga tombol besar di halaman Muat); hasil menampilkan status manifest dan jumlah barang tersortir.
- Pindai tiap barang saat bongkar dari truk tetap jalur utama (sortir PIC). Tombol "Semua sesuai" kini wajib alasan tertulis (min. 10 huruf) dan konfirmasi; alasan dan jumlah barang yang tidak dipindai tercatat di audit (migrasi 173).
- Belum: penempatan per koli (kontainer atau curah) dan koli sisa ke kapal curah (tahap 2), modul pengeluaran (tahap 3).

## Tidak ada MV Master (arahan pemilik, 19 Des 2026)
Verifikasi vendor cukup lewat akun MV cabang pemilik vendor; MV Jakarta, Makassar, dan Surabaya bertugas sama. Peran MV Master tidak lagi ditawarkan saat membuat akun. Akun MV Master yang sudah ada di produksi (5 akun per 19 Des) masih berfungsi sebagai pemantau sampai dinonaktifkan pemilik.

## Tahap 2 alur depo: kunci kontainer dan kontainer penuh (19 Des 2026, migrasi 176 dan 177)
- **Kunci kontainer (176):** PIC Kontainer yang memegang manifest wajib mengisi nomor kontainer dan nomor segel asli (bukan `AUTO-`), foto segel opsional, lalu mengunci sebelum Berlayar. Setelah dikunci, Kasir tidak bisa membuka segel; hanya PIC yang bisa membuka kunci, wajib alasan tertulis min. 10 huruf, tercatat di audit. Status kunci ada di `manifests.moda_detail` (`kunciAt`, `kunciOleh`, `segelFoto`).
- **Kontainer penuh (177):** `pic_pindah_curah` memindahkan satu resi utuh (semua koli) keluar dari manifest kontainer sebelum dikunci. Resi kembali ke stok siap muat cabang asal dengan `extra.jenisKapal = CURAH`, lalu Kasir memasukkannya ke manifest curah lewat alur biasa. Manifest tidak boleh dikosongkan lewat jalur ini.
- **Utang (disengaja):** pemindahan per koli (memecah satu resi ke dua manifest) belum ada karena status resi, bongkar, dan tagihan bergantung pada satu `shipments.manifest_id`; perlu perancangan tersendiri bila resi sering lebih besar dari sisa kontainer. Pemilihan awal penempatan koli (kontainer atau curah) ikut jenis kapal yang dipilih Kasir saat membuat resi.
- **Data produksi direset 19 Des 2026:** semua data transaksi dan akun lama dikosongkan; 35 akun baru berpola `peran_cabang@kamillogistik.com` (kata sandi awal diganti masing-masing pengguna). Tabel acuan (harga, rute, cabang, mitra, pengaturan) dipertahankan.

## Timbang gudang: balon dan kelompok (Des 2026)
- Setelah barcode dipindai, form timbang terbuka sebagai balon (lembar bawah) di atas layar pindai. Tutup balon = kembali ke pindai. Simpan = langsung ke koli berikutnya di resi yang sama; Enter berpindah antar kolom.
- Timbang kelompok memakai nama A, B, C… dengan tombol "Siapkan 10 kelompok (A–J)" dan "Isi sisa". Fitur "sama semua sisa koli" tetap ada.
- Prototipe uji ukur kamera (`/app/timbang/uji-kamera`) hanya untuk uji akurasi; tidak menulis ke database. Belum dipakai untuk tagihan.
- Pengeluaran cabang: akun Admin Keuangan Cabang (FINANCE_CABANG) per cabang sudah ada (mis. keuangancabang_jakarta@kamillogistik.com); yang dicatat langsung terlihat oleh Finance Pusat di /app/pengeluaran.

## Tagihan dari timbang gudang, PPN, pesanan Sales (Des 2026)
- Berat dari Kepala Gudang adalah titik tumpu. Kasir cabang pengirim menetapkan tagihan di halaman resi (panel "Tagihan dari timbang gudang", RPC `resi_set_tagihan`, migrasi 180): satuan kg/m³, dasar berat (terbesar otomatis / aktual / volume, minimal 50 atau 100 kg), harga satuan bebas, biaya lain (packing kayu, biaya pick up, asuransi, dll., maks 10 baris), PPN 1,1% opsional. Disimpan di `shipments.extra.tagihanKasir`; angka dihitung ulang di server.
- Invoice tetap diterbitkan Finance Pusat (keputusan migrasi 103 tidak diubah). Form Finance terisi dari tagihan Kasir; Finance masih bisa mengubah. PPN opsional ada juga di form Finance (migrasi 178). Invoice belum lunas bisa "Terbitkan ulang" dengan PPN; yang sudah lunas tidak bisa.
- Nama pengirim di resi opsional (default "Tanpa nama"); nama penerima tetap wajib.
- Pesanan Sales (migrasi 179, `/app/sales/pesanan`): nama, alamat, HP pengirim dan penerima, tujuan, jumlah koli wajib; masuk antrean Kasir cabang yang sama di `/app/dari-depo` (kode `SL-…`), jumlah koli menentukan jumlah resi.

## Bukti Serah Terima Barang (Des 2026)
- Halaman `/app/resi/[id]/serah-terima` (Kasir, Super Admin; Kepala Gudang hanya melihat). Warna dokumen sesuai permintaan pemilik (teal #0d9488, merah #dc2626, latar #f8fafc), satu-satunya pengecualian token tema.
- Status LUNAS/BELUM LUNAS diambil dari pembayaran yang tercatat (loket/konfirmasi/invoice PAID), tidak bisa dibalik manual; tombol LUNAS membuka catat bayar. Metode bayar memakai `resi_set_bayar` (COD hanya Sulawesi Selatan).
- Nomor HP ditutup bintang dan alamat tidak disalin ke WhatsApp (aturan privasi lama). "Salin Ringkasan WA" memuat nama, barang, total, status, metode.
- Belum diuji di peramban/e2e; uji cetak A4 di perangkat nyata.

## Audit daftar resi dan manifest (Des 2026)
- Audit otomatis `e2e/audit-tampilan.cjs` (Kasir, Kepala Gudang; HP 390 dan desktop 1440): tidak ada geser samping, tidak ada gambar rusak; satu-satunya tombol <40px adalah lencana beranda (`a.homebadge`) dan `button.wzsemua`.
- Daftar resi (`/app/riwayat`) rapi: kolom sejajar, status berlencana, paginasi "Menampilkan 1-7 dari 7".
- Empty state manifest diseragamkan (ikon, teks, tombol Buat manifest untuk Kasir).
- Utang: halaman Cari kosong sebelum mengetik (usulan: tampilkan resi terakhir); tangkapan layar `fullPage` tampak kosong karena animasi muncul-saat-gulir (bukan galat).

## Perbaikan temuan audit alur (migrasi 189, 21 Des 2026)
- Kasir tidak bisa membatalkan resi yang uang loketnya sudah tercatat atau yang punya setoran COD menunggu (pengembalian dana lewat Pemilik).
- Gerbang "belum lunas" saat ambil sendiri di gudang dicabut lagi: sesuai keputusan 135, hanya tanda, bukan kunci.
- Kurir boleh mencatat uang COD sebelum invoice terbit. Finance Pusat yang mengonfirmasi, memakai invoice aktif saat itu. Antrean Finance menandai "COD menunggu invoice".
- Serah terima antar petugas: pemberi bisa menarik, penerima bisa menolak (status DIBATALKAN/DITOLAK, alasan wajib).
- Antrean pesanan depo/Sales: batas 1000, yang aktif di atas, dihitung koli yang sudah dibuatkan resi.
- Kasir boleh menetapkan tagihan BORONGAN tanpa data timbang (kendaraan, alat berat).
- Revisi tujuan resi COD ke luar Sulawesi Selatan ditolak.
- Hapus permanen resi (Super Admin) tidak menghapus pesanan induk; hanya melepas tautan.
- Tagihan Kasir ditandai basi bila bobot resi berubah setelahnya; Finance diberi peringatan.

## Berat tagih terbesar, foto barang, Driver, dan MV menyelesaikan kiriman vendor (migrasi 190, 21 Des 2026)
- **Berat tagih FIX = berat terbesar** dari timbangan gudang (aktual atau volume; pembagi laut/darat 4000, udara 6000), dibulatkan ke atas, paling sedikit berat minimum zona (50 kg; Papua/Maluku/NTT 100 kg). Contoh: timbang 17 kg ditagih 50 kg. Pilihan "aktual saja" dan "volume saja" dihapus dari form Kasir dan Finance; server memaksa aturan ini di `resi_set_tagihan` dan `invoice_issue` (angka ketikan Finance untuk per kg diabaikan bila data timbang ada). Per m³ dan Borongan tetap ada.
- **Foto barang (opsional)** saat timbang dan ukur: Kepala Gudang, staf gudang, Depo, Kasir, dan Super Admin bisa menambah sampai 12 foto per resi (`foto_barang_simpan`). Semua petugas yang boleh melihat resi bisa melihat fotonya di halaman resi. Hanya pengunggah atau Super Admin yang bisa menghapus.
- **Driver:** istilah "Kurir" di aplikasi petugas diganti "Driver". Satu peran Driver menjemput barang baru, mengantar dari gudang sampai ke pelanggan, dan wajib foto penerima plus tanda tangan (sopir kontainer sudah digabung di migrasi 133).
- **MV dan mitra vendor:** bila jalur tidak bisa dilayani armada Kamil, MV mengerahkan vendor. Setelah barang diterima di tujuan, MV cukup mengunggah foto penerima (dari SJ balik atau kiriman vendor) di Alokasi; `mv_selesai_terima` membuat bukti terima (sumber MV, tanpa tanda tangan), status resi jadi Diterima, dan alokasi Selesai. Hanya leg terakhir dan hanya MV cabang yang bertanggung jawab.

## Berat tagih per barang, tampilan lipat, akun Driver (migrasi 191, 21 Des 2026)
- Berat tagih dihitung PER BARANG: tiap barang = terbesar antara berat timbang dan berat volume (P×L×T÷4000, udara ÷6000), lalu dijumlahkan, dibulatkan ke atas, minimal berat minimum zona. Sebelumnya Kasir memakai terbesar dari JUMLAH aktual vs JUMLAH volume sehingga barang 14 kg (volume 17 kg) tampil 14 kg di Kasir. Fungsi `berat_tagih_barang(resi, pembagi)` dipakai gudang (measure_item, measure_items_bulk, _hitung_berat_tagih), tagihan Kasir (resi_set_tagihan, menyimpan `terbesarKg`), dan invoice Finance.
- Tagihan Kasir yang disimpan sebelum 191 (tanpa `terbesarKg`) ditandai "perlu update" agar disimpan ulang.
- Bug tampilan: kelas `.ringkas` dipakai ganda (bagian lipat `Ringkas` dan daftar ringkasan lembar menu). Daftar menu diganti `.ringkas-dl`; bagian lipat kembali satu kolom penuh (isi daftar barang tidak lagi terjepit 82 px).
- Akun driver produksi: `driver_andi_jakarta@`, `driver_arif_makassar@` (pola `driver_<nama>_<kota>`). Surabaya masih `kurir_surabaya@` menunggu nama driver.

## Kasir mengubah berat tagih sesuai surat jalan mitra/korporat (migrasi 192, 21 Des 2026)
- Berat tagih default tetap dari gudang (terbesar per barang, minimal 50 kg dekat / 100 kg Maluku, NTT, Papua). Kasir boleh mencentang "Ikuti surat jalan mitra atau perusahaan pengirim" lalu mengetik berat sesuai surat jalan (naik atau turun), wajib isi alasan atau nomor surat jalan (5 sampai 200 huruf); berat tidak boleh di bawah minimum zona. Hanya untuk satuan per kg.
- `resi_set_tagihan(..., p_berat, p_alasan)` menyimpan `beratManual`, `beratGudangKg`, `alasanBerat` di tagihan Kasir dan mencatatnya di audit. `invoice_issue` (Finance) memakai berat Kasir bila `beratManual`; calc_snapshot invoice memuat penanda dan alasan. Menyimpan ulang tanpa centang mengembalikan berat gudang.

## Jalan pintas timbang per kelompok (migrasi 193, 21 Des 2026)
- Di layar Timbang, kartu "Kelompok cepat" menampilkan tiap kelompok (berat + ukuran sama) yang sudah tercatat di resi (`timbang_kelompok_resi`, maksimal 12). Satu tombol (+1, +5, +10, +20, +30, +40, +50, atau Semua sisa) menyamakan barang berikutnya lewat `measure_items_bulk`, tanpa mengetik ulang. Form timbang utama juga punya tombol jumlah cepat (5 sampai 50) dan tombol simpan menyebut jumlah barang. Ttetap tersedia: "Banyak kelompok sekaligus" untuk menyusun kelompok baru dari awal.

## Panduan PIC Depo dan temuan ketidaksinkronan (21 Des 2026)
- Narasi pengisi suara, tutorial tertulis PIC Kontainer dan PIC Curah (contoh Makassar ke Jakarta), dan daftar 12 temuan ada di `docs/panduan/`. Temuan nomor 1, 3, dan 5 (berangkat tanpa sortir/kunci oleh Kepala Operasional atau MV, bongkar "Semua lengkap" tanpa alasan, dan perjalanan pelabuhan ke gudang tujuan yang tidak tercatat) menunggu keputusan Pemilik. Belum ada kode yang diubah untuk temuan ini.

## Perbaikan temuan alur depo (migrasi 194, 21 Des 2026)
- Setelah manifest diserahkan ke PIC, hanya PIC yang menekan Berlayar (Ops dan MV tidak lagi, tombolnya disembunyikan). Berlayar curah wajib nama kapal dan tonase. Nomor kontainer tidak bisa diubah Kasir setelah PIC mengunci. "Semua lengkap" di tujuan wajib alasan minimal 10 huruf bila ada barang belum dipindai (dicatat di audit `manifest_accept_all`). Jenis PIC dicek juga saat bongkar. Pemilihan PIC otomatis mengutamakan yang manifest aktifnya paling sedikit.
- `manifest_get` memuat `picNama` dan `picAda`. Surat jalan menampilkan "Menyusul (dikunci PIC)" selama segel masih `AUTO-…`.
- Belum dibangun: (5) langkah pelabuhan ke gudang tujuan (sementara PIC bertanggung jawab sampai barang diterima gudang), (11) bukti Driver ke PIC, (12) kapasitas kontainer dan pecah per koli.
- Akun driver produksi (JKT, MKS, SUB) dipulihkan: kata sandi sementara diatur ulang, identitas login diperbaiki, kunci percobaan login dibersihkan. Pemilik wajib mengganti kata sandi setelah masuk.

## Penerimaan gudang, bukti serah PIC, kapasitas kontainer (migrasi 195, 21 Des 2026)
- Setelah PIC selesai membongkar di pelabuhan tujuan, manifest ditandai `perlu_gudang`; Kepala Gudang tujuan menekan "Barang sudah diterima gudang" (`manifest_gudang_terima`), tercatat nama dan waktu. Status resi tidak ditambah (tetap AT_DEST_HUB); selama belum ditekan tanggung jawab di PIC.
- `pic_terima_manifest(p_id, p_foto, p_catatan)`: PIC wajib foto muatan atau catatan minimal 10 huruf. Foto disimpan di `manifest_serah_bukti` (diambil lewat `manifest_serah_bukti_foto`), catatan di manifest.
- Kapasitas: `manifest_set_ukuran` (20 / 40 / 40HC; kapasitas 24 ton 33 m3, 26 ton 67 m3, 26 ton 76 m3) dan `manifest_muatan` (jumlah kg dan m3 dari berat dan ukuran barang). Hanya peringatan di layar, tidak memblokir.
- Utang tersisa: memecah satu resi per koli ke beberapa kontainer.

## Alur scan: barang tertunda dan scan di gudang tujuan (migrasi 196, 21 Des 2026)
- Arahan pemilik: PIC memindai surat jalan Driver, lalu tiap barang yang turun dari mobil. Barang terikat manifest yang tidak terbawa Driver dianggap **tertunda**: PIC menekan "Tunda yang belum tersortir" (`pic_tunda_belum_tersortir`, alasan 10 huruf). Resi yang belum lengkap dilepas dari manifest, ditandai `tertinggal_at`, muncul sebagai peringatan dan di daftar tertinggal (Kasir, Kepala Gudang, Kepala Ops, Owner, Super Admin: `tertinggal_list`), lalu dijadwalkan ulang tanpa resi baru. Resi lain tetap Berlayar.
- Di tujuan, setelah PIC membongkar, Kepala Gudang memindai tiap barang yang turun dari mobil (`manifest_gudang_scan`, kolom `manifest_items.gudang_scanned_at`). `manifest_gudang_terima` meminta catatan 10 huruf bila ada barang belum dipindai.
- Alur lain yang sudah ada dan cocok dengan arahan: Kepala Ops menugaskan Driver, PIC menerima lewat scan surat jalan, resi transit (mis. Mamuju) diteruskan lewat resi terusan dan alokasi MV (armada Kamil atau vendor), MV menyelesaikan dengan foto penerima, Finance memantau belum bayar dan jatuh tempo PKS.
- Belum ada: Driver tujuan (mis. Makassar) yang membawa barang dari pelabuhan ke gudang tidak dicatat per orang; hanya penerimaan gudang yang tercatat.

## Pemisahan barang per koli saat tiba (22 Des 2026, migrasi 199)
- Bila resi tiba sebagian, riwayat resi mencatat "x dari y koli tiba" dan layar manifest menandai koli yang belum tiba (✗).
- Kepala Gudang tujuan bisa mencentang KOLI TERTENTU yang ditemukan menyusul (`manifest_koli_ditemukan`) tanpa menyelesaikan seluruh manifest. Resi yang kolinya sudah lengkap otomatis lanjut ke gudang; resi lain tetap tertahan. Kasus selisih tertutup sendiri bila semua koli ada.
- Tombol lama "Barang ditemukan / Tidak ditemukan" tetap ada untuk menyelesaikan seluruh kasus sekaligus.
- Nomor resi tetap satu (koli per manifest, bukan resi anak). Memecah satu resi ke beberapa kontainer sebelum berlayar belum dibangun.

## Kasir tambah / kurangi koli (22 Des 2026, migrasi 200)
- Kasir cabang asal bisa mengubah jumlah koli resi yang salah cetak (`shipment_koli_ubah`), wajib dengan catatan alasan. Ada di kartu "Tambah / kurangi koli" pada detail resi.
- Hanya bila resi masih CREATED / PICKED_UP / AT_ORIGIN_HUB dan belum masuk manifest; tidak bisa bila tagihan sudah dibayar. Setelah itu: Kepala Gudang menimbang ulang, atau batalkan resi dan buat baru.
- Tambah: koli baru bernomor lanjutan. Kurang: koli bernomor paling besar dihapus. Tercatat di riwayat perubahan dan riwayat lacak resi. Label perlu dicetak ulang.

## Keuangan: gagal bayar, tipe pelanggan, lunas di manifest (22 Des 2026, migrasi 202)
- **Gagal bayar**: Finance menandai tagihan yang gagal ditagih (alasan wajib, `invoice_gagal_bayar`). Penanda, bukan status tabel: tagihan tetap UNPAID/PARTIAL, lunas otomatis menghapus tampilannya. Ada tab dan kartu "Gagal bayar" di /app/tagihan.
- **Detail manifest** menampilkan per resi: jenis pelanggan (Retail, Korporat, Mitra), Lunas / Belum lunas, dan "Surat jalan balik", plus ringkasan jumlahnya. Hanya untuk Owner, Super Admin, Kasir, Kepala Ops. Lunas = invoice PAID atau pembayaran tercatat >= total tagihan Kasir.
- **Kasir wajib memilih jenis pelanggan** (Retail / Korporat / Mitra) saat membuat resi; tidak ada pilihan awal lagi.
- Patokan surat jalan balik adalah tanda "Surat jalan kembali" yang diisi Kasir di resi.

### Antrean permintaan Finance (belum dibangun, urutan usulan)
1. Surat jalan balik dan BAST: hitung berapa yang seharusnya kembali (dari tanda Kasir) vs yang diserahkan ke Finance per tanggal surat jalan; Bu Fira (Finance) mencocokkan detailnya.
2. Pengeluaran lebih detail (kategori, bukti, penerima, cabang, periode) di /app/pengeluaran.
3. Inventaris kantor di akun Keuangan Cabang (daftar aset, kondisi, penanggung jawab, nilai).
4. PDF KPI dan performa penggunaan bulanan dan tahunan.
5. Laporan pajak: laba rugi, pengeluaran, faktur pajak.

## Perbaikan unduh gambar Bukti Serah Terima (22 Des 2026)
- Gambar/PDF terpotong di kanan karena margin tengah dokumen ikut tersalin ke gambar dan tata letak HP (tabel bergulir) terpakai. Kini saat unduh, dokumen dipaksa selebar kertas (794 px), tanpa margin, dengan tata letak penuh (kelas `dok-tangkap`). Berlaku untuk semua dokumen yang memakai unduh gambar.
- Tombol "Unduh PDF" kini menghasilkan PDF sungguhan (A4, satu halaman, tanpa pustaka tambahan); "Unduh Gambar" tetap menghasilkan PNG. Keduanya memakai penangkapan selebar kertas yang sama.

## Migrasi 203: Cek SJ balik dan BAST untuk Finance (22 Des 2026)
- Halaman `/app/keuangan/cek-sj` (Finance, Owner, Super Admin): per tanggal resi, jumlah SJ wajib kembali (patokan = pilihan Kasir) dibanding yang sudah diterima MV dan sudah diserahkan ke Finance; jumlah resi terkirim dibanding lembar BAST bertanda tangan yang sudah difoto. Di bawahnya daftar resi yang belum cocok. RPC `finance_sj_bast_rekap`.
- Tanggal yang dipakai: tanggal resi dibuat (WITA). Belum ada filter cabang di halaman (RPC sudah mendukung).

## Migrasi 204: Pengeluaran lebih detail (22 Des 2026)
- Tiap catatan pengeluaran kini bisa memuat: dibayar ke siapa (wajib untuk sewa, upah bongkar muat, servis, pelabuhan), nomor nota/faktur, cara bayar (tunai/transfer/kasbon), PPN di dalam jumlah, dan acuan (plat kendaraan, resi, manifest). Halaman punya filter kategori dan kartu total PPN (bahan laporan pajak berikutnya).
- Belum ada: ubah catatan (hanya batal dengan alasan), unduh Excel/PDF pengeluaran, dan foto nota yang bisa dibuka dari daftar.

## Migrasi 205: Inventaris kantor (22 Des 2026)
- Halaman `/app/inventaris`: Admin Keuangan Cabang mencatat barang kantor (kode otomatis INV-CABANG-0001, kategori, jumlah, kondisi, letak, penanggung jawab, nomor seri/plat, tanggal dan harga beli). Finance Pusat, Pemilik, Super Admin melihat semua cabang. Tidak ada hapus: barang "dilepas" (dijual, rusak berat, hilang, dihibahkan) dengan keterangan, tetap tersimpan.
- Belum ada: foto barang, penyusutan nilai, stok opname berkala, unduh Excel.

## Laporan KPI bulanan dan tahunan, PDF (22 Des 2026)
- Halaman `/app/laporan/kpi` (Finance, Owner, Super Admin): pilih bulan (6 bulan terakhir) atau tahun; tabel indikator (resi, barang sampai, lama kirim, batal, bermasalah, omzet, uang masuk, piutang, komisi, jemputan, klaim) dibanding periode sebelumnya, ditambah per bulan (tahunan), per cabang, dan rute terbanyak. Memakai RPC `owner_report` yang sudah ada, tanpa migrasi.
- Tombol "Unduh PDF" membuat PDF A4 di browser; dokumen panjang dipotong per halaman (potongan bisa jatuh di tengah baris tabel). Utang: PDF berbasis gambar (teks tidak bisa disalin) dan belum ada KPI per karyawan atau target.

## Migrasi 206: Laporan pajak (22 Des 2026)
- Halaman `/app/keuangan/pajak` (Finance, Owner, Super Admin), bulanan atau tahunan, unduh PDF atau cetak: ringkasan PPN (keluaran dari tagihan Kasir atau invoice Finance, masukan dari kolom PPN pengeluaran, estimasi kurang/lebih bayar), laba rugi ringkas (pendapatan di luar PPN dikurangi HPP, biaya manifest, pengeluaran cabang), daftar PPN keluaran dan masukan. RPC `finance_pajak_rekap`.
- Batas: estimasi, bukan faktur pajak resmi; NPWP pelanggan (terenkripsi) tidak dicetak; belum ada ekspor CSV format e-Faktur/Coretax, PPh final/badan, atau PPN dibebaskan per jenis layanan. PPN masukan hanya dari pengeluaran yang kolom PPN-nya diisi.

## Prinsip gerai: satu akun Kasir (MITRA_POS) mengelola semua di gerainya (arahan pemilik, 22 Des 2026)
- Di tiap kota/area (mis. Ambon) ada gerai resmi Kamil Logistik atau gerai mitra. Satu akun gerai (peran Kasir, MITRA_POS) harus bisa menjalankan SEMUA pekerjaan gerai itu, terhubung dengan proses cabang dan pusat: buat resi, timbang dan terima barang yang tiba, bongkar manifest, bayar tujuan, tutup kas, pengeluaran, inventaris, serah ke penerima.
- Kondisi kode saat ini (dari matriks peran): Kasir BELUM punya halaman/RPC untuk terima barang tiba (`/app/terima`, `/app/timbang`, `/app/gudang`, `/app/stok`), bongkar manifest (`manifest_scan_unload`, `manifest_finish_unload`: hanya HUB_MANAGER/WAREHOUSE/DEPO), bayar tujuan (`bayar_tujuan_*`: FINANCE_CABANG), pengeluaran dan inventaris (FINANCE_CABANG). Fitur tersebut kini terbagi ke peran cabang (Kepala Gudang, Admin Keuangan Cabang, PIC depo).
- Sudah dikerjakan (migrasi 208 dan 209, halaman dan menu Pusat Kasir): Kasir gerai kini bisa bayar tujuan, pengeluaran, inventaris, serta di gerai tujuan: bongkar manifest, selesaikan selisih/koli ditemukan, penempatan dan QC, dan stok gerai. Semua dibatasi ke cabang/gerai sendiri lewat `my_branch()`. Peran cabang tidak dicabut.
- Sengaja BELUM dibuka untuk Kasir: penimbangan resmi di gudang asal (`measure_*`, `timbang_kelompok_resi`, halaman Pindai/Timbang/terima). Berat tagih tetap dari gudang asal (aturan 158/192), Kasir hanya memperbaiki lewat `kasir_ubah_timbang_koli`. Perlu keputusan pemilik bila gerai TANPA Kepala Gudang harus menimbang sendiri di asal.

## Manifest tujuan fleksibel (permintaan pemilik, 22 Des 2026, migrasi 210)
- Resi bisa masuk manifest bila tujuannya sama, bila manifest menuju hub transit kota tujuan resi (lewat Makassar; kota akhir tetap di `final_dest_id`), atau bila manifest langsung menuju kota akhir resi yang tadinya lewat hub.
- Rute asli resi disimpan di `extra.rutaAsal` dan dipulihkan bila resi dikeluarkan dari manifest (`manifest_remove`) atau manifest dihapus (`manifest_cancel`). Daftar kandidat (`manifest_candidates`) mengikuti aturan yang sama. Pengelompokan otomatis (`manifest_otomatis`) dan kartu "Siap dimuat" masih per tujuan resi apa adanya.
- Tes: `db/test/manifest_fleksibel.sql`.

## Jalur barang lewat Makassar ke vendor PKS, dikendalikan MV (pertanyaan pemilik, 22 Des 2026, migrasi 211)
- Alur yang dicocokkan dan diuji (`db/test/jalur_vendor_hub.sql`): Kasir asal buat resi ke kota Sulawesi (mis. Gorontalo) → manifest ke Makassar (hub, migrasi 210) → tiba dan dibongkar di Makassar → Kasir atau Kepala Gudang Makassar "Teruskan" ke kota akhir → MV Makassar menambah leg ke vendor PKS (`mv_alloc_add_leg`) → MV serahkan surat jalan ke vendor (`mv_sj_serah`) → status Berangkat/Tiba → MV selesaikan dengan foto penerima (`mv_selesai_terima`, resi Diterima) → SJ balik muncul otomatis dan diterima MV (`mv_sj_receive`).
- Celah yang ditemukan dan diperbaiki: MV tidak bisa mengunggah foto lembar BAST bertanda tangan (hanya Kasir asal dan Kepala Gudang), padahal MV yang menerima BAST dari vendor, sehingga rekap Cek SJ dan BAST Finance menganggapnya belum ada. Migrasi 211 mengizinkan MV (cabang yang memegang alokasi resi) mengunggah dan melihat lembar; tombolnya di Pantau mitra untuk resi tahap Tiba dan SJ kembali.
- Belum: dokumen BAST cetak (`pod_dokumen`) tetap tidak dibuka untuk MV (berisi nomor HP lengkap); MV hanya mengunggah foto lembar yang dicetak Kasir.

## BAST untuk pelanggan tidak disensor (arahan pemilik, 22 Des 2026)
- Dokumen Bukti Serah Terima (BAST) yang diserahkan ke pelanggan menampilkan nama dan nomor WhatsApp pengirim dan penerima LENGKAP (tanpa topeng). Ini mengecualikan aturan "data pelanggan cetak tersamar" hanya untuk halaman `/app/resi/[id]/serah-terima`; label resi dan dokumen lain tetap tersamar. Berlaku juga pada PDF dan gambar hasil unduh.

## COD, tugas driver, PPN di BAST, merek dokumen (arahan pemilik, 22 Des 2026, migrasi 212 dan 213)
- COD tidak lagi khusus Sulawesi Selatan: boleh ke tujuan yang diantar armada Kamil sendiri. Kolom `branches_partners.armada_sendiri` (bawaan: semua HUB true, mitra false); pemilik mengubahnya lewat `owner_set_armada_sendiri` (belum ada tombol di layar, utang kecil). Tujuan yang diantar vendor mitra tetap ditolak. Sulawesi Selatan tetap boleh.
- Kepala Operasional kini bisa menugaskan driver ke manifest yang masih OPEN (sebelumnya hanya yang sudah disegel, sehingga manifest Jakarta tidak muncul di papan).
- Baris PPN di BAST dan invoice tidak lagi bisa disembunyikan oleh kotak "Rincian lengkap" bila PPN benar-benar dikenakan.
- Semua dokumen cetak memuat situs kamillogistik.com dan slogan di kop dan penutup (`KopDok`, `FootDok`); label menambahkan situs di kepala.

## Manifest tanpa isi dua kali, timbang banyak resi (permintaan pemilik, 22 Des 2026, migrasi 214)
- Buat manifest: bila jadwal kapal dipilih, kolom nama kapal, perkiraan berangkat, dan tiba disembunyikan karena otomatis mengikuti jadwal. Tanpa jadwal, ketiganya boleh kosong (tiba dihitung otomatis).
- Timbang banyak resi: halaman `/app/timbang/banyak`. Petugas gudang memilih resi yang beratnya sama, mengisi berat/ukuran sekali, memotret sekali. Semua koli belum ditimbang di resi terpilih tercatat, resi lengkap otomatis "Sudah ditimbang", dan foto disimpan satu kali (`timbang_foto_bersama`) lalu dirujuk dari tiap resi. Maksimal 200 resi sekali simpan; semua-atau-tidak sama sekali.

## Landing profil, QR, dan penyesuaian (23 Des 2026)
- Landing profil: tabel `landing_profil`, halaman publik `/p/<nama>` (profil awal `/p/prastya`), generator di `/app/landing` (Super Admin dan Pemilik) dengan QR ke halaman dan ke 4 media sosial. Jabatan dan uraian profil awal bersifat umum; Super Admin perlu mengisi yang sebenarnya.
- Migrasi 216: tagihan Kasir dihitung ulang otomatis saat berat/ukuran koli diubah; Finance, Finance cabang, dan Kepala cabang boleh melihat manifest (hanya baca); Super Admin tanpa cabang mencatat pengeluaran/inventaris di cabang Jakarta.
- Belum dikerjakan: label 150x100 tanpa merek, gerai tanpa Kepala Gudang menimbang sendiri, sistem agen kecil/utama (fee 25% dan 10%), definisi laba usaha di laporan pajak.

## Branding & Profil Web (23 Des 2026, migrasi 217)
- Menu `/app/branding` (hanya Super Admin; Pemilik tidak): tab 1 Generator Profil Website (editor terbelah dengan pratinjau desktop/HP, tema, bagian aktif, cabang, kontak, sosial, foto dengan penentu posisi wajah, logo, simpan, publish, salin/unduh HTML), tab 2 Generator QR/Barcode (bio-link, profil, vCard, kustom, Code128; logo di tengah, koreksi galat tinggi, gaya hitam-putih atau teal-navy emas, unduh PNG/SVG).
- Halaman publik `/p/<nama>`, bio-link `/p/<nama>/bio`. Gaya landing ada di `lib/landingCss.ts` (satu sumber untuk halaman, pratinjau, ekspor). Warna navy/teal/emas khusus halaman ini atas permintaan pemilik.
- Nama owner mengikuti arahan terbaru: "Prasetya Adimakayasa, S.H." (pesan sebelumnya menulis "Prastya"); ubah di editor bila salah. Alamat cabang kosong sampai diisi; statistik bawaan bisa diubah.
- Label rinci 150x100 mm tanpa merek: `/app/resi/[id]/label-detail`.

## Gerai menimbang sendiri (23 Des 2026, migrasi 218)
- Kasir gerai yang cabangnya tidak punya Kepala Gudang atau staf gudang aktif boleh menimbang dan mengisi ukuran barang di asal (halaman Timbang, Timbang banyak resi, tombol di detail resi). Bila cabang punya Kepala Gudang aktif, Kasir ditolak; koreksi tetap lewat Ubah berat/ukuran. Penentu: `_gerai_tanpa_gudang()`.

## Perbaikan 219 (24 Des 2026)
- Migrasi 216 membuat `kasir_ubah_timbang_koli` error ("l is ambiguous") pada resi yang sudah punya tagihan Kasir. Diperbaiki di 219 dan kini ada tes (`kasir_ubah_timbang.sql`).
- Utang terbuka: sistem agen kecil/utama (fee 25%/10%) menunggu rancangan rekening; definisi laba usaha di laporan pajak menunggu keputusan pemilik; e2e penuh belum selesai di lingkungan ini.

## Fitur baru 24 Des 2026 (migrasi 220)
- **Umur piutang** (`/app/piutang`, Super Admin, Owner, Finance): sisa tagihan = total invoice dikurangi alokasi pembayaran yang tidak dibatalkan; jatuh tempo = `due_date` atau tanggal invoice + tempo. Kelompok: belum jatuh tempo, 1-7, 8-30, 31-60, lebih dari 60 hari.
- **Laba per cabang asal**: kunci `cabang` ditambahkan ke `profit_report`, tampil di `/app/laba-rugi`.
- **Pesan WhatsApp** (`/app/wa`): TANPA API WhatsApp. Sistem menyiapkan kalimat (kabar status dan pengingat bayar), petugas menekan Kirim (membuka wa.me dengan pesan terisi) lalu menandai terkirim. Tanpa pesan ganda (kunci unik jenis+kode). Utang: pengiriman otomatis penuh perlu penyedia API WhatsApp berbayar dan token; belum dibuat.
- **Posisi driver** (`/app/lokasi-driver`): hanya terkirim saat driver membuka Tugas Saya, menekan Bagikan lokasi, dan mengizinkan lokasi (tiap 60 detik). Bukan pelacakan latar belakang; tidak ada ETA otomatis dan belum tampil ke pelanggan.
- Portal pelanggan: tombol Pesan penjemputan baru.
- Sudah ada sebelumnya (tidak dibangun ulang): pelacakan publik dengan garis waktu, foto bukti terima, dan perkiraan tiba; klaim dengan usulan dan persetujuan ganti rugi; catatan aktivitas (`/app/catatan`); portal pelanggan.

## Kendaraan dan alat berat: tagih per UNIT (24 Des 2026, migrasi 221)
- Arahan pemilik: kendaraan dan alat berat dihargai per unit, tanpa berat, ukuran, atau volume. Kasir mengisi harga per unit di kartu "Tagih per unit" pada detail resi (resi sudah di gudang asal, belum masuk manifest). Jumlah unit = jumlah barang pada resi. Tagihan = unit x harga + biaya lain (+ PPN 1,1% bila dipilih).
- Tidak ada langkah timbang: `resi_set_tagihan_unit` memberi berat 0 pada barang sebagai penanda selesai, memajukan status ke Sudah diproses, dan menandai `extra.jenisBarang = 'UNIT'`. Finance menerbitkan invoice dengan satuan UNIT (`invoice_issue`).
- Label rinci menulis "Ditagih per unit" untuk resi seperti ini. Jenis unit (motor, truk, ekskavator) belum dicatat terpisah; isi nama unit di kolom isi barang resi.
- Ditunda atas permintaan pemilik: aturan singgah di hub tujuan saat Kasir menginput resi (contoh Jakarta ke Bulukumba lewat Makassar) dan kewajiban foto terima plus cek surat jalan kembali oleh MV. Perlu analisis terpisah.

## Harga per unit di form Buat resi (25 Des 2026, migrasi 222)
- Untuk Kendaraan dan Alat berat, Kasir mengisi "Harga per unit" langsung di form Buat resi (plus opsi PPN 1,1%). Setelah resi dibuat, tagihan per unit otomatis tersimpan (`resi_set_tagihan_unit`), biaya lain-lain ikut masuk. Kartu "Tagih per unit" di detail resi tetap ada untuk mengoreksi.
- Perbaikan galat produksi: halaman Serah terima gagal dibuka (TypeError toLocaleString) pada resi tagihan per unit karena kunci `ongkos` tidak tersimpan. Migrasi 222 mengisi data lama dan memperbaiki fungsinya; halaman kini mengenal satuan unit.

## Unduh PDF dan gambar di semua dokumen serah terima (25 Des 2026)
- `PrintButton` kini menampilkan Cetak, **Unduh PDF** (A4, dokumen panjang terbagi per halaman), Unduh gambar (PNG), dan Unduh Excel. Berlaku untuk Berita Acara Bongkar, Tanda Terima MV, POD, Surat Jalan, dan Manifest. Bukti Serah Terima per resi sudah punya PDF dan gambar sendiri.
- Uji: mesin `lib/unduhDok.ts` dijalankan di Chromium pada dokumen contoh (PDF 2 halaman dan PNG terbentuk). Belum diuji di halaman produksi dengan login.

## Resi kendaraan dan alat berat: kartu tagihan berbasis berat dihapus (25 Des 2026)
- Untuk resi yang punya data kendaraan atau alat berat (atau sudah bertanda tagihan per unit), kartu "Tagihan dari timbang gudang" tidak tampil lagi; yang ada hanya kartu "Tagih per unit". Peringatan "tagihan basi" di sisi Finance tidak berlaku untuk tagihan per unit.

## Unduh PDF dan gambar di Bukti Serah Terima versi HP (25 Des 2026)
- Di HP, bilah atas disembunyikan sehingga tombol Unduh PDF dan Unduh Gambar tidak terlihat. Bilah bawah kini berisi empat tombol (Unduh PDF, Unduh Gambar, Salin WA, Cetak Serah Terima) dalam dua baris.

## Keputusan pemilik 26 Des 2026
- **Fee agen kecil dan agen utama:** dihitung dari **laba bersih**, dibayar **bulanan**. (Aturan 25% dan 10% dan rumus laba bersih per agen masih perlu dirinci sebelum dibangun.)
- **Laba usaha (laporan pajak):** pendapatan resi lunas dikurangi HPP dan pengeluaran operasional.
- **Singgah di hub (arahan awal, belum dibangun):** cabang utama Jakarta, Surabaya, Makassar. Barang ke Indonesia timur biasanya dikirim dulu ke Makassar lalu disortir sesuai tujuan. Bila muatan FCL (satu kontainer penuh), boleh langsung ke tujuan akhir (contoh Morowali). Saat sortir di Makassar, petugas memilih per barang: armada Kamil (driver penutup laporan terima) atau mitra vendor MV (divisi MV cabang tujuan menutup laporan dan memastikan surat jalan kembali).
- **Tes e2e penuh:** dikerjakan paling akhir. **Uji lokasi driver dengan HP petugas:** dianalisis bersama belakangan.
- **Koreksi peran:** semua peran dianalisis dulu, pemilik menjawab pertanyaan semuanya sekaligus (lihat docs/PERTANYAAN-PER-PERAN.md).

## Jawaban pemilik soal singgah di hub (26 Des 2026, belum dibangun)
- **Harga:** satu harga final untuk pelanggan, ditetapkan Kasir sejak awal (contoh Jakarta ke Bulukumba). Biaya ruas lanjutan dicatat sebagai biaya perusahaan. Tambahan ke pelanggan hanya bila ada kondisi khusus di belakang.
- **FCL langsung ke tujuan:** ditentukan Kasir saat membuat resi.
- **Alarm gudang transit:** barang yang menunggu di Makassar (atau gudang transit lain) harus diberi peringatan setelah 3 sampai 5 hari. Usulan rincian: kuning mulai hari ke-3, merah mulai hari ke-5.

## Sortir di hub transit (dibangun 27 Des 2026, migrasi 224)
- Di gudang hub, halaman **Sortir tujuan akhir** (`/app/sortir`; Kepala Gudang dan Kasir): centang resi, lalu pilih **Antar: armada Kamil** (pilih driver; driver menutup dengan foto dan tanda tangan) atau **Serahkan ke divisi MV**. Nomor resi tidak berubah. Salah pilih bisa dibatalkan selama barang belum diterima dan MV belum memilih vendor.
- MV cabang hub mengerjakan antrean **Kiriman dari sortir** (`/app/mv/sortir`): pilih vendor, HPP bila darat, serahkan surat jalan, selesai dengan foto penerima. Surat jalan kembali mengikuti alur SJ yang sudah ada.
- **Barang tertahan:** kuning 3 sampai 4 hari, merah mulai 5 hari, tampil di Sortir, Beranda gudang, dan beranda MV. Dihitung sejak tiba di hub, berhenti setelah vendor berangkat atau driver membawa.
- **FCL:** Kasir mencentang di Buat resi; resi tidak dibelokkan ke hub.
- Belum ada: biaya per ruas tidak ditagihkan terpisah ke pelanggan (ongkos resi sudah final); HPP ruas dicatat MV sebagai biaya perusahaan.

## Jawaban pemilik: Kasir dan Kepala Gudang (Des 2026)
- **Perangkat:** lapangan (Kasir, gudang) memakai HP; Finance, HRD, Owner, Super Admin memakai komputer.
- **Menu bawah Kasir:** Resi, Manifest, Kapal, Tutup kas, Bayar tujuan, Lainnya (Driver, Cari, Riwayat ada di Lainnya). Tutup kas dan Bayar tujuan diberi penjelasan di halamannya.
- **Centang wajib packing kayu dan asuransi:** tetap dipertahankan.
- **Menu bawah Kepala Gudang:** Beranda, Stok, Timbang, Pindai, Sortir, Gudang. Kapal dan Arus dihapus; bongkar manifest ada di menu Gudang.
- **Timbang:** berat dari timbangan fisik, diisi manual. Banyak koli diisi per kelompok. Uji ukur kamera dihapus.
- **Stok:** Kepala Gudang langsung melihat barang yang sudah ditimbang dan siap diproses lanjut.
- **Sortir:** Kepala Gudang yang memilih armada Kamil atau MV (migrasi 225). Darat langsung dari Jakarta ke Kalimantan: vendor diatur MV.
- **Kendala tersering:** barang rusak atau cacat saat diterima gudang, dijemput driver, atau diserahkan ke Manajer Operasional. Hasil QC **Rusak** wajib disertai foto di gudang asal dan tujuan (migrasi 226). Jemput driver dan serah ke Manajer Operasional belum diwajibkan.
- **Formulir Buat resi:** isian tidak hilang bila server menolak; nomor WhatsApp dan jumlah rincian diperiksa sebelum lanjut; skema layanan dua kolom; isian jarang dipakai (biaya lain-lain, kode PT, barang berbahaya) dilipat.

## Keamanan pelacakan publik (migrasi 248, 28 Des 2026)

- Nomor resi berurutan, jadi halaman lacak tanpa login hanya menampilkan data minimal: nama penerima disamarkan (juga di database) dan foto serah terima baru terbuka setelah 4 angka terakhir nomor HP pengirim atau penerima cocok (salah 5 kali per resi dikunci 15 menit; berlaku juga untuk penilaian).
- Situs membatasi 100 pencarian resi per 15 menit per alamat IP. Panggilan langsung ke database tidak ikut batas ini.
- Celah pustaka `npm audit` (zod, exceljs, postcss) belum dinaikkan: jalur yang bercelah tidak dipakai aplikasi. Tinjau saat pindah ke Next 16.

## Kabar kendala ke Kepala Cabang (migrasi 249)

- Setiap kendala yang dibuka memunculkan banner di akun Kepala Cabang asal dan tujuan (diperiksa tiap 30 detik, getar di HP) dan menambah angka lonceng; hilang saat kendala selesai. Hanya bekerja saat aplikasi terbuka; kirim WhatsApp otomatis butuh layanan berbayar.

## Permintaan pemilik yang belum dibangun (dikumpulkan 28 Des 2026)

- Pemilik: ringkasan harian WhatsApp yang terkirim otomatis (sekarang manual).
- Marketing: sumber prospek dipakai sebagai tautan pencarian manual (tidak menyalin data otomatis dari media); penawaran disusun dari contoh teks, bukan AI.
- Ditunda atas permintaan pemilik: CS/Sales, target dan komisi marketing, rekrutmen dan gaji (HRD), menu Konten lanjutan.
- Belum jelas (pemilik ragu): halaman Penjualan dan Udara pada akun MV.
- Keputusan 28 Des 2026 (migrasi 250): Driver hanya melihat resi baru yang perlu dijemput (belum ditugaskan atau ditugaskan kepadanya), bukan resi antar-sendiri.
- Skrip `e2e/flow.cjs` dan `e2e/skenario.cjs` tertinggal dari tampilan baru dan penutupan COD; perlu diperbarui. `e2e/pentest.cjs` sudah diperbarui.

## Performa (28 Des 2026)
- Gaya aplikasi petugas memakai `body.di-app`, bukan `body:has(.appshell)` (816 aturan). Sebelumnya tiap perubahan kecil di layar memicu hitung ulang gaya seluruh halaman. Jangan menambah aturan `body:has(...)` baru untuk aplikasi.
- Utang: `globals.css` masih besar (sekitar 360 KB jadi, 72 KB terkompresi) karena lapisan tema lama yang tertimpa tema baru; hanya sekitar 2% yang benar-benar tidak terpakai.

## Lima permintaan pemilik dan uji 1.000 resi (29 Des 2026)

- **Armada sendiri:** tombol per mitra di halaman Mitra (migrasi 251).
- **Kotak notifikasi:** tabel `notif_app` (terpisah dari antrean WhatsApp `notifications`), tampil di "Tugas saya"; dibaca hanya oleh pemiliknya, dibersihkan setelah 90 hari (migrasi 252).
- **Coretax XML:** kode transaksi 05, tarif 1,1%, satu faktur per resi ber-PPN yang NPWP dan alamat pajaknya lengkap (migrasi 253). **Belum diverifikasi** dengan templat resmi DJP; wajib dicocokkan konsultan pajak sebelum dipakai.
- **Tanpa sinyal:** resi baru disimpan di HP lalu dikirim sendiri (`/api/resi`, anti-ganda lewat `ref`); kode pindai disimpan untuk diperiksa lagi. Hanya berlaku bila halaman sudah terbuka, karena `/app` sengaja tidak disimpan service worker.
- **Omzet:** sumber tagihan = faktur tidak batal ditambah resi berharga Kasir yang belum berfaktur (`_tagihan_semua`, migrasi 254). Berlaku untuk Laporan Pemilik, kartu penjualan, serta omzet dan komisi marketing.
- **Cetak:** aturan sembunyikan-semua hanya berlaku pada halaman label dan dokumen. Dokumen sangat panjang diarahkan ke "Simpan sebagai PDF" peramban.
- **Uji 1.000 resi:** `e2e/uji-1000.sql` (hanya database lokal baru).

Utang terbuka:
- (Selesai, migrasi 255) Satu resi kini bisa dipecah per koli ke beberapa manifest.
- Daftar "Resi belum ditagih" dibatasi 200 baris, sehingga angkanya bisa lebih kecil dari kenyataan.
- `e2e/skenario.cjs` berhenti saat memilih wilayah (skrip uji perlu disesuaikan).

## Pecah resi per koli (migrasi 255, 29 Des 2026; disetujui pemilik)
- Tetap satu resi, satu tagihan, label koli tidak berubah. Yang memecah: Kasir saat menyusun manifest (jumlah koli atau pindai per koli), PIC Depo saat kontainer penuh.
- Status resi = koli yang paling tertinggal. Barang diserahkan ke penerima hanya setelah semua koli tiba. Aturan kunci belum lunas tetap per resi.
- Semua bagian satu tujuan dan satu jalur. Kontainer dan curah boleh berbeda.
- Pendapatan per manifest dan laporan laba membagi menurut berat koli, dan kini ikut tagihan Kasir.
- Teknis: hanya resi bertanda `extra.pecah` yang diperlakukan berbeda. Daftar resi per manifest memakai `_resi_di()`, bukan `shipments.manifest_id` saja. Fungsi manifest baru harus mengikuti ini.
- Terbatas: daftar stok gudang dan manifest otomatis belum menampilkan sisa koli resi pecahan (terlihat di daftar "Resi siap dimuat" Kasir).

## Ringkasan keuangan dan tagihan Kasir (migrasi 256, 29 Des 2026)
- Ringkasan Keuangan, umur piutang, dashboard Pemilik, Kepala Cabang, Kepala Gudang, dan ringkasan harian membaca faktur dan tagihan Kasir (`_tagihan_semua`); uang masuk dihitung sekali (`_uang_masuk`).
- Tagihan Kasir tidak punya jatuh tempo: dihitung "belum jatuh tempo", tidak pernah "telat". Ubah bila pemilik menetapkan batas waktu.
- Belum: daftar di halaman Tagihan masih faktur saja; batas kredit pelanggan PKS tetap dihitung dari faktur.
| Halaman rute prioritas SEO | Tiga halaman (Jakarta–Makassar, Surabaya–Ternate, Bandung–Makassar). Tanpa angka karangan; rincian di docs/SEO-KAMILLOGISTIK.md. |

## Login saat koneksi ke server lambat
- Panggilan login dibatasi 8 detik, pemeriksaan sesi 10 detik (`lib/supabase/tenggat.ts`, `middleware.ts`). Pengguna melihat "Koneksi sedang lambat" dengan tombol coba lagi, tetap dalam keadaan masuk.
- Gangguan jaringan tidak dihitung sebagai sandi salah, dan aplikasi Driver tidak menganggapnya "belum masuk".
- Panggilan data biasa sengaja tidak dibatasi, supaya penyimpanan yang sudah masuk tidak terlihat gagal lalu diulang.

## Kontrak sewa daring (`/kontrak/<tautan rahasia>`)
- Dibuka tanpa akun. Tiga tautan: pengelola (ubah isi, saksi), pemilik, penyewa. Isi dan data pribadi hanya di basis data (tabel `kontrak`), bukan di repositori.
- Mengubah isi membatalkan semua tanda tangan. Tanda tangan lama disimpan dengan tanda batal.
- Tanda tangan di layar bukan tanda tangan elektronik tersertifikasi dan tidak memakai e-meterai.

## Kota tujuan tanpa cabang atau mitra (31 Des 2026)
- Alur: barang masuk gudang asal, ditimbang, manifest disegel, Kepala Operasional menugaskan Driver, Driver hanya memuat ke kapal (tombol "Sudah dimuat ke kapal", tugasnya selesai). Vendor mengambil di pelabuhan tujuan tanpa akun aplikasi; Divisi MV cabang asal mencatat pengambilan, kabar perjalanan, HPP, lalu selesai dengan foto penerima. Halaman: `/app/mv/pelabuhan`.
- Data: `branches_partners.tanpa_gerai` (migrasi 259), 20 kota di Kalimantan, Sumatera, Bali, NTB, NTT. Belum ada tarif; harga ditentukan Kasir dan tidak tampil di kalkulator publik.
- Resi yang singgah di hub (dari gerai) diteruskan lewat Sortir lalu "Serahkan ke divisi MV" seperti biasa.
