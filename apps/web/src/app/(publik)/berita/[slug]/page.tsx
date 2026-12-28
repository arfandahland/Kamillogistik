import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import { fotoBerita, satuBerita, tglBerita } from "@/lib/berita";
import { breadcrumbLd, orgId, organizationLd } from "@/lib/seo";
import { abs } from "@/lib/site";

export const revalidate = 120;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const b = await satuBerita((await params).slug);
  if (!b) return { title: "Berita tidak ditemukan", robots: { index: false } };
  return {
    title: b.judul, description: b.ringkasan, alternates: { canonical: `/berita/${b.slug}` },
    openGraph: { type: "article", locale: "id_ID", title: b.judul, description: b.ringkasan, publishedTime: b.tanggal, modifiedTime: b.diubah, images: [b.adaFoto ? abs(fotoBerita(b)) : abs("/og.png")] },
  };
}

/** Isi ditulis sebagai teks biasa: baris kosong memisah paragraf, "## " di awal jadi subjudul. */
export default async function SatuBerita({ params }: { params: Promise<{ slug: string }> }) {
  const b = await satuBerita((await params).slug);
  if (!b) notFound();
  const ld = { "@context": "https://schema.org", "@type": "NewsArticle", headline: b.judul, description: b.ringkasan, inLanguage: "id-ID", datePublished: b.tanggal, dateModified: b.diubah,
    mainEntityOfPage: abs(`/berita/${b.slug}`), image: b.adaFoto ? abs(fotoBerita(b)) : abs("/og.png"), author: { "@type": "Organization", "@id": orgId, name: "Kamil Logistik Express" }, publisher: { "@type": "Organization", "@id": orgId, name: "Kamil Logistik Express" } };
  return (
    <main className="wrap section stack">
      <JsonLd data={[organizationLd(), ld, breadcrumbLd([{ name: "Beranda", path: "/" }, { name: "Berita", path: "/berita" }, { name: b.judul, path: `/berita/${b.slug}` }])]} />
      <nav aria-label="Jejak halaman" className="crumbs"><Link href="/">Beranda</Link> › <Link href="/berita">Berita</Link> › <span>{b.judul}</span></nav>
      <article className="card prose">
        <h1>{b.judul}</h1>
        <p className="hint">{tglBerita(b.tanggal)}</p>
        {b.adaFoto && <img src={fotoBerita(b)} alt="" style={{ width: "100%", borderRadius: 12 }} />}
        {b.isi.replace(/^(## .*)$/gm, "\n$1\n").trim().split(/\n{2,}/).map((p, i) => (p.startsWith("## ") ? <h2 key={i}>{p.slice(3)}</h2> : <p key={i} style={{ whiteSpace: "pre-line" }}>{p}</p>))}
      </article>
      <Link className="btn ghost" href="/berita">Berita lainnya</Link>
    </main>
  );
}
