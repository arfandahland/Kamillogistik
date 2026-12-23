import type { Metadata } from "next";
import Link from "next/link";
import BackLink from "@/components/BackLink";
import LandingForm, { type LandingItem } from "@/components/LandingForm";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { qrSvg } from "@/lib/barcode";
import { SITE_URL } from "@/lib/site";
import { SOSMED } from "@/lib/perusahaan";
import { hapusLanding, simpanLanding } from "./actions";

export const metadata: Metadata = { title: "Landing Profil dan QR" };

export default async function LandingAdmin({ searchParams }: { searchParams: Promise<{ id?: string; baru?: string; ok?: string; e?: string }> }) {
  await requireRole(["SUPER_ADMIN", "OWNER"]);
  const sp = await searchParams;
  const r = await staffRpc<LandingItem[]>("landing_list");
  const daftar = r.data ?? [];
  const sel = daftar.find((x) => x.id === sp.id);
  const bawaan = Object.fromEntries(SOSMED.map((x) => [x.kunci, x.url]));
  const qrItems = sel ? [{ nama: "Halaman profil ini", url: `${SITE_URL}/p/${sel.slug}` }, ...SOSMED.map((x) => ({ nama: x.nama, url: sel.sosial?.[x.kunci] || x.url }))] : [];
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Landing profil dan QR</h1><p className="muted">Buat halaman profil dengan tautan sendiri di kamillogistik.com, lalu bagikan lewat tautan atau QR. QR juga tersedia untuk 4 media sosial Kamil Logistik.</p></div></div>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {(sp.e || r.error) && <div className="err" role="alert">{sp.e ?? r.error}</div>}

      <section className="card stack" style={{ gap: 8 }}>
        <h2 style={{ fontSize: 16, margin: 0 }}>Landing yang sudah ada</h2>
        {daftar.length === 0 ? <p className="muted" style={{ margin: 0 }}>Belum ada.</p> : (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
            {daftar.map((x) => (
              <li key={x.id} className="row" style={{ justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                <span><b>{x.nama}</b> · <span className="mono">/p/{x.slug}</span> {x.aktif ? "" : <span className="pill warn">nonaktif</span>}</span>
                <span className="row" style={{ gap: 8 }}>
                  <Link className="btn ghost" href={`/p/${x.slug}`} target="_blank">Buka</Link>
                  <Link className="btn" href={`/app/landing?id=${x.id}`}>Ubah dan QR</Link>
                </span>
              </li>))}
          </ul>)}
        <p style={{ margin: 0 }}><Link className="btn" href="/app/landing?baru=1">Buat landing baru</Link></p>
      </section>

      {(sel || sp.baru) && (
        <section className="card stack" style={{ gap: 10 }}>
          <h2 style={{ fontSize: 16, margin: 0 }}>{sel ? `Ubah: ${sel.nama}` : "Landing baru"}</h2>
          <LandingForm action={simpanLanding} item={sel} bawaanSos={bawaan} />
          {sel && <form action={hapusLanding}><input type="hidden" name="id" value={sel.id} /><button className="btn ghost" type="submit">Hapus landing ini</button></form>}
        </section>)}

      {sel && (
        <section className="card stack" style={{ gap: 10 }}>
          <h2 style={{ fontSize: 16, margin: 0 }}>Kode QR</h2>
          <p className="muted" style={{ margin: 0 }}>Pindai dengan kamera HP. Tekan lama atau klik kanan pada kode untuk menyimpan, atau cetak halaman ini.</p>
          <div className="lpqr-grid">
            {qrItems.map((q) => (
              <figure key={q.nama} className="lpqr-item" style={{ margin: 0 }}>
                <div className="lpqr-kode" role="img" aria-label={`QR ${q.nama}`} dangerouslySetInnerHTML={{ __html: qrSvg(q.url) }} />
                <figcaption><b>{q.nama}</b><br /><small style={{ wordBreak: "break-all" }}>{q.url.replace("https://", "")}</small></figcaption>
              </figure>))}
          </div>
        </section>)}
    </main>
  );
}
