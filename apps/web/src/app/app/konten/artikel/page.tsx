import type { Metadata } from "next";
import ArtikelForm, { type Artikel } from "@/components/ArtikelForm";
import Daftar from "@/components/Daftar";
import TombolKonfirmasi from "@/components/ui/Konfirmasi";
import { tglBerita } from "@/lib/berita";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { hapusArtikel } from "./actions";

export const metadata: Metadata = { title: "Artikel berita" };
export const dynamic = "force-dynamic";

export default async function KelolaArtikel({ searchParams }: { searchParams: Promise<{ hal?: string; ok?: string; e?: string }> }) {
  await requireRole(["SUPER_ADMIN", "KONTEN"]);
  const sp = await searchParams;
  const r = await staffRpc<Artikel[]>("berita_kelola");
  const list = r.data ?? [];
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <div className="pghead"><div><h1>Artikel berita</h1><p className="muted">Tulis kabar untuk halaman <a href="/berita" target="_blank" rel="noopener noreferrer">/berita</a>. Tayang tanpa persetujuan.</p></div></div>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {(sp.e || r.error) && <div className="err" role="alert">{sp.e ?? r.error}</div>}
      <details key={`baru-${list.length}`} className="card admnew" open={list.length === 0}>
        <summary>+ Tulis artikel baru</summary>
        <ArtikelForm />
      </details>
      <Daftar p={sp.hal} path="/app/konten/artikel" satuan="artikel" kelas="stack" items={list.map((a) => (
        <article key={`${a.id}-${a.v}`} className="card stack" style={{ gap: 6 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{a.judul}</b><span className={`pill ${a.terbit ? "ok" : "wait"}`}>{a.terbit ? "Tayang" : "Draf"}</span></div>
          <small className="muted">{tglBerita(a.tanggal)}{a.adaFoto ? " · ada foto" : ""}{a.terbit ? <> · <a href={`/berita/${a.slug}`} target="_blank" rel="noopener noreferrer">Lihat halaman</a></> : null}</small>
          <details><summary style={{ cursor: "pointer" }}>▾ Ubah artikel</summary><ArtikelForm a={a} /></details>
          <form action={hapusArtikel}><input type="hidden" name="id" value={a.id} /><TombolKonfirmasi bahaya className="btn ghost danger-outline sm" judul="Hapus artikel ini?" pesan={`"${a.judul}" dihapus dan tidak bisa dikembalikan.`} labelYa="Ya, hapus" steps={["Menghapus…"]}>Hapus</TombolKonfirmasi></form>
        </article>
      ))} />
    </main>
  );
}
