/** Kelompok fitur per peran. Tiap kelompok menjadi satu tombol di menu bawah (HP) dan satu bagian bertajuk di menu samping (komputer). */
export type Aksi = { t: string; href: string };
/** mode: "halaman" (bawaan), "laci" (panel kaca dari bawah dengan pilihan cepat), atau "kartu" (kartu kaca ringkasan di tengah layar). */
export type PusatItem = { href: string; icon: string; t: string; d: string; mode?: "laci" | "kartu"; aksi?: Aksi[] };
/** `tab` kosong berarti kelompok tidak punya tombol bawah (hanya muncul di menu samping). */
export type PusatGrup = { slug: string; tab: string; judul: string; ket: string; icon: string; items: PusatItem[] };

/** Menu yang punya pilihan cepat: sentuhan membuka laci kaca dari bawah, dengan tombol "Buka halaman penuh" ke halaman aslinya. Semua tautan adalah halaman dan filter yang sudah ada. */
const LACI: Record<string, { mode: "laci" | "kartu"; aksi?: Aksi[] }> = {
  "/app/manifest": { mode: "laci", aksi: [{ t: "Sedang diisi", href: "/app/manifest?s=OPEN" }, { t: "Siap berangkat", href: "/app/manifest?s=SEALED" }, { t: "Di perjalanan", href: "/app/manifest?s=IN_TRANSIT" }, { t: "Sudah tiba", href: "/app/manifest?s=ARRIVED" }, { t: "Selesai", href: "/app/manifest?s=UNLOADED" }] },
  "/app/mv": { mode: "laci", aksi: [{ t: "Alokasi dan HPP", href: "/app/mv/alokasi" }, { t: "Kota tanpa cabang", href: "/app/mv/pelabuhan" }, { t: "Pantau mitra", href: "/app/mv/mitra" }, { t: "Pantau darat", href: "/app/mv/tracking?m=DARAT" }, { t: "Pantau laut", href: "/app/mv/tracking?m=LAUT" }, { t: "Pantau udara", href: "/app/mv/tracking?m=UDARA" }, { t: "Kiriman vendor", href: "/app/mv/kiriman" }, { t: "SJ balik", href: "/app/mv/sj" }, { t: "Penjualan per cabang", href: "/app/mv/penjualan" }] },
  "/app/tindak-lanjut": { mode: "laci", aksi: [{ t: "Belum dijemput", href: "/app/tindak-lanjut?k=JEMPUT" }, { t: "Belum diantar ke gudang", href: "/app/tindak-lanjut?k=ANTAR" }, { t: "Di gudang tujuan, belum diantar", href: "/app/tindak-lanjut?k=TIBA" }, { t: "Sedang diantar terlalu lama", href: "/app/tindak-lanjut?k=KURIR" }, { t: "Barang bermasalah", href: "/app/tindak-lanjut?k=MASALAH" }, { t: "Tagihan jatuh tempo", href: "/app/tindak-lanjut?k=TAGIHAN" }] },
  "/app/klaim": { mode: "laci", aksi: [{ t: "Baru", href: "/app/klaim?s=BARU" }, { t: "Diproses", href: "/app/klaim?s=DIPROSES" }, { t: "Menunggu bukti", href: "/app/klaim?s=MENUNGGU_BUKTI" }, { t: "Disetujui", href: "/app/klaim?s=DISETUJUI" }, { t: "Sudah dibayar", href: "/app/klaim?s=DIBAYAR" }, { t: "Selesai", href: "/app/klaim?s=SELESAI" }, { t: "Ditolak", href: "/app/klaim?s=DITOLAK" }] },
  "/app/kendala": { mode: "laci", aksi: [{ t: "Terbuka", href: "/app/kendala" }, { t: "Selesai", href: "/app/kendala?s=selesai" }] },
  "/app/ringkasan": { mode: "kartu" },
};
const G = (slug: string, tab: string, judul: string, ket: string, icon: string, items: PusatItem[]): PusatGrup => ({ slug, tab, judul, ket, icon, items: items.map((i) => ({ ...i, ...(LACI[i.href] ?? {}) })) });
const AKUN = G("akun", "", "Akun saya", "Data diri, kata sandi, dan bantuan.", "user", [{ href: "/app/akun", icon: "user", t: "Akun dan panduan", d: "Profil, ganti kata sandi, panduan penggunaan, dan keluar." }]);
const CARI: PusatItem = { href: "/app/cari", icon: "search", t: "Cari resi", d: "Ketik nomor resi atau nama pengirim dan penerima." };
const HAPUS: PusatItem = { href: "/app/hapus-resi", icon: "trash", t: "Hapus resi", d: "Khusus Super Admin: bersihkan data contoh. Kasir cukup membatalkan resi." };
const DIHUBUNGI: PusatItem = { href: "/app/tindak-lanjut", icon: "chat", t: "Perlu dihubungi", d: "Pelanggan yang menunggu kabar: belum dijemput, belum diantar, atau tagihan jatuh tempo." };
const DARIDEPO: PusatItem = { href: "/app/dari-depo", icon: "down", t: "Barang dari depo", d: "Catatan barang yang datang langsung ke depo. Ambil, buat resi, dan hubungkan." };
const PESANAN: PusatItem = { href: "/app/sales/pesanan", icon: "plus", t: "Pesanan ke Kasir", d: "Catat data pelanggan (nama, alamat, HP, jumlah koli). Langsung masuk antrean Kasir cabang Anda." };
const ONGKIR: PusatItem = { href: "/ongkir", icon: "calc", t: "Hitung ongkir", d: "Kalkulator estimasi ongkir untuk menjawab pelanggan. Harga resi tetap ditentukan Kasir." };
const KLAIM: PusatItem = { href: "/app/klaim", icon: "shield", t: "Klaim dan keluhan", d: "Laporan barang rusak, hilang, atau keluhan layanan beserta usulan penyelesaiannya." };
const KENDALA: PusatItem = { href: "/app/kendala", icon: "alert", t: "Kendala pengiriman", d: "Salah sortir, barang rusak, gagal kirim, retur, dan barang ditahan." };
const TERLAMBAT: PusatItem = { href: "/app/terlambat", icon: "clock", t: "Resi terlambat", d: "Resi yang masih di jalan padahal perkiraan tiba manifestnya sudah lewat. Kabari penerima lebih awal." };
const KAPAL: PusatItem = { href: "/app/kapal", icon: "ship", t: "Kapal", d: "Tiap kapal beserta manifest yang terikat padanya, jadwal berangkat dan tiba, dan manifest yang belum dipilihkan kapal." };
const MANIFEST: PusatItem = { href: "/app/manifest", icon: "layers", t: "Manifest muatan", d: "Daftar muatan satu kontainer: siapkan, segel, serahkan, dan bongkar." };
const TARIFKEND: PusatItem = { href: "/app/tarif-kendaraan", icon: "truck", t: "Tarif kendaraan", d: "Harga per unit kendaraan dan alat berat per rute. Jadi harga awal saat Kasir membuat resi." };
const WA_ITEM: PusatItem = { href: "/app/wa", icon: "send", t: "Pesan WhatsApp pelanggan", d: "Kabar status resi dan pengingat bayar yang sudah disiapkan. Tekan Kirim, lalu tandai terkirim." };
const LOKASI: PusatItem = { href: "/app/lokasi-driver", icon: "pin", t: "Posisi driver", d: "Lokasi terakhir driver yang sedang bertugas." };
const TIMBANG: PusatItem = { href: "/app/timbang", icon: "scale", t: "Timbang barang", d: "Pindai barcode tiap barang, isi berat dan ukurannya." };
const ARUS: PusatItem = { href: "/app/arus", icon: "ship", t: "Barang masuk dan keluar", d: "Pisahkan barang yang masuk, ada di sini, keluar, dan selesai di cabang Anda." };
const PENGELUARAN_CABANG: PusatItem = { href: "/app/pengeluaran", icon: "cash", t: "Pengeluaran cabang", d: "Catat bensin, upah, listrik, dan pengeluaran lain cabang. Langsung terlihat oleh Finance Pusat." };
const INVENTARIS: PusatItem = { href: "/app/inventaris", icon: "layers", t: "Inventaris kantor", d: "Catat barang kantor cabang: komputer, printer, kendaraan, perabot, kondisi dan penanggung jawabnya." };
const KAS: PusatItem = { href: "/app/kas", icon: "lock", t: "Tutup kas", d: "Hitung uang tunai, tutup kas harian, dan kirim ke Finance Pusat untuk dicocokkan." };
const BAYARTUJ: PusatItem = { href: "/app/bayar-tujuan", icon: "check", t: "Bayar tujuan", d: "Tandai Sudah Bayar untuk barang retail yang tiba di cabang Anda sebelum diserahkan ke penerima." };
const GUDANG: PusatItem = { href: "/app/gudang", icon: "layers", t: "Penempatan dan QC", d: "Tempatkan resi ke Gudang 1 atau 2, lalu periksa kondisi barang." };
const SORTIR: PusatItem = { href: "/app/sortir", icon: "flip", t: "Sortir tujuan akhir", d: "Di gudang hub: pilih resi lalu antar dengan armada Kamil atau serahkan ke divisi MV. Ada tanda barang tertahan." };
const SORTIR_MV: PusatItem = { href: "/app/mv/sortir", icon: "flip", t: "Kiriman dari sortir", d: "Resi yang diserahkan gudang hub ke MV: pilih vendor, serahkan surat jalan, dan selesaikan dengan foto penerima." };

export const PERAN_PUSAT = ["MITRA_POS", "DEPO", "HUB_MANAGER", "DRIVER", "CONTAINER_DRIVER", "CS_SALES", "FINANCE", "FINANCE_CABANG", "HRD", "MV", "MV_MASTER", "SUPER_ADMIN", "OWNER"];

/** Daftar halaman Pemilik dan Super Admin. */
const KELOLA: Record<string, PusatItem> = Object.fromEntries([
  { href: "/app/keputusan", icon: "alert", t: "Perlu keputusan hari ini", d: "Piutang lewat tempo, kendala, klaim, resi mengendap, dan hal lain yang menunggu perhatian Anda dalam satu layar." },
  { href: "/app/laporan-cabang", icon: "file", t: "Laporan Kepala Cabang", d: "Laporan harian dan bulanan yang dikirim tiap cabang." },
  { href: "/app/laporan-shift", icon: "list", t: "Laporan shift gudang", d: "Angka harian tiap gudang: resi baru, diterima, dimuat, sampai. Masuk otomatis tiap malam." },
  { href: "/app/ringkasan", icon: "sparkle", t: "Ringkasan harian", d: "Resi baru, terkirim, uang masuk, masalah, dan kinerja tiap mitra. Bisa dibagikan ke WhatsApp." },
  { href: "/app/semua", icon: "list", t: "Semua resi", d: "Daftar seluruh resi dengan pencarian dan saringan status." },
  { href: "/app/peta", icon: "pin", t: "Peta pantauan", d: "Posisi muatan antar kota, muatan yang terlambat, dan kota yang tertahan." },
  MANIFEST,
  PENGELUARAN_CABANG,
  INVENTARIS,
  { href: "/app/keuangan/cek-sj", icon: "file", t: "Cek SJ balik dan BAST", d: "Cocokkan surat jalan wajib kembali (patokan Kasir) dengan yang sudah di Finance, dan BAST yang sudah difoto, per tanggal." },
  { href: "/app/keuangan/pajak", icon: "file", t: "Laporan pajak", d: "PPN keluaran dan masukan, laba rugi ringkas, bulanan atau tahunan, bisa diunduh PDF." },
  { href: "/app/laporan/kpi", icon: "chart", t: "Laporan KPI dan performa", d: "Angka kerja dan keuangan per bulan atau tahun dibanding periode sebelumnya, unduh PDF." },
  KAPAL,
  { href: "/app/mv", icon: "truck", t: "Divisi MV", d: "Alokasi pengiriman keluar, HPP, pemantauan, dan dokumen tiap divisi." },
  DIHUBUNGI, KENDALA, TERLAMBAT, KLAIM,
  { href: "/app/keuangan", icon: "cash", t: "Keuangan", d: "Uang masuk, piutang, umur piutang, dan riwayat pembayaran." },
  { href: "/app/keuangan/pelanggan", icon: "building", t: "Tempo pelanggan", d: "Tempo tiap pelanggan, titik mulai hitungnya, NPWP, dan potongan PPh 23." },
  { href: "/app/keuangan/belum-ditagih", icon: "file", t: "Resi belum ditagih", d: "Resi dari Kasir yang belum punya invoice. Buat invoice, retail bayar sebelum diantar, rekanan tempo setelah hard copy." },
  { href: "/app/kas", icon: "lock", t: "Tutup kas cabang", d: "Penutupan kas harian tiap cabang: cocokkan dengan mutasi dan setoran, atau tandai selisih." },
  { href: "/app/bayar-tujuan", icon: "check", t: "Bayar tujuan", d: "Barang retail di cabang tujuan yang menunggu atau sudah ditandai Sudah Bayar." },
  { href: "/app/tagihan", icon: "file", t: "Semua tagihan", d: "Cari invoice, catat pembayaran, cetak, dan kirim ke pelanggan." },
  { href: "/app/laba-rugi", icon: "chart", t: "Laba rugi per resi", d: "Tagihan dikurangi HPP vendor semua leg dan biaya manifest, per resi, rute, moda, dan kapal." },
  { href: "/app/margin", icon: "tag", t: "Margin manifest dan rute", d: "Pendapatan dikurangi biaya kapal, armada, dan pelabuhan per manifest dan per rute." },
  { href: "/app/keuangan/komisi", icon: "bank", t: "Komisi mitra (gerai)", d: "Ongkir dan komisi tiap mitra pada periode yang dipilih." },
  { href: "/app/laporan", icon: "chart", t: "Laporan lengkap", d: "Omzet, piutang, rute, kinerja mitra, jemput dan klaim per periode. Unduh Excel untuk pembukuan." },
  { href: "/app/petugas", icon: "user", t: "Petugas", d: "Buat akun, ganti sandi, atau nonaktifkan driver, gudang, kasir, MV, dan lainnya." },
  { href: "/app/keuangan/input-absen", icon: "clock", t: "Input absensi", d: "Masukkan jam masuk dan pulang karyawan yang lupa absen, per cabang dan tanggal." },
  { href: "/app/keuangan/kehadiran", icon: "clock", t: "Rekap kehadiran", d: "Hadir, terlambat, tanpa absen pulang, dan di luar lokasi per cabang, langsung dari absensi karyawan." },
  { href: "/app/karyawan", icon: "user", t: "Karyawan dan absensi", d: "Data karyawan per cabang beserta kode dan PIN absen. Dikelola HRD." },
  { href: "/app/absen/qr", icon: "qr", t: "QR absensi", d: "Cetak QR khusus tiap cabang atau kantor. Karyawan scan, isi kode dan PIN, lalu selfie dengan kamera." },
  { href: "/app/absen/tinjau", icon: "camera", t: "Tinjau absen", d: "Absen yang ditandai sistem: QR cabang lain, di luar lokasi, atau lapangan. Bandingkan selfie dengan foto acuan wajah." },
  { href: "/app/pegawai", icon: "users", t: "Kepegawaian", d: "Dokumen dan masa berlakunya, shift, absensi, cuti dan izin, serta rekap kerja untuk penggajian." },
  { href: "/app/mitra", icon: "store", t: "Mitra dan cabang", d: "Daftarkan gerai mitra, gudang, rekanan, dan pelabuhan beserta komisinya." },
  { href: "/app/korporat", icon: "building", t: "Pelanggan korporat", d: "Perusahaan langganan: tempo bayar, batas kredit, tarif khusus, dan rekap tagihan." },
  { href: "/app/calon-mitra", icon: "send", t: "Calon mitra", d: "Pendaftar mitra dari website: hubungi, survei, dan catat statusnya." },
  { href: "/app/rekrutmen", icon: "eye", t: "Dashboard rekrutmen", d: "Pelamar masuk, alur seleksi, waktu respon, dan buka tutup lowongan per posisi." },
  { href: "/app/lamaran", icon: "copy", t: "Lamaran kerja", d: "Pelamar dari halaman karir: baca CV, hubungi lewat WhatsApp, dan catat statusnya." },
  { href: "/app/rute-hub", icon: "ship", t: "Hub transit", d: "Atur cabang mana yang wajib singgah di hub (misalnya Makassar) dan mana yang langsung." },
  { href: "/app/tarif", icon: "calc", t: "Tarif dan rute", d: "Ubah harga, minimal berat, dan jadwal. Website langsung memakai harga baru." },
  { href: "/app/harga-publik", icon: "tag", t: "Harga publik", d: "Daftar harga per kota sebagai acuan estimasi di kalkulator ongkir pelanggan (harga resi tetap ditentukan Kasir). Ubah tarif, minimal, estimasi, atau tambah kota." },
  { href: "/app/tarif/riwayat", icon: "clock", t: "Riwayat harga", d: "Siapa mengubah harga, kapan, dari berapa ke berapa." },
  { href: "/app/branding", icon: "qr", t: "Branding & Profil Web", d: "Generator profil website (landing page) dengan pratinjau langsung, serta generator QR Code dan Barcode untuk media sosial, kartu nama digital, dan tautan kustom. Hanya Super Admin." },
  { href: "/app/konten", icon: "image", t: "Konten website", d: "Unggah dan atur foto dokumentasi dan testimoni yang tampil di beranda." },
  { href: "/app/pengaturan", icon: "sliders", t: "Pengaturan dan rekening", d: "Data perusahaan dan rekening bank yang tampil di invoice." },
  { href: "/app/pemakaian", icon: "chart", t: "Pemakaian halaman", d: "Halaman mana yang paling sering dibuka tiap peran, untuk memutuskan fitur yang dipertahankan atau dibuang." },
  { href: "/app/catatan", icon: "list", t: "Catatan aktivitas", d: "Siapa mengubah apa dan kapan: akun, tarif, lamaran, konten." },
  { href: "/app/marketing/laporan", icon: "users", t: "Laporan marketing", d: "Resi, omzet, dan capaian target tiap sales marketing." },
  { href: "/app/sj-driver", icon: "file", t: "Surat jalan Driver", d: "Gabungan beberapa manifest untuk satu kendaraan, lengkap dengan QR dan status diterima." },
  WA_ITEM, LOKASI, CARI, HAPUS, TARIFKEND,
].map((i) => [i.href, i]));
const K = (...h: string[]) => h.map((x) => KELOLA[x]!).filter(Boolean);
/** Halaman yang hanya boleh diubah Super Admin; Pemilik hanya memantau. */
const HANYA_ADMIN = ["/app/mitra", "/app/petugas", "/app/pengaturan", "/app/korporat", "/app/calon-mitra", "/app/rekrutmen", "/app/lamaran", "/app/konten", "/app/branding", "/app/hapus-resi"];

function grupPusatAsli(role: string): { judul: string; sapa: string; grup: PusatGrup[] } {
  switch (role) {
    case "SUPER_ADMIN": case "OWNER": {
      const grup = [
        G("operasional", "Operasi", "Operasional harian", "Pantau muatan, pelanggan, dan masalah.", "truck", K("/app/keputusan", "/app/ringkasan", "/app/laporan-cabang", "/app/laporan-shift", "/app/peta", "/app/semua", "/app/manifest", "/app/sj-driver", "/app/kapal", "/app/mv", "/app/tindak-lanjut", "/app/kendala", "/app/terlambat", "/app/jemput", "/app/klaim", "/app/wa", "/app/lokasi-driver", "/app/cari")),
        G("uang", "Uang", "Uang dan laporan", "Pemasukan, piutang, margin, dan komisi.", "cash", K("/app/keuangan", "/app/keuangan/belum-ditagih", "/app/keuangan/pelanggan", "/app/tagihan", "/app/kas", "/app/bayar-tujuan", "/app/laba-rugi", "/app/margin", "/app/marketing/laporan", "/app/keuangan/komisi", "/app/laporan", "/app/laporan/kpi", "/app/keuangan/pajak", "/app/keuangan/cek-sj", "/app/pengeluaran", "/app/inventaris")),
        G("orang", "Orang", "Petugas dan pegawai", "Akun petugas, karyawan, absensi, dan kepegawaian.", "users", K("/app/petugas", "/app/karyawan", "/app/pegawai", "/app/keuangan/kehadiran", "/app/absen/tinjau")),
        G("mitra", "Mitra", "Mitra, pelanggan, dan rekrutmen", "Gerai mitra, pelanggan korporat, calon mitra, dan lamaran kerja.", "store", K("/app/mitra", "/app/korporat", "/app/calon-mitra", "/app/lamaran")),
        G("harga", "Harga", "Harga dan rute", "Tarif master Kasir, harga publik, riwayat perubahan, dan hub transit.", "tag", K("/app/tarif", "/app/tarif-kendaraan", "/app/harga-publik", "/app/tarif/riwayat", "/app/rute-hub")),
        G("sistem", "Sistem", "Website dan sistem", "Konten website, pengaturan, catatan aktivitas, dan pembersihan data.", "sliders", K("/app/branding", "/app/konten", "/app/pengaturan", "/app/catatan", "/app/pemakaian", "/app/hapus-resi")),
        AKUN,
      ].map((g) => (role === "OWNER" ? { ...g, items: g.items.filter((i) => !HANYA_ADMIN.includes(i.href)) } : g)).filter((g) => g.items.length > 0);
      return { judul: "Kelola bisnis", sapa: "Semua pengaturan dikelompokkan menurut pekerjaannya. Setiap perubahan tercatat permanen.", grup };
    }
    case "MITRA_POS": return { judul: "Pusat Kasir", sapa: "Semua alat Kasir, dikelompokkan menurut pekerjaannya.", grup: [
      G("lain", "Lainnya", "Pelanggan, kas, dan masalah", "Hubungi pelanggan, tutup kas harian, kendala resi cabang Anda, barang dari depo, dan arus barang cabang.", "grid", [{ href: "/app/dari-driver", icon: "truck", t: "Barang dari driver", d: "Catatan barang yang dijemput driver (DTP). Buat resi dari sini." }, { href: "/app/log", icon: "clock", t: "Riwayat", d: "Jejak pekerjaan dan resi yang Anda catat." }, WA_ITEM, { ...TIMBANG, d: "Khusus gerai tanpa Kepala Gudang: Kasir menimbang dan mengisi ukuran barang di asal." }, DIHUBUNGI, CARI, KAS, KENDALA, DARIDEPO, ARUS]),
      G("tiba", "Barang tiba", "Gerai tujuan", "Bongkar manifest yang tiba di gerai Anda (lewat Manifest), tempatkan dan periksa barangnya, dan lihat stok gerai.", "layers", [MANIFEST, GUDANG, { href: "/app/stok", icon: "layers", t: "Stok gerai", d: "Barang yang masuk dan keluar dari gerai Anda hari ini." }]),
      G("uang", "Uang gerai", "Bayar tujuan, pengeluaran, inventaris", "Validasi pembayaran barang yang tiba di gerai Anda, catat pengeluaran gerai, dan inventaris kantor.", "cash", [BAYARTUJ, PENGELUARAN_CABANG, INVENTARIS]), AKUN] };
    case "FINANCE_CABANG": return { judul: "Pusat Keuangan Cabang", sapa: "Pengeluaran dan aset cabang.", grup: [
      G("uang", "", "Catatan cabang", "Catat pengeluaran dan aset cabang. Langsung terlihat oleh Finance Pusat.", "cash", [PENGELUARAN_CABANG, INVENTARIS]), AKUN] };
    case "DEPO": return { judul: "Pusat Depo", sapa: "Validasi fisik barang di kontainer, manifest, dan depo. Resi dibuat Kasir.", grup: [
      G("lain", "", "Alat bantu depo", "Cari resi. Kendala dilaporkan dari kartu resi.", "grid", [CARI]), AKUN] };
    case "HUB_MANAGER": return { judul: "Pusat Gudang", sapa: "Timbang, penempatan, sortir, dan kendala di gudang cabang Anda.", grup: [
      G("gudang", "Gudang", "Barang di gudang", "Isi berat barang, tempatkan, sortir, bongkar kiriman tiba, dan tangani kendala.", "layers", [TIMBANG, GUDANG, SORTIR, { ...MANIFEST, t: "Bongkar kiriman tiba", d: "Manifest yang tiba di gudang Anda: bongkar dan terima barangnya." }, KENDALA, CARI]), AKUN] };
    case "DRIVER": return { judul: "Pusat Driver", sapa: "Tugas jemput dan antar Anda.", grup: [
      AKUN] };
    case "CONTAINER_DRIVER": return { judul: "Pusat Sopir", sapa: "Muatan yang Anda bawa.", grup: [
      AKUN] };
    case "CS_SALES": return { judul: "Pusat Layanan Pelanggan", sapa: "Pelanggan, pesanan, dan keluhan.", grup: [
      G("layanan", "Layanan", "Pelanggan", "Pesanan ke Kasir, hubungi, hitung ongkir, dan cari resi.", "users", [PESANAN, DIHUBUNGI, ONGKIR, WA_ITEM, LOKASI, CARI]), AKUN] };
    case "FINANCE": return { judul: "Pusat Keuangan", sapa: "Uang masuk, tagihan, biaya, dan laporan.", grup: [
      G("dokumen", "", "Alat keuangan lainnya", "Komisi mitra, surat jalan balik dari MV, absensi, dan klaim.", "file", [TARIFKEND, WA_ITEM, KLAIM, KAPAL, { href: "/app/keuangan/belum-ditagih", icon: "file", t: "Resi belum ditagih", d: "Buat invoice dari resi Kasir. Retail bayar sebelum diantar, rekanan tempo setelah hard copy." }, { href: "/app/keuangan/input-absen", icon: "clock", t: "Input absensi", d: "Masukkan jam masuk dan pulang karyawan yang lupa absen, per cabang dan tanggal." }, { href: "/app/keuangan/komisi", icon: "bank", t: "Komisi mitra", d: "Ongkir dan komisi tiap mitra pada periode yang dipilih." }, { href: "/app/keuangan/sj", icon: "file", t: "SJ balik dari MV", d: "Surat jalan yang sudah diserahkan MV beserta tanda terimanya." }, { href: "/app/absen/qr", icon: "qr", t: "QR absensi", d: "Cetak QR resmi untuk semua cabang. Karyawan scan lalu isi kode dan PIN." }, { href: "/app/karyawan", icon: "user", t: "Data karyawan", d: "Daftar karyawan per cabang dan kode pegawai (dikelola HRD)." }, CARI]), AKUN] };
    case "HRD": return { judul: "Pusat HRD", sapa: "Rekrutmen dan kepegawaian.", grup: [
      G("pegawai", "Atur", "Kepegawaian", "Data dan jadwal pegawai.", "user", [{ href: "/app/karyawan", icon: "users", t: "Karyawan dan absensi", d: "Tambah karyawan per cabang, buat kode dan PIN absen, koreksi absen." }, { href: "/app/absen/qr", icon: "qr", t: "QR absensi", d: "Cetak QR khusus tiap cabang atau kantor." }, { href: "/app/absen/tinjau", icon: "camera", t: "Tinjau absen", d: "Absen yang ditandai: QR cabang lain, di luar lokasi, atau lapangan." }, { href: "/app/karyawan/cabang", icon: "sliders", t: "Pengaturan absen cabang", d: "Jam masuk, toleransi, dan radius lokasi tiap cabang." }, { href: "/app/keuangan/kehadiran", icon: "chart", t: "Rekap kehadiran", d: "Kehadiran per cabang yang juga terbaca Finance." }, { href: "/app/pegawai?t=daftar", icon: "user", t: "Daftar pegawai", d: "Pegawai aktif dan status absen hari ini." }, { href: "/app/pegawai?t=dokumen", icon: "file", t: "Dokumen pegawai", d: "SIM, KTP, dan kontrak beserta masa berlakunya." }, { href: "/app/pegawai?t=shift", icon: "clock", t: "Shift", d: "Atur shift pagi, siang, malam, atau libur." }, { href: "/app/pegawai?t=cuti", icon: "shield", t: "Cuti dan izin", d: "Setujui atau tolak pengajuan." }, { href: "/app/pegawai?t=rekap", icon: "chart", t: "Rekap kerja", d: "Rekap per tanggal untuk penggajian, unduh CSV." }]), AKUN] };
    case "MV": case "MV_MASTER": return { judul: "Pusat MV", sapa: "Vendor, penjualan, dan pencarian.", grup: [
      G("lain", "Lainnya", "Vendor dan penjualan", "Catatan vendor, manifest udara, dan angka penjualan.", "chart", [{ href: "/app/mv/pelabuhan", icon: "ship", t: "Kota tanpa cabang", d: "Kiriman yang diambil vendor di pelabuhan: kabar perjalanan sampai foto penerima." }, SORTIR_MV, MANIFEST, KAPAL, { href: "/app/mv/kiriman", icon: "image", t: "Foto vendor", d: "Foto dan laporan dari vendor lewat link khusus, tanpa akun." }, { href: "/app/mv/vendor", icon: "users", t: "Vendor", d: "Catat vendor dan rutenya. Vendor yang sudah dicatat tersimpan otomatis." }, { href: "/app/mv/udara", icon: "plane", t: "Manifest udara", d: "Unggah dan periksa manifest udara." }, { href: "/app/mv/penjualan", icon: "chart", t: "Penjualan per cabang", d: "Dikelompokkan per cabang dan moda, dengan saring cepat." }, CARI]), AKUN] };
    default: return { judul: "Pusat", sapa: "", grup: [AKUN] };
  }
}

/** Tombol bawah dari kelompok: satu tombol per kelompok yang punya label. `klaim` = halaman yang sudah punya tombol sendiri. */
/** MV Master hanya memantau: halaman yang mengubah data (kiriman vendor) tidak ditawarkan di menunya. */
const TERTUTUP_MASTER = ["/app/mv/kiriman"];
export function grupPusat(role: string): { judul: string; sapa: string; grup: PusatGrup[] } {
  const r = grupPusatAsli(role);
  if (role !== "MV_MASTER") return r;
  return { ...r, grup: r.grup.map((g) => ({ ...g, items: g.items.filter((i) => !TERTUTUP_MASTER.includes(i.href)) })).filter((g) => g.items.length > 0) };
}

export function tabsGrup(role: string, klaim: string[] = []) {
  const dipakai = new Set(klaim);
  return grupPusat(role).grup.filter((g) => g.tab).map((g) => {
    const also = g.items.map((i) => i.href.split("?")[0]!).filter((h) => !dipakai.has(h));
    also.forEach((h) => dipakai.add(h));
    return { href: `/app/pusat?g=${g.slug}`, label: g.tab, icon: g.icon, grup: g.slug, also };
  });
}

/** Strip tab dalam halaman: tiap topik Pemilik/Super Admin punya satu menu utama dan tab untuk halaman di dalamnya. */
/** Lima pilar menu Finance. Tiap pilar satu tombol di menu bawah; halaman di dalamnya jadi tab di atas halaman. */
export const PILAR_FINANCE: { slug: string; label: string; icon: string; tabs: { href: string; label: string }[] }[] = [
  { slug: "ringkasan", label: "Ringkasan", icon: "cash", tabs: [{ href: "/app/keuangan", label: "Ringkasan dan kas" }] },
  { slug: "pemasukan", label: "Pemasukan", icon: "down", tabs: [{ href: "/app/tagihan", label: "Tagihan dan piutang" }, { href: "/app/keuangan/belum-ditagih", label: "Belum ditagih" }, { href: "/app/keuangan/pelanggan", label: "Tempo pelanggan" }, { href: "/app/kas", label: "Tutup kas cabang" }] },
  { slug: "pengeluaran", label: "Pengeluaran", icon: "bank", tabs: [{ href: "/app/pengeluaran", label: "Pengeluaran cabang" }, { href: "/app/inventaris", label: "Inventaris kantor" }, { href: "/app/margin", label: "Biaya manifest dan margin" }, { href: "/app/keuangan/komisi", label: "Komisi mitra" }, { href: "/app/keuangan/input-absen", label: "Input absensi" }, { href: "/app/keuangan/kehadiran", label: "Rekap kehadiran" }] },
  { slug: "klaim", label: "Klaim", icon: "shield", tabs: [{ href: "/app/klaim", label: "Klaim ganti rugi" }] },
  { slug: "laporan", label: "Laporan", icon: "chart", tabs: [{ href: "/app/laporan", label: "Laporan lengkap" }, { href: "/app/laba-rugi", label: "Laba rugi per resi" }, { href: "/app/laporan/kpi", label: "KPI bulanan dan tahunan" }, { href: "/app/laporan-cabang", label: "Laporan Kepala Cabang" }, { href: "/app/keuangan/pajak", label: "Laporan pajak" }, { href: "/app/keuangan/cek-sj", label: "Cek SJ dan BAST" }, { href: "/app/marketing/laporan", label: "Laporan marketing" }] },
];

export function topikTab(role: string): { slug: string; judul: string; tabs: { href: string; label: string }[] }[] {
  if (role === "FINANCE") return PILAR_FINANCE.map((p) => ({ slug: p.slug, judul: p.label, tabs: p.tabs }));
  if (role !== "SUPER_ADMIN" && role !== "OWNER") return [];
  return grupPusat(role).grup.filter((g) => g.tab).map((g) => ({ slug: g.slug, judul: g.tab, tabs: g.items.filter((i) => i.href !== "/app/cari").map((i) => ({ href: i.href.split("?")[0]!, label: i.t })) }));
}
