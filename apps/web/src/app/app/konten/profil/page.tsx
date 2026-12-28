import type { Metadata } from "next";
import Link from "next/link";
import FotoProfil from "@/components/FotoProfil";
import QrStudio from "@/components/QrStudio";
import SubmitButton from "@/components/SubmitButton";
import type { ProfilAdmin } from "@/components/BrandingEditor";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { SITE_URL } from "@/lib/site";
import { simpanIsiProfil } from "./actions";

export const metadata: Metadata = { title: "Profil web" };
export const dynamic = "force-dynamic";
const SOS = [["instagram", "Instagram"], ["tiktok", "TikTok"], ["facebook", "Facebook"], ["youtube", "YouTube"]] as const;

export default async function IsiProfil({ searchParams }: { searchParams: Promise<{ id?: string; tab?: string; ok?: string; e?: string }> }) {
  await requireRole(["SUPER_ADMIN", "KONTEN"]);
  const sp = await searchParams;
  const r = await staffRpc<ProfilAdmin[]>("konten_profil_list");
  const daftar = r.data ?? [];
  const p = daftar.find((x) => x.id === sp.id) ?? daftar[0];
  const qr = sp.tab === "qr";
  const tautan = p?.tautan ?? [];
  const baris = Array.from({ length: Math.min(8, Math.max(3, tautan.length + 1)) }, (_, i) => tautan[i] ?? { label: "", url: "" });
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <div className="pghead"><div><h1>Profil web</h1><p className="muted">Ubah teks, foto, media sosial, dan tautan kapan saja. Perubahan langsung tayang.</p></div></div>
      <nav className="chips" aria-label="Bagian">
        <Link className={`chip ${!qr ? "on" : ""}`} href="/app/konten/profil">Isi profil</Link>
        <Link className={`chip ${qr ? "on" : ""}`} href="/app/konten/profil?tab=qr">QR dan barcode</Link>
      </nav>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {(sp.e || r.error) && <div className="err" role="alert">{sp.e ?? r.error}</div>}
      {qr ? <QrStudio profil={daftar} origin={SITE_URL} /> : !p ? (!r.error && <p className="muted">Belum ada profil web. Minta Super Admin membuatnya di menu Branding.</p>) : (<>
        {daftar.length > 1 && <div className="fchips">{daftar.map((x) => <Link key={x.id} className={`fchip ${x.id === p.id ? "on" : ""}`} href={`/app/konten/profil?id=${x.id}`}>{x.nama}</Link>)}</div>}
        <form key={p.id} action={simpanIsiProfil} className="card stack">
          <h2 style={{ margin: 0 }}>{p.nama}</h2>
          {p.aktif ? <a className="small" href={`/p/${p.slug}`} target="_blank" rel="noopener noreferrer">Lihat halaman /p/{p.slug}</a> : <span className="small muted">Masih draf. Super Admin yang menayangkan.</span>}
          <input type="hidden" name="id" value={p.id} />
          <label className="f" htmlFor="k-ringkasan">Ringkasan (paling banyak 240 huruf)</label><textarea id="k-ringkasan" name="ringkasan" rows={2} maxLength={240} defaultValue={p.ringkasan ?? ""} />
          <label className="f" htmlFor="k-bio">Cerita lengkap</label><textarea id="k-bio" name="bio" rows={6} maxLength={3000} defaultValue={p.bio ?? ""} />
          <FotoProfil />
          {SOS.map(([k, t]) => <div key={k} className="stack" style={{ gap: 4 }}><label className="f" htmlFor={`k-${k}`}>{t}</label><input id={`k-${k}`} name={k} type="url" placeholder="https://" defaultValue={p.sosial?.[k] ?? ""} /></div>)}
          <h3 style={{ margin: 0 }}>Tautan tambahan</h3>
          {baris.map((t, i) => <div key={i} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><input name="label" aria-label={`Nama tautan ${i + 1}`} placeholder="Nama" maxLength={40} defaultValue={t.label} style={{ flex: "1 1 120px" }} /><input name="url" type="url" aria-label={`Alamat tautan ${i + 1}`} placeholder="https://" defaultValue={t.url} style={{ flex: "2 1 180px" }} /></div>)}
          <SubmitButton steps={["Menyimpan…"]}>Simpan dan tayangkan</SubmitButton>
        </form>
      </>)}
    </main>
  );
}
