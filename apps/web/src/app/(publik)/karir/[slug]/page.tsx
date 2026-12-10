import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { POSISI, posisiDari, HRD_WA_TAMPIL, waHrdLink } from "@kamil/core";
import JsonLd from "@/components/JsonLd";
import { LamarProvider, LamarTombol } from "@/components/FormModal";
import { breadcrumbLd, organizationLd } from "@/lib/seo";
import { lowonganLd } from "@/lib/lowongan";
import { publicRpcCached } from "@/lib/publicRpc";

export const revalidate = 300;
export const generateStaticParams = () => POSISI.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = posisiDari(slug);
  if (!p) return { title: "Lowongan tidak ditemukan", robots: { index: false } };
  return {
    title: `Lowongan ${p.judul} di Kamil Logistik`, description: `Lowongan kerja ${p.judul} di Kamil Logistik Express. ${p.ringkas} Lamar dan unggah CV langsung dari HP.`,
    alternates: { canonical: `/karir/${p.slug}` },
  };
}

export default async function Lowongan({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = posisiDari(slug);
  if (!p) notFound();
  const ditutup = (await publicRpcCached<string[]>("public_closed_positions", {}, 120, "posisi")) ?? [];
  const tutup = ditutup.includes(p.slug);
  const lain = POSISI.filter((x) => x.kelompok === p.kelompok && x.slug !== p.slug && !ditutup.includes(x.slug));
  return (
    <LamarProvider awal={p.slug} ditutup={ditutup}>
      <main className="wrap section stack">
        <JsonLd data={[organizationLd(), breadcrumbLd([{ name: "Beranda", path: "/" }, { name: "Karir", path: "/karir" }, { name: p.judul, path: `/karir/${p.slug}` }]), ...(tutup ? [] : [lowonganLd(p)])]} />
        <nav aria-label="Jejak halaman" className="crumbs"><Link href="/">Beranda</Link> › <Link href="/karir">Karir</Link> › <span>{p.judul}</span></nav>
        <article className="card prose">
          <h1>Lowongan {p.judul}</h1>
          <p className="hint">{p.kelompok} · Kamil Logistik Express{tutup && <em className="closedtag">Ditutup</em>}</p>
          <p>{p.ringkas}</p>
          <h2>Syarat</h2>
          <ul>{p.syarat.map((s) => <li key={s}>{s}</li>)}</ul>
          <h2>Cara melamar</h2>
          <p>Isi formulir singkat, unggah CV, lalu tim HRD menghubungi Anda lewat WhatsApp. Semua bisa dari HP, tanpa perlu datang dulu. Kami tidak pernah meminta biaya apa pun dalam proses rekrutmen.</p>
          {tutup ? <p className="hint">Lowongan ini sedang ditutup. Pantau halaman ini atau lihat <Link href="/karir">posisi lain yang dibuka</Link>.</p> : <p><LamarTombol slug={p.slug}>Lamar posisi ini</LamarTombol></p>}
          <p className="hint">Lebih suka bertanya dulu? <a href={waHrdLink(`Halo HRD Kamil Logistik, saya mau bertanya soal lowongan ${p.judul}.`)} target="_blank" rel="noopener noreferrer">WhatsApp HRD {HRD_WA_TAMPIL}</a></p>
        </article>
        {lain.length > 0 && (
          <section aria-labelledby="lainnya">
            <h2 id="lainnya" className="sech">Posisi lain di bagian {p.kelompok}</h2>
            <div className="stack">{lain.map((x) => <Link key={x.slug} href={`/karir/${x.slug}`} className="card lift"><b>{x.judul}</b><p className="muted" style={{ margin: "4px 0 0" }}>{x.ringkas}</p></Link>)}</div>
          </section>
        )}
      </main>
    </LamarProvider>
  );
}
