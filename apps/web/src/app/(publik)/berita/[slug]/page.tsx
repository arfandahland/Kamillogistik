import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import IsiArtikel from "@/components/IsiArtikel";
import JsonLd from "@/components/JsonLd";
import { waLink } from "@/lib/brand";
import { daftarBerita, fotoBerita, satuBerita, tglBerita } from "@/lib/berita";
import { breadcrumbLd, orgId, organizationLd } from "@/lib/seo";
import { abs } from "@/lib/site";

export const revalidate = 120;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const b = await satuBerita((await params).slug);
  if (!b) return { title: "Berita tidak ditemukan", robots: { index: false } };
  return {
    title: b.judulSeo || b.judul, description: b.ringkasan, keywords: b.kataKunci || undefined, alternates: { canonical: `/berita/${b.slug}` },
    openGraph: { type: "article", locale: "id_ID", title: b.judul, description: b.ringkasan, publishedTime: b.tanggal, modifiedTime: b.diubah, images: [b.adaFoto ? abs(fotoBerita(b)) : abs("/og.png")] },
  };
}

export default async function SatuBerita({ params }: { params: Promise<{ slug: string }> }) {
  const b = await satuBerita((await params).slug);
  if (!b) notFound();
  const faq = b.faq ?? [];
  const lain = (await daftarBerita()).filter((x) => x.slug !== b.slug).slice(0, 3);
  const ld = { "@context": "https://schema.org", "@type": "NewsArticle", headline: b.judul, description: b.ringkasan, inLanguage: "id-ID", datePublished: b.tanggal, dateModified: b.diubah,
    mainEntityOfPage: abs(`/berita/${b.slug}`), image: b.adaFoto ? abs(fotoBerita(b)) : abs("/og.png"), author: { "@type": "Organization", "@id": orgId, name: "Kamil Logistik Express" }, publisher: { "@type": "Organization", "@id": orgId, name: "Kamil Logistik Express" } };
  return (
    <main className="wrap section stack">
      <JsonLd data={[organizationLd(), ld, ...(faq.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, t]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: t } })) }] : []), breadcrumbLd([{ name: "Beranda", path: "/" }, { name: "Berita", path: "/berita" }, { name: b.judul, path: `/berita/${b.slug}` }])]} />
      <nav aria-label="Jejak halaman" className="crumbs"><Link href="/">Beranda</Link> › <Link href="/berita">Berita</Link> › <span>{b.judul}</span></nav>
      <article className="card prose">
        <h1>{b.judul}</h1>
        <p className="hint">{tglBerita(b.tanggal)}</p>
        {b.adaFoto && <img src={fotoBerita(b)} alt="" style={{ width: "100%", borderRadius: 12 }} />}
        <IsiArtikel isi={b.isi} />
        {faq.length > 0 && <><h2>Pertanyaan yang sering diajukan</h2>{faq.map(([q, t]) => <div key={q}><h3>{q}</h3><p>{t}</p></div>)}</>}
      </article>
      <section className="card ctaband">
        <h2>Mau kirim barang?</h2>
        <p><Link href="/ongkir">Hitung perkiraan ongkir</Link> atau tanya tim kami.</p>
        <a className="btn" href={waLink(`Halo Kamil Logistik, saya baru baca "${b.judul}" dan mau bertanya.`)}>Chat WhatsApp</a>
      </section>
      {lain.length > 0 && <section aria-labelledby="lain"><h2 id="lain" className="sech">Baca juga</h2><div className="stack">{lain.map((x) => <Link key={x.slug} href={`/berita/${x.slug}`} className="card lift"><b>{x.judul}</b></Link>)}</div></section>}
      <Link className="btn ghost" href="/berita">Semua berita</Link>
    </main>
  );
}
