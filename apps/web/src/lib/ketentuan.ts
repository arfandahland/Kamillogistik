// Ketentuan pengiriman berversi. Database hanya menyimpan nomor versi yang disetujui pelanggan (ketentuanVer);
// teksnya ada di sini supaya POD cetak tahun lalu tetap bisa dicetak ulang dengan teks yang berlaku saat itu.
// Mengubah klausul = tambah versi baru, jangan menimpa versi lama.
// DRAF: teks ini perlu ditinjau Pemilik dan penasihat hukum sebelum dipakai sebagai dasar sengketa.

export const KETENTUAN_AKTIF = 1;

// Batas ganti rugi bila barang TIDAK diasuransikan. Sengaja kosong: angka ini keputusan Pemilik, bukan karangan sistem.
// Isi mis. "maksimal 10 kali ongkos kirim" setelah ada keputusan, lalu naikkan KETENTUAN_AKTIF.
export const BATAS_GANTI_RUGI_TANPA_ASURANSI: string | null = null;

export type Ketentuan = { judul: string; klausul: { k: string; t: string }[] };

export const KETENTUAN: Record<number, Ketentuan> = {
  1: {
    judul: "Ketentuan Pengiriman Kamil Logistik Express",
    klausul: [
      { k: "Kebenaran isi barang", t: "Pengirim menyatakan isi, jumlah, dan nilai barang pada resi benar. Barang terlarang atau berbahaya tidak diterima. Kerugian akibat isi yang tidak sesuai dengan keterangan ditanggung pengirim." },
      { k: "Packing kayu", t: "Packing kayu sudah ditawarkan kepada pengirim, terutama untuk barang rapuh, berat, atau bernilai tinggi. Bila pengirim menolak atau memilih kemasan sendiri, kerusakan yang timbul karena kemasan tidak memadai (penyok, pecah, basah, lecet) menjadi risiko pengirim." },
      { k: "Asuransi", t: "Asuransi sudah ditawarkan kepada pengirim. Bila dipakai, penggantian mengikuti nilai barang yang dideklarasikan pada resi dan syarat polis. Bila ditolak, penggantian atas kehilangan atau kerusakan hanya sesuai kebijakan yang berlaku, bukan sebesar nilai barang." },
      { k: "Pemeriksaan saat diterima", t: "Penerima memeriksa kondisi barang di hadapan driver. Kondisi yang tidak baik dicatat pada kolom catatan POD sebelum ditandatangani. Penerima yang menandatangani tanpa catatan dianggap menerima barang dalam keadaan baik." },
      { k: "Jadwal dan estimasi", t: "Jadwal kapal dan perkiraan tiba bersifat estimasi dan dapat berubah karena cuaca, kondisi pelabuhan, atau keputusan pelayaran. Keterlambatan karena hal itu bukan kelalaian pengangkut." },
      { k: "Persetujuan", t: "Pengirim sudah diberi tahu pilihan packing kayu dan asuransi serta ketentuan di atas, dan pilihan yang tercantum pada dokumen ini adalah pilihan pengirim sendiri." },
    ],
  },
};

export function ketentuanVer(v: number | null | undefined): Ketentuan {
  return KETENTUAN[v ?? KETENTUAN_AKTIF] ?? (KETENTUAN[KETENTUAN_AKTIF] as Ketentuan);
}

export const LABEL_PACKING: Record<string, string> = {
  YA: "Pakai packing kayu",
  TOLAK: "Ditawarkan, DITOLAK pelanggan",
  TIDAK_PERLU: "Tidak diperlukan (barang tidak rapuh/berat)",
};
