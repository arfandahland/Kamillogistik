import { metaSeo } from "@/lib/meta";
import type { Metadata } from "next";
import Link from "next/link";
import { daftarBerita, fotoBerita, tglBerita } from "@/lib/berita";

export const revalidate = 120;
export const metadata: Metadata = metaSeo(
  "Berita dan Kabar Pengiriman Terbaru",
  "Kabar terbaru Kamil Logistik Express tentang jadwal pengiriman, rute, layanan baru, dan informasi penting untuk pelanggan di seluruh Indonesia.",
  "/berita", { rss: "/berita/rss.xml" },
);

export default async function Berita() {
  const list = await daftarBerita();
  return (
    <main className="wrap section stack">
      <nav aria-label="Jejak halaman" className="crumbs"><Link href="/">Beranda</Link> › <span>Berita</span></nav>
      <header className="card routehead"><h1>Berita Kamil Logistik</h1><p>Kabar terbaru tentang pengiriman dan layanan kami.</p></header>
      {list.length === 0 && <p className="muted">Belum ada berita.</p>}
      <div className="stack stagger">
        {list.map((b) => (
          <Link key={b.slug} href={`/berita/${b.slug}`} className="card lift">
            {b.adaFoto && <img src={fotoBerita(b)} alt="" loading="lazy" style={{ width: "100%", maxHeight: 220, objectFit: "cover", borderRadius: 12, marginBottom: 10 }} />}
            <p className="hint" style={{ margin: 0 }}>{tglBerita(b.tanggal)}</p>
            <h2 style={{ fontSize: 19, margin: "4px 0 6px" }}>{b.judul}</h2>
            <p className="muted" style={{ margin: 0 }}>{b.ringkasan}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
