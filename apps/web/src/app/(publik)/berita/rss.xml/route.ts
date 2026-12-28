import { daftarBerita } from "@/lib/berita";
import { abs } from "@/lib/site";

export const revalidate = 300;
const x = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function GET() {
  const item = (await daftarBerita()).slice(0, 30).map((b) => `<item><title>${x(b.judul)}</title><link>${abs(`/berita/${b.slug}`)}</link><guid>${abs(`/berita/${b.slug}`)}</guid><pubDate>${new Date(b.tanggal).toUTCString()}</pubDate><description>${x(b.ringkasan)}</description></item>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Berita Kamil Logistik</title><link>${abs("/berita")}</link><description>Kabar pengiriman dan layanan Kamil Logistik Express</description><language>id</language>${item}</channel></rss>`, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
