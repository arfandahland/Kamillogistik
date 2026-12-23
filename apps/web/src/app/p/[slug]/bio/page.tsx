import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publicRpcCached } from "@/lib/publicRpc";
import { SOSMED } from "@/lib/perusahaan";
import { digitWa, hanyaHttps, konfig, type Landing } from "@/lib/landing";
import { LANDING_CSS } from "@/lib/landingCss";

const ambil = (slug: string) => publicRpcCached<Landing | null>("public_landing", { p_slug: slug }, 60, `landing-${slug}`);
export const metadata: Metadata = { title: "Media sosial Kamil Logistik Express", robots: { index: false } };

/** Halaman bio-link: tujuan QR media sosial. Satu layar berisi tombol WhatsApp Owner dan 4 media sosial resmi. */
export default async function BioLink({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await ambil(slug);
  if (!d) notFound();
  const c = konfig(d.config);
  const aksi = [{ k: "wa", n: "WhatsApp Owner", a: c.kontak.wa, u: `https://wa.me/${digitWa(c.kontak.wa)}` }, ...SOSMED.map((s) => ({ k: s.kunci, n: s.nama, a: s.akun, u: hanyaHttps(d.sosial?.[s.kunci]) ?? s.url })), { k: "web", n: "Website", a: c.kontak.web, u: `https://${c.kontak.web.replace(/^https?:\/\//, "")}` }];
  return (
    <main style={{ minHeight: "100vh", background: "#041219" }}>
      <style dangerouslySetInnerHTML={{ __html: LANDING_CSS }} />
      <div className="lp-root" data-glass="1" data-waves="1" style={{ minHeight: "100vh" }}>
        <div className="lp-in" style={{ maxWidth: 480, padding: "40px 20px" }}>
          <div style={{ textAlign: "center", display: "grid", gap: 8, justifyItems: "center", marginBottom: 22 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="lp-logo" src={d.adaLogo ? `/p/${d.slug}/logo?v=${d.v}` : "/logo.webp"} alt="Logo Kamil Logistik Express" width={84} height={84} style={{ width: 84, height: 84 }} />
            <b style={{ fontSize: 20 }}>Kamil Logistik Express</b>
            <span className="lp-chip">{c.slogan}</span>
          </div>
          <div style={{ display: "grid", gap: 12 }}>
            {aksi.map((x) => <a key={x.k} className={`lp-btn ${x.k === "wa" ? "utama" : ""}`} style={{ justifyContent: "space-between", minHeight: 56 }} href={x.u} target="_blank" rel="noopener noreferrer"><b>{x.n}</b><small style={{ opacity: .8 }}>{x.a}</small></a>)}
          </div>
        </div>
      </div>
    </main>
  );
}
