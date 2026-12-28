/** Pemeriksa SEO dan penyusun draf artikel. Murni fungsi teks, dipakai di formulir Konten. */
export type IsiArtikel = { judul: string; judulSeo: string; ringkasan: string; isi: string; kata: string; faq: string; adaFoto: boolean };
export type Cek = { ok: boolean; teks: string; bobot: number };

export const faqDari = (s: string): [string, string][] =>
  s.split("\n").map((b) => b.split("|")).filter((x) => x.length >= 2 && x[0]!.trim() && x.slice(1).join("|").trim()).slice(0, 8).map((x) => [x[0]!.trim(), x.slice(1).join("|").trim()]);
export const faqKe = (f?: [string, string][] | null) => (f ?? []).map(([t, j]) => `${t} | ${j}`).join("\n");

const polos = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").toLowerCase();

export function periksa(a: IsiArtikel, lain: string[] = []): { nilai: number; daftar: Cek[] } {
  const kata = a.kata.trim().toLowerCase(), isi = polos(a.isi), judul = (a.judulSeo.trim() || a.judul.trim());
  const jumlah = isi.split(/\s+/).filter((w) => /[a-z0-9]/.test(w)).length;
  const sub = a.isi.split("\n").filter((b) => b.startsWith("## "));
  const d: Cek[] = [
    { bobot: 10, ok: !!kata, teks: "Kata kunci utama diisi (yang diketik calon pelanggan di Google)" },
    { bobot: 15, ok: !!kata && judul.toLowerCase().includes(kata), teks: "Judul memuat kata kunci" },
    { bobot: 10, ok: judul.length >= 30 && judul.length <= 60, teks: `Judul pencarian 30 sampai 60 huruf (sekarang ${judul.length})` },
    { bobot: 10, ok: a.ringkasan.trim().length >= 110 && a.ringkasan.trim().length <= 160, teks: `Ringkasan 110 sampai 160 huruf (sekarang ${a.ringkasan.trim().length})` },
    { bobot: 10, ok: !!kata && isi.slice(0, 300).includes(kata), teks: "Kata kunci muncul di paragraf pembuka" },
    { bobot: 10, ok: jumlah >= 300, teks: `Isi paling sedikit 300 kata (sekarang ${jumlah})` },
    { bobot: 10, ok: sub.length >= 2, teks: "Ada minimal 2 subjudul (##)" },
    { bobot: 10, ok: /\]\(\/[^)]*\)/.test(a.isi), teks: "Ada tautan ke halaman kami, contoh [cek ongkir](/ongkir)" },
    { bobot: 5, ok: a.adaFoto, teks: "Ada foto asli" },
    { bobot: 5, ok: faqDari(a.faq).length >= 2, teks: "Ada minimal 2 tanya jawab" },
    { bobot: 5, ok: !/\[[^\]]*\](?!\()/.test(a.isi + a.judul + a.ringkasan), teks: "Tidak ada bagian [isi di sini] yang tertinggal" },
  ];
  if (kata && lain.some((k) => k.trim().toLowerCase() === kata)) d.push({ bobot: 10, ok: false, teks: "Kata kunci ini sudah dipakai artikel lain; keduanya akan saling bersaing" });
  const total = d.reduce((n, c) => n + c.bobot, 0);
  return { nilai: Math.round((100 * d.reduce((n, c) => n + (c.ok ? c.bobot : 0), 0)) / total), daftar: d };
}

export type BahanRute = { slug: string; asal: string; tujuan: string; catatan: string | null; opsi: { nama: string; harga: string; minimal: number | null; hari: string | null }[] };
export type BahanLayanan = { slug: string; judul: string; ringkas: string; daftar: string[]; tips: string[] };
export type Draf = { judul: string; judulSeo: string; ringkasan: string; kata: string; isi: string; faq: string };
export const JENIS_DRAF = [["rute", "Rute dan tarif"], ["layanan", "Layanan"], ["packing", "Tips packing"], ["kabar", "Pengumuman jadwal"]] as const;

const potong = (s: string, n: number) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n - 1)));
const CARA = "## Cara mengirim\n1. Hubungi kami lewat WhatsApp dan sebutkan barang, asal, serta tujuan.\n2. Barang diantar atau dijemput, lalu ditimbang dan difoto.\n3. Anda menerima nomor resi.\n4. Pantau posisi barang di [halaman cek resi](/lacak) tanpa perlu masuk.";

/** `v` mengganti susunan kalimat supaya draf berikutnya tidak sama. Angka hanya dari data tarif yang berlaku. */
export function susunDraf(jenis: string, v: number, r?: BahanRute, l?: BahanLayanan): Draf | null {
  const pilih = <T,>(x: T[]) => x[v % x.length]!;
  if (jenis === "rute" && r) {
    const kata = `ekspedisi ${r.asal} ${r.tujuan}`.toLowerCase(), K = `Ekspedisi ${r.asal} ${r.tujuan}`;
    const o = r.opsi[0];
    return {
      kata, judul: pilih([`${K}: Tarif, Lama Kirim, dan Cara Pesan`, `${K}: Panduan Kirim Barang Terbaru`, `${K}: Berapa Biayanya?`]),
      judulSeo: potong(pilih([`${K}: Tarif dan Lama Kirim`, `${K} Terbaru, Cek Tarifnya`]), 60),
      ringkasan: potong(`Info ${kata} dari Kamil Logistik: pilihan layanan, perkiraan tarif, lama pengiriman, dan cara memesan lewat WhatsApp.`, 160),
      isi: [
        `${pilih([`Sedang mencari ${kata}?`, `Butuh ${kata} untuk usaha atau keperluan pribadi?`, `Banyak pelanggan menanyakan ${kata}.`])} Kamil Logistik Express mengirim barang dari ${r.asal} ke ${r.tujuan}. Di bawah ini pilihan layanan dan perkiraan biayanya.`,
        `## Tarif ${r.asal} ke ${r.tujuan}\n${r.opsi.map((p) => `- ${p.nama}: ${p.harga}${p.minimal ? `, minimal ${p.minimal} kg` : ""}${p.hari ? `, sekitar ${p.hari} hari` : ""}`).join("\n")}`,
        `Harga di atas perkiraan. Biaya pasti dihitung setelah barang ditimbang di gudang. ${r.catatan ? `${r.catatan}. ` : ""}Lihat juga [rincian rute ${r.asal} ke ${r.tujuan}](/${r.slug}) atau [hitung ongkir sendiri](/ongkir).`,
        "## Berat asli atau berat volume\nUntuk barang ringan tetapi besar, yang dipakai bisa berat volume. Ukur panjang, lebar, dan tinggi kemasan lalu coba di [kalkulator berat volume](/alat/berat-volumetrik).",
        "## Persiapan barang\nPakai kardus atau peti yang kuat, isi rongga kosong agar barang tidak bergeser, dan tulis nama serta kota tujuan di tiap koli. Beri tahu kami bila barang mudah pecah, berisi cairan, atau bernilai tinggi. Baca [cara packing untuk cargo laut](/panduan/cara-packing-barang-cargo-laut).",
        CARA,
      ].join("\n\n"),
      faq: [o ? `Berapa tarif ${r.asal} ke ${r.tujuan}? | ${o.nama} ${o.harga}. Biaya pasti dihitung setelah barang ditimbang.` : "", o?.hari ? `Berapa lama pengiriman ${r.asal} ke ${r.tujuan}? | Sekitar ${o.hari} hari, tergantung layanan dan jadwal keberangkatan.` : "", "Bagaimana cara melacak kiriman? | Masukkan nomor resi di halaman cek resi."].filter(Boolean).join("\n"),
    };
  }
  if (jenis === "layanan" && l) {
    const kata = l.judul.replace(/^Pengiriman /i, "").toLowerCase();
    return {
      kata, judul: pilih([`${l.judul}: Untuk Barang Apa dan Cara Pesannya`, `Mengenal ${l.judul} di Kamil Logistik`]), judulSeo: potong(`Jasa ${kata}: Jenis Barang dan Cara Pesan`, 60),
      ringkasan: potong(`Penjelasan ${kata} di Kamil Logistik: barang yang dilayani, hal yang perlu disiapkan, dan cara memesan lewat WhatsApp.`, 160),
      isi: [`${pilih([`Memilih ${kata} yang tepat menghemat biaya dan waktu.`, `Apakah ${kata} cocok untuk kiriman Anda?`])} ${l.ringkas}`,
        `## Yang kami layani\n${l.daftar.map((x) => `- ${x}`).join("\n")}`, `## Tips sebelum mengirim\n${l.tips.map((x) => `- ${x}`).join("\n")}`,
        `Selengkapnya ada di [halaman ${l.judul}](/layanan/${l.slug}). Untuk perkiraan biaya, buka [hitung ongkir](/ongkir) atau [daftar rute](/ekspedisi).`, CARA].join("\n\n"),
      faq: `Barang apa yang bisa dikirim? | ${l.daftar.slice(0, 3).join(", ")}, dan lainnya. Tanyakan dulu bila ragu.\nBagaimana cara mendapat harga? | Sebutkan barang, berat, ukuran, asal, dan tujuan lewat WhatsApp.`,
    };
  }
  if (jenis === "packing") return {
    kata: "cara packing barang cargo", judul: pilih(["Cara Packing Barang Cargo agar Aman Sampai Tujuan", "Cara Packing Barang Cargo: Langkah Mudah di Rumah"]), judulSeo: "Cara Packing Barang Cargo agar Tidak Rusak",
    ringkasan: "Cara packing barang cargo yang aman: memilih kardus atau peti, mengisi rongga, menutup rapat, dan memberi label sebelum barang dikirim.",
    isi: ["Cara packing barang cargo menentukan apakah barang tiba utuh. Selama perjalanan barang diangkat, ditumpuk, dan dipindahkan beberapa kali.",
      "## Pilih kemasan\n- Barang ringan: kardus tebal yang masih baru.\n- Barang berat atau mudah pecah: peti atau rangka kayu.\n- Cairan: wadah tertutup rapat, dibungkus plastik, posisi tegak.",
      "## Isi rongga dan tutup rapat\nGunakan plastik gelembung, busa, atau kertas remas agar barang tidak bergeser. Lakban semua sambungan, bukan hanya bagian tengah.",
      "## Beri label\nTulis nama penerima, nomor WhatsApp, dan kota tujuan pada tiap koli. Tandai 'mudah pecah' atau 'jangan dibalik' bila perlu.",
      "## Sebelum diserahkan\nFoto isi dan kemasan, lalu catat jumlah koli. Baca juga [panduan packing untuk cargo laut](/panduan/cara-packing-barang-cargo-laut) dan [hitung berat volume](/alat/berat-volumetrik).", CARA].join("\n\n"),
    faq: "Apakah wajib packing kayu? | Tergantung barang. Barang mudah pecah atau berat sebaiknya memakai rangka kayu.\nApakah kardus bekas boleh dipakai? | Boleh bila masih kaku dan label lama ditutup.",
  };
  if (jenis === "kabar") return {
    kata: "jadwal pengiriman kamil logistik", judul: "Jadwal Pengiriman Kamil Logistik [bulan dan tahun]", judulSeo: "Jadwal Pengiriman Kamil Logistik [bulan]",
    ringkasan: "Jadwal pengiriman Kamil Logistik untuk [periode]: keberangkatan, batas penyerahan barang di gudang, dan perubahan yang perlu diketahui.",
    isi: ["Berikut jadwal pengiriman Kamil Logistik untuk [periode].", "## Keberangkatan\n- [asal] ke [tujuan]: berangkat [tanggal], batas barang masuk [tanggal].", "## Hal yang perlu diperhatikan\n[tulis perubahan, libur, atau cuaca]", "Lihat [jadwal terbaru](/jadwal) dan [cek resi](/lacak). Untuk memesan, hubungi kami lewat WhatsApp."].join("\n\n"),
    faq: "",
  };
  return null;
}
