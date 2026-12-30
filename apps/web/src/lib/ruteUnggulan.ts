import type { Faq } from "@kamil/core";

/**
 * Halaman rute prioritas (target kampanye SEO). Teksnya unik per rute.
 * Tidak ada angka tarif atau lama kirim di sini: angka hanya datang dari data rute atau daftar harga di aplikasi.
 * Begitu Pemilik menambah tarif rute, harga otomatis tampil di halamannya.
 */
export type RuteUnggulan = {
  slug: string; asal: string; tujuan: string; h1: string; judul: string; desk: string; intro: string; jemput: string; faq: Faq[];
};

export const RUTE_UNGGULAN: RuteUnggulan[] = [
  {
    slug: "ekspedisi-jakarta-makassar", asal: "Jakarta", tujuan: "Makassar",
    h1: "Ekspedisi Jakarta Makassar Terpercaya: Kargo Laut & Udara",
    judul: "Ekspedisi Jakarta Makassar: Kargo Laut | Kamil Logistik",
    desk: "Kirim barang Jakarta ke Makassar lewat kargo laut atau udara: eceran, kontainer, curah, hingga kendaraan. Cek tarif, jadwal, dan lacak resi online.",
    intro: "Rute Jakarta ke Makassar menghubungkan gudang kami di Pancoran (Jakarta Selatan) dengan gudang di Tamalanrea (Makassar). Barang bisa diambil di pelabuhan tujuan atau diantar sampai alamat.",
    jemput: "Barang bisa diantar ke gudang Jakarta, atau dijemput kurir sesuai kesepakatan.",
    faq: [
      { q: "Berapa lama pengiriman Jakarta ke Makassar?", a: "Lama kirim mengikuti jadwal kapal dan jenis layanan yang dipilih. Perkiraan hari ditampilkan di tabel tarif halaman ini, dan jadwal terbaru bisa ditanyakan lewat WhatsApp." },
      { q: "Barang apa saja yang bisa dikirim ke Makassar?", a: "Paket dan barang dagangan, pindahan rumah, bahan bangunan, alat kesehatan, motor, mobil, sampai alat berat. Barang cair, mudah pecah, atau berbahaya perlu dikonfirmasi lebih dulu." },
      { q: "Bagaimana cara memesan pengiriman Jakarta Makassar?", a: "Hubungi kami lewat WhatsApp dengan menyebut jenis barang, perkiraan berat atau ukuran, dan alamat. Barang lalu diantar atau dijemput, ditimbang di gudang, dan Anda mendapat nomor resi." },
    ],
  },
  {
    slug: "ekspedisi-surabaya-ternate", asal: "Surabaya", tujuan: "Ternate",
    h1: "Ekspedisi Surabaya Ternate: Kargo Laut ke Maluku Utara",
    judul: "Ekspedisi Surabaya Ternate: Kargo Laut | Kamil Logistik",
    desk: "Pengiriman barang Surabaya ke Ternate lewat kargo laut: eceran, kontainer, curah, barang proyek, dan kendaraan. Lihat tarif per kg dan hitung ongkirnya.",
    intro: "Kiriman dari Surabaya ke Ternate diterima di kantor cabang kami di kawasan Perak, dekat pelabuhan Tanjung Perak, lalu diteruskan lewat laut ke Maluku Utara. Jalur dan jadwal dikonfirmasi tim kami sebelum barang diterima.",
    jemput: "Barang bisa diantar ke kantor Surabaya di Perak Utara. Penjemputan dikonfirmasi lewat WhatsApp.",
    faq: [
      { q: "Berapa lama pengiriman Surabaya ke Ternate?", a: "Bergantung jadwal kapal menuju Maluku Utara dan jenis muatan. Tim kami memberi perkiraan waktu sebelum barang dikirim." },
      { q: "Apakah bisa kirim bahan bangunan atau barang proyek ke Ternate?", a: "Bisa ditanyakan untuk bahan bangunan, barang proyek, dan muatan jumlah besar, baik eceran maupun satu kontainer. Sebutkan jenis, ukuran, dan jumlahnya agar pilihan muatnya tepat." },
      { q: "Bagaimana cara memesan pengiriman ke Ternate?", a: "Kirim pesan WhatsApp berisi jenis barang, perkiraan berat atau ukuran, dan alamat penerima di Ternate. Setelah tarif disepakati, barang diterima, ditimbang, dan diberi nomor resi." },
    ],
  },
  {
    slug: "kargo-bandung-makassar", asal: "Bandung", tujuan: "Makassar",
    h1: "Kargo Bandung Makassar: Kirim Barang Partai & Kontainer",
    judul: "Kargo Bandung Makassar: Kirim Barang | Kamil Logistik",
    desk: "Kargo Bandung ke Makassar untuk barang dagangan, pindahan, proyek, dan kendaraan. Eceran atau satu kontainer. Lihat tarif per kg dan hitung ongkirnya.",
    intro: "Kiriman dari Bandung ke Makassar diangkut lewat darat menuju pelabuhan, lalu lewat laut ke Makassar dan diterima gudang kami di Tamalanrea. Cara penjemputan di Bandung disepakati per kiriman.",
    jemput: "Titik dan biaya jemput di Bandung dikonfirmasi lewat WhatsApp sebelum barang diambil.",
    faq: [
      { q: "Berapa lama kargo Bandung ke Makassar?", a: "Waktunya terdiri dari perjalanan darat dari Bandung ke pelabuhan dan pelayaran ke Makassar. Perkiraan diberikan tim kami sesuai jadwal kapal saat Anda memesan." },
      { q: "Apakah barang dijemput di Bandung?", a: "Penjemputan di Bandung disepakati lebih dulu lewat WhatsApp, termasuk titik jemput dan biayanya." },
      { q: "Barang apa yang cocok dikirim lewat kargo Bandung Makassar?", a: "Barang dagangan seperti tekstil dan stok toko, pindahan rumah, barang proyek, dan kendaraan. Untuk barang cair, mudah pecah, atau berbahaya, tanyakan dulu." },
    ],
  },
];

export const ruteUnggulan = (slug: string) => RUTE_UNGGULAN.find((r) => r.slug === slug);

/** Nama halaman lama/otomatis yang dialihkan ke nama halaman prioritas, supaya satu rute hanya punya satu alamat. */
export const ALIAS_RUTE: Record<string, string> = { "ekspedisi-bandung-makassar": "kargo-bandung-makassar" };

export const JENIS_MUATAN = [
  { t: "Eceran (LCL)", d: "Barang tidak sampai satu kontainer digabung dengan kiriman lain. Dihitung per kilo atau per meter kubik." },
  { t: "Satu kontainer (FCL)", d: "Kontainer khusus untuk barang Anda, cocok untuk partai besar, pindahan, dan barang proyek." },
  { t: "Curah", d: "Muatan lepas dalam jumlah besar, dihitung per tonase sesuai kesepakatan." },
  { t: "Proyek dan kendaraan", d: "Motor, mobil, alat berat, dan material proyek. Tarif per unit atau sesuai ukuran." },
];
