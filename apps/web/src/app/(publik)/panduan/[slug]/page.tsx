import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import { getRoutePairs } from "@/lib/routes";
import { ARTIKEL } from "@/lib/panduan";
import { artikelTerkait } from "@/lib/panduanTerkait";
import { breadcrumbLd, orgId, organizationLd } from "@/lib/seo";
import { abs } from "@/lib/site";
import { waLink } from "@/lib/brand";

export const revalidate = 300;
export const generateStaticParams = () => ARTIKEL.map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = ARTIKEL.find((x) => x.slug === slug);
  if (!a) return { title: "Panduan tidak ditemukan", robots: { index: false } };
  return {
    title: a.title, description: a.description, alternates: { canonical: `/panduan/${a.slug}` },
    openGraph: { type: "article", locale: "id_ID", title: a.title, description: a.description, modifiedTime: a.updated, publishedTime: a.updated, authors: ["Kamil Logistik Express"], section: "Panduan ekspedisi dan cargo" },
    twitter: { card: "summary_large_image", title: a.title, description: a.description },
  };
}

export default async function Artikel({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = ARTIKEL.find((x) => x.slug === slug);
  if (!a) notFound();
  const pairs = await getRoutePairs();
  const lain = artikelTerkait(a, ARTIKEL, 6);
  const ld = {
    "@context": "https://schema.org", "@type": "Article", headline: a.heading, description: a.description, inLanguage: "id-ID",
    datePublished: a.updated, dateModified: a.updated, mainEntityOfPage: abs(`/panduan/${a.slug}`), image: abs("/og.png"),
    articleSection: "Panduan ekspedisi dan cargo", isPartOf: { "@type": "CollectionPage", name: "Panduan kirim barang cargo", url: abs("/panduan") },
    about: { "@type": "Thing", name: "Jasa ekspedisi dan cargo antar pulau" }, keywords: a.slug.split("-").join(", "),
    author: { "@type": "Organization", "@id": orgId, name: "Kamil Logistik Express", url: abs("/") }, publisher: { "@type": "Organization", "@id": orgId, name: "Kamil Logistik Express", logo: { "@type": "ImageObject", url: abs("/logo-square.png"), width: 512, height: 512 } },
  };
  return (
    <main className="wrap section stack">
      <JsonLd data={[organizationLd(), ld, ...(a.faq ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: a.faq.map(([q, t]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: t } })) }] : []), breadcrumbLd([{ name: "Beranda", path: "/" }, { name: "Panduan", path: "/panduan" }, { name: a.heading, path: `/panduan/${a.slug}` }])]} />
      <nav aria-label="Jejak halaman" className="crumbs"><Link href="/">Beranda</Link> › <Link href="/panduan">Panduan</Link> › <span>{a.title}</span></nav>
      <article className="card prose">
        <h1>{a.heading}</h1>
        <p className="hint">Diperbarui {new Date(a.updated).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</p>
        {a.body({ pairs })}
      </article>
      <section className="card ctaband">
        <h2>Masih ada pertanyaan?</h2>
        <p>Tim kami siap membantu hitung ongkir dan jadwal.</p>
        <a className="btn" href={waLink(`Halo Kamil Logistik, saya baru baca panduan "${a.title}" dan mau bertanya.`)}><Icon name="chat" size={22} /> Chat WhatsApp</a>
      </section>
      <section aria-labelledby="lain">
        <h2 id="lain" className="sech">Baca juga</h2>
        <div className="stack">{lain.map((x) => <Link key={x.slug} href={`/panduan/${x.slug}`} className="card lift"><b>{x.heading}</b></Link>)}</div>
      </section>
    </main>
  );
}
