/** Data dan pengaturan landing profil (halaman /p/[slug]). Dipakai halaman publik, pratinjau admin, dan ekspor HTML. */
export type Cabang = { kota: string; alamat?: string; jam?: string; maps?: string; kontak?: string };
export type Config = {
  slogan: string;
  kontak: { wa: string; email: string; web: string };
  tema: { glass: boolean; tilt: boolean; waves: boolean };
  bagian: { hero: boolean; cek: boolean; ongkir: boolean; statistik: boolean; layanan: boolean; cabang: boolean; owner: boolean; footer: boolean };
  statistik: { angka: string; label: string }[];
  cabang: Cabang[];
};
export type Landing = {
  id?: string; slug: string; nama: string; jabatan: string | null; ringkasan: string | null; bio: string | null;
  adaFoto: boolean; adaLogo: boolean; v?: number; sosial: Record<string, string>; tautan: { label: string; url: string }[]; config: Partial<Config>; aktif?: boolean;
};

export const KONFIG_AWAL: Config = {
  slogan: "★ BEST PRICE • BEST SERVICE ★",
  kontak: { wa: "0853-4223-8748", email: "owner@kamillogistik.com", web: "kamillogistik.com" },
  tema: { glass: true, tilt: true, waves: true },
  bagian: { hero: true, cek: true, ongkir: true, statistik: true, layanan: true, cabang: true, owner: true, footer: true },
  statistik: [{ angka: "3", label: "Moda pengiriman: laut, darat, udara" }, { angka: "4", label: "Kota jaringan utama" }, { angka: "100%", label: "Resi bisa dilacak" }],
  cabang: [{ kota: "Jakarta" }, { kota: "Bandung" }, { kota: "Surabaya" }, { kota: "Makassar" }],
};

/** Gabungkan pengaturan tersimpan dengan bawaan, supaya data lama atau kosong tetap tampil utuh. */
export function konfig(c?: Partial<Config> | null): Config {
  const x = c ?? {};
  return {
    slogan: typeof x.slogan === "string" && x.slogan.trim() ? x.slogan : KONFIG_AWAL.slogan,
    kontak: { ...KONFIG_AWAL.kontak, ...(x.kontak ?? {}) },
    tema: { ...KONFIG_AWAL.tema, ...(x.tema ?? {}) },
    bagian: { ...KONFIG_AWAL.bagian, ...(x.bagian ?? {}) },
    statistik: Array.isArray(x.statistik) ? x.statistik.filter((s) => s && s.angka && s.label).slice(0, 6) : KONFIG_AWAL.statistik,
    cabang: Array.isArray(x.cabang) ? x.cabang.filter((c) => c && c.kota).slice(0, 20) : KONFIG_AWAL.cabang,
  };
}

export const hanyaHttps = (u?: string | null) => (u && /^https:\/\//.test(u) ? u : undefined);
export const digitWa = (hp: string) => { const d = hp.replace(/\D/g, ""); return d.startsWith("0") ? `62${d.slice(1)}` : d; };
export const INISIAL = (n: string) => n.replace(/[^A-Za-z\s]/g, " ").split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]!.toUpperCase()).join("");

/** Teks vCard untuk QR kartu nama digital. */
export function vcard(d: { nama: string; jabatan?: string | null; kontak: Config["kontak"] }): string {
  const bersih = (t: string) => t.replace(/[\r\n;,\\]/g, " ").trim();
  const [first, ...rest] = bersih(d.nama).split(" ");
  return ["BEGIN:VCARD", "VERSION:3.0", `N:${rest.join(" ")};${first};;;`, `FN:${bersih(d.nama)}`, "ORG:Kamil Logistik Express", d.jabatan ? `TITLE:${bersih(d.jabatan)}` : "",
    `TEL;TYPE=CELL:+${digitWa(d.kontak.wa)}`, `EMAIL:${bersih(d.kontak.email)}`, `URL:https://${bersih(d.kontak.web).replace(/^https?:\/\//, "")}`, "END:VCARD"].filter(Boolean).join("\n");
}
