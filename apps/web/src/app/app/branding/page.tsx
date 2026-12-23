import type { Metadata } from "next";
import Link from "next/link";
import BackLink from "@/components/BackLink";
import BrandingEditor, { type ProfilAdmin } from "@/components/BrandingEditor";
import QrStudio from "@/components/QrStudio";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { SITE_URL } from "@/lib/site";
import { SOSMED } from "@/lib/perusahaan";

export const metadata: Metadata = { title: "Branding & Profil Web" };
export const dynamic = "force-dynamic";

export default async function Branding({ searchParams }: { searchParams: Promise<{ tab?: string; id?: string; baru?: string }> }) {
  await requireRole(["SUPER_ADMIN"]);
  const sp = await searchParams;
  const r = await staffRpc<ProfilAdmin[]>("landing_list");
  const daftar = r.data ?? [];
  const tab = sp.tab === "qr" ? "qr" : "profil";
  const sel = sp.baru ? null : daftar.find((x) => x.id === sp.id) ?? daftar[0] ?? null;
  const bawaan = Object.fromEntries(SOSMED.map((x) => [x.kunci, x.url]));
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Branding &amp; Profil Web</h1><p className="muted">Buat halaman profil website dengan pratinjau langsung, dan buat QR Code atau Barcode siap cetak. Hanya Super Admin.</p></div></div>
      <nav className="brd-tabs" aria-label="Bagian">
        <Link className={tab === "profil" ? "on" : ""} href="/app/branding" aria-current={tab === "profil" ? "page" : undefined}>1. Generator Profil Website</Link>
        <Link className={tab === "qr" ? "on" : ""} href="/app/branding?tab=qr" aria-current={tab === "qr" ? "page" : undefined}>2. Generator QR / Barcode</Link>
      </nav>
      {r.error && <div className="err" role="alert">{r.error}</div>}
      {tab === "profil" ? (
        <>
          <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
            {daftar.map((x) => <Link key={x.id} className={`kchip ${sel?.id === x.id ? "on" : ""}`} href={`/app/branding?id=${x.id}`}>{x.nama} · /p/{x.slug}{x.aktif ? "" : " (draf)"}</Link>)}
            <Link className="kchip" href="/app/branding?baru=1">+ Profil baru</Link>
          </div>
          <BrandingEditor key={sel?.id ?? "baru"} item={sel} bawaanSos={bawaan} origin={SITE_URL} />
        </>
      ) : <QrStudio profil={daftar} origin={SITE_URL} />}
    </main>
  );
}
