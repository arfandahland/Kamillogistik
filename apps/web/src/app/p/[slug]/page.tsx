import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publicRpcCached } from "@/lib/publicRpc";
import { qrSvg } from "@/lib/barcode";
import { PERUSAHAAN, SOSMED } from "@/lib/perusahaan";
import { BRAND, waLink } from "@/lib/brand";
import { SITE_URL } from "@/lib/site";

export type Landing = { slug: string; nama: string; jabatan: string | null; ringkasan: string | null; bio: string | null; adaFoto: boolean; v: number; sosial: Record<string, string>; tautan: { label: string; url: string }[] };

const ambil = (slug: string) => publicRpcCached<Landing | null>("public_landing", { p_slug: slug }, 60, `landing-${slug}`);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = await ambil(slug);
  if (!d) return { title: "Profil tidak ditemukan", robots: { index: false } };
  const desk = d.ringkasan ?? `Profil ${d.nama} di Kamil Logistik Express.`;
  return {
    title: `${d.nama} | Kamil Logistik Express`, description: desk, alternates: { canonical: `/p/${d.slug}` },
    openGraph: { type: "profile", title: `${d.nama} | Kamil Logistik Express`, description: desk, url: `${SITE_URL}/p/${d.slug}`, ...(d.adaFoto ? { images: [`${SITE_URL}/p/${d.slug}/foto?v=${d.v}`] } : {}) },
  };
}

const INISIAL = (n: string) => n.replace(/[^A-Za-z\s]/g, " ").split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]!.toUpperCase()).join("");

export default async function LandingProfil({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await ambil(slug);
  if (!d) notFound();
  const sos = SOSMED.map((s) => ({ ...s, url: d.sosial?.[s.kunci] || s.url }));
  const tautan = `${SITE_URL}/p/${d.slug}`;
  return (
    <main className="lp-wrap">
      <section className="lp-hero">
        <div className="lp-foto" aria-hidden={!d.adaFoto}>
          {d.adaFoto
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={`/p/${d.slug}/foto?v=${d.v}`} alt={d.nama} width={160} height={160} />
            : <span>{INISIAL(d.nama)}</span>}
        </div>
        <h1 className="lp-nama">{d.nama}</h1>
        {d.jabatan && <p className="lp-jabatan">{d.jabatan}</p>}
        {d.ringkasan && <p className="lp-ring">{d.ringkasan}</p>}
        <div className="lp-aksi">
          <a className="lp-btn utama" href={waLink(`Halo, saya ingin bertanya tentang layanan Kamil Logistik Express.`)} target="_blank" rel="noopener noreferrer">Hubungi via WhatsApp</a>
          <a className="lp-btn" href="/lacak">Cek resi pengiriman</a>
        </div>
      </section>

      {d.bio && <section className="lp-kartu"><h2>Tentang</h2><p>{d.bio}</p></section>}

      {d.tautan.length > 0 && (
        <section className="lp-kartu" aria-label="Tautan">
          <h2>Tautan</h2>
          <ul className="lp-daftar">
            {d.tautan.map((t) => <li key={t.url}><a href={t.url} target="_blank" rel="noopener noreferrer"><span>{t.label}</span><i aria-hidden="true">→</i></a></li>)}
          </ul>
        </section>
      )}

      <section className="lp-kartu" aria-label="Media sosial">
        <h2>Ikuti Kamil Logistik</h2>
        <ul className="lp-sosial">
          {sos.map((s) => <li key={s.kunci}><a href={s.url} target="_blank" rel="noopener noreferrer me"><b>{s.nama}</b><small>{s.akun}</small></a></li>)}
        </ul>
      </section>

      <section className="lp-kartu lp-qr">
        <div className="lp-qrkotak" role="img" aria-label={`Kode QR ke ${tautan}`} dangerouslySetInnerHTML={{ __html: qrSvg(tautan) }} />
        <div><h2>Bagikan profil ini</h2><p className="muted">Pindai kode QR atau buka {tautan.replace("https://", "")}</p></div>
      </section>

      <footer className="lp-foot">
        <b>{PERUSAHAAN.namaHukum}</b>
        <span>{BRAND.name} Express · kamillogistik.com · {BRAND.tagline}</span>
      </footer>
    </main>
  );
}
