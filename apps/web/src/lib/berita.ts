import { publicRpcCached } from "./publicRpc";

export type BeritaRingkas = { slug: string; judul: string; ringkasan: string; adaFoto: boolean; tanggal: string; v: number };
export type BeritaSatu = BeritaRingkas & { isi: string; diubah: string; kataKunci: string | null; judulSeo: string | null; faq: [string, string][] };
export const daftarBerita = async () => (await publicRpcCached<BeritaRingkas[]>("public_berita_daftar", {}, 120, "berita")) ?? [];
export const satuBerita = (slug: string) => (/^[a-z0-9-]{1,80}$/.test(slug) ? publicRpcCached<BeritaSatu | null>("public_berita", { p_slug: slug }, 120, "berita") : Promise.resolve(null));
export const fotoBerita = (b: { slug: string; v: number }) => `/berita/${b.slug}/foto?v=${b.v}`;
export const tglBerita = (s: string) => new Date(s).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Makassar" });
