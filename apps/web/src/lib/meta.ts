import type { Metadata } from "next";

const MEREK = " | Kamil Logistik";

/** Judul halaman paling panjang sekitar 60 karakter, nama merek tidak pernah ditulis dua kali. */
export function judulRingkas(judul: string): string {
  const j = judul.replace(/\s*\|\s*Kamil Logistik\s*$/i, "").trim();
  if (j.length + MEREK.length <= 60) return j + MEREK;
  if (j.length <= 60) return j;
  const depan = j.split(/[:?]/)[0]!.trim();
  if (depan.length >= 28 && depan.length <= 60) return depan.length + MEREK.length <= 60 ? depan + MEREK : depan;
  return j.slice(0, 61).replace(/\s+\S*$/, "").replace(/[\s,:;\-–]+$/, "");
}

/** Deskripsi paling panjang 160 karakter, dipotong di akhir kalimat atau kata, bukan di tengah kata. */
export function deskRingkas(desk: string): string {
  const d = desk.trim();
  if (d.length <= 160) return d;
  const kalimat = d.slice(0, 160).match(/^.*[.!?](?=\s|$)/)?.[0];
  if (kalimat && kalimat.length >= 120) return kalimat;
  return d.slice(0, 157).replace(/\s+\S*$/, "").replace(/[\s,:;\-–.]+$/, "") + "…";
}

type Opsi = { artikel?: { terbit: string; diubah: string }; gambar?: string; kata?: string; rss?: string };

/** Metadata lengkap satu halaman publik: judul, deskripsi, alamat kanonik, Open Graph, dan kartu Twitter. */
export function metaSeo(judul: string, desk: string, path: string, o: Opsi = {}): Metadata {
  const t = judulRingkas(judul), d = deskRingkas(desk), gambar = [o.gambar ?? "/og.png"];
  return {
    title: { absolute: t }, description: d, ...(o.kata ? { keywords: o.kata } : {}),
    alternates: { canonical: path, ...(o.rss ? { types: { "application/rss+xml": o.rss } } : {}) },
    openGraph: {
      locale: "id_ID", siteName: "Kamil Logistik", url: path, title: t, description: d, images: gambar,
      ...(o.artikel ? { type: "article", publishedTime: o.artikel.terbit, modifiedTime: o.artikel.diubah } : { type: "website" }),
    },
    twitter: { card: "summary_large_image", title: t, description: d, images: gambar },
  };
}
