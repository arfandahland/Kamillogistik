import type { Artikel } from "./panduan";

/** Kata umum yang tidak membedakan topik satu artikel dari yang lain. */
const UMUM = new Set(["kirim", "barang", "ke", "dan", "dari", "cara", "yang", "untuk", "di", "atau", "lewat", "antar", "pulau", "apa", "mana", "tips", "panduan", "saat", "sebelum", "agar", "dengan", "tidak", "cargo", "besar", "murah"]);
const kata = (slug: string) => new Set(slug.split("-").filter((k) => k.length > 2 && !UMUM.has(k)));

/** Artikel yang paling dekat topiknya (kata kunci pada alamat yang sama). Urutan tetap, tanpa acak, supaya hasil halaman stabil untuk mesin pencari. */
export function artikelTerkait(a: Artikel, semua: Artikel[], jumlah = 6): Artikel[] {
  const ka = kata(a.slug);
  return semua
    .filter((x) => x.slug !== a.slug)
    .map((x, i) => {
      const kx = kata(x.slug);
      let sama = 0;
      for (const k of kx) if (ka.has(k)) sama++;
      return { x, skor: sama * 10 + (kx.size ? sama / kx.size : 0), i };
    })
    .sort((p, q) => q.skor - p.skor || p.i - q.i)
    .slice(0, jumlah)
    .map((p) => p.x);
}
