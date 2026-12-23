import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LandingView from "@/components/LandingView";
import { publicRpcCached } from "@/lib/publicRpc";
import { qrSvg } from "@/lib/barcode";
import { SITE_URL } from "@/lib/site";
import { LANDING_CSS } from "@/lib/landingCss";
import type { Landing } from "@/lib/landing";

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

export default async function LandingProfil({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await ambil(slug);
  if (!d) notFound();
  return (
    <main style={{ minHeight: "100vh", background: "#041219" }}>
      <style dangerouslySetInnerHTML={{ __html: LANDING_CSS }} />
      <LandingView d={d} fotoSrc={d.adaFoto ? `/p/${d.slug}/foto?v=${d.v}` : undefined} logoSrc={d.adaLogo ? `/p/${d.slug}/logo?v=${d.v}` : "/logo.webp"} qr={qrSvg(`${SITE_URL}/p/${d.slug}`)} />
    </main>
  );
}
