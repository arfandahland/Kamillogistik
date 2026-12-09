import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getMe, staffRpc } from "@/lib/supabase/server";
import BackLink from "@/components/BackLink";
import StatusPill from "@/components/ui/StatusPill";
import ArahBadge from "@/components/ui/ArahBadge";
import { tempatkanResi, simpanQc, bypassPic } from "./actions";

export const metadata: Metadata = { title: "Gudang: Penempatan dan QC" };
export const dynamic = "force-dynamic";
type Papan = {
  kota: string;
  gudang: { id: string; nama: string; koli: number; resi: number }[];
  pending: { id: string; resiNo: string; regency: string | null; arah: "LOKAL" | "TRANSIT"; koli: number }[];
  qc: { id: string; resiNo: string; gudang: string | null; koli: number }[];
};

/** Papan gudang: dua tab (Pending Penempatan, QC Tujuan), kartu per gudang. Admin Depo melihat pending dengan tombol bypass. */
export default async function Gudang({ searchParams }: { searchParams: Promise<{ tab?: string; ok?: string; e?: string }> }) {
  const me = (await getMe()).data;
  if (!me || !["HUB_MANAGER", "WAREHOUSE", "DEPO"].includes(me.role)) redirect("/app");
  const sp = await searchParams;
  const bisaTempatkan = me.role !== "DEPO";
  const tab = sp.tab === "qc" && bisaTempatkan ? "qc" : "placement";
  const r = await staffRpc<Papan>("gudang_papan");
  const p = r.data;
  return (
    <main className="wrap section stack">
      <BackLink />
      <h1>Gudang: penempatan dan QC</h1>
      <p className="muted" style={{ margin: 0 }}>Barang yang tiba di {p?.kota ?? "cabang ini"} ditempatkan ke gudang, lalu diperiksa (QC). Nomor resi tidak berubah.</p>
      {sp.ok && <div className="ok">{sp.ok}</div>}
      {(sp.e || r.error) && <div className="err">{sp.e ?? r.error}</div>}
      {p && (
        <section className="statrow" aria-label="Isi gudang">
          {p.gudang.map((g) => (
            <article key={g.id} className="card">
              <span className="muted">{g.nama}</span>
              <div className="mono" style={{ fontSize: 28, fontWeight: 800 }}>{g.koli} koli</div>
              <span className="muted">{g.resi} resi</span>
            </article>
          ))}
        </section>
      )}
      {bisaTempatkan && (
        <nav className="seg" role="tablist" aria-label="Pilih antrean">
          <Link role="tab" aria-selected={tab === "placement"} className={tab === "placement" ? "on" : ""} href="/app/gudang?tab=placement">Pending penempatan ({p?.pending.length ?? 0})</Link>
          <Link role="tab" aria-selected={tab === "qc"} className={tab === "qc" ? "on" : ""} href="/app/gudang?tab=qc">QC tujuan ({p?.qc.length ?? 0})</Link>
        </nav>
      )}
      {p && tab === "placement" && (
        <section className="card stack">
          <h2 style={{ margin: 0 }}>Resi baru masuk (pilih massal)</h2>
          {p.pending.length === 0 && <p className="muted" style={{ margin: 0 }}>Tidak ada resi yang menunggu penempatan.</p>}
          {bisaTempatkan && p.pending.length > 0 && (
            <form action={tempatkanResi} className="stack">
              {p.pending.map((x) => (
                <label key={x.id} className="baris" style={{ display: "flex", gap: 10, alignItems: "center", minHeight: 44 }}>
                  <input type="checkbox" name="ids" value={x.id} defaultChecked />
                  <span className="mono">{x.resiNo}</span>
                  <ArahBadge kodeTujuan={x.arah === "LOKAL" ? "MKS" : "-"} namaTujuan={x.regency} />
                  <span className="muted">{x.koli} koli</span>
                </label>
              ))}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {p.gudang.map((g, i) => (
                  <button key={g.id} type="submit" name="gudang" value={g.id} className={i === 0 ? "btn" : "btn ghost"}>Masuk {g.nama}</button>
                ))}
              </div>
            </form>
          )}
          {!bisaTempatkan && p.pending.map((x) => (
            <form key={x.id} action={bypassPic} className="stack" style={{ borderTop: "1px solid var(--line, rgba(255,255,255,.12))", paddingTop: 8 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <span className="mono">{x.resiNo}</span>
                <ArahBadge kodeTujuan={x.arah === "LOKAL" ? "MKS" : "-"} namaTujuan={x.regency} />
                <span className="muted">{x.koli} koli</span>
              </div>
              <input type="hidden" name="id" value={x.id} />
              <input name="alasan" required minLength={5} placeholder="Alasan bypass (wajib)" aria-label="Alasan bypass" />
              <button type="submit" className="btn ghost">Bypass: langsung siap kirim</button>
            </form>
          ))}
        </section>
      )}
      {p && tab === "qc" && (
        <section className="stack">
          {p.qc.length === 0 && <div className="card"><p className="muted" style={{ margin: 0 }}>Belum ada barang yang menunggu QC.</p></div>}
          {p.qc.map((x) => (
            <form key={x.id} action={simpanQc} className="card stack">
              <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <span className="mono">{x.resiNo}</span>
                <span className="muted">{x.gudang ?? "-"} · {x.koli} koli</span>
                <StatusPill nada="wait">Menunggu inspeksi</StatusPill>
              </div>
              <input type="hidden" name="id" value={x.id} />
              <select name="hasil" defaultValue="LOLOS" aria-label="Hasil QC">
                <option value="LOLOS">Lolos QC (siap diteruskan atau dooring)</option>
                <option value="RUSAK">Rusak atau penyok: kirim dengan catatan</option>
                <option value="KURANG">Kurang koli</option>
              </select>
              <textarea name="catatan" rows={2} placeholder="Catatan kondisi (wajib bila rusak atau kurang koli)" aria-label="Catatan kondisi" />
              <button type="submit" className="btn">Simpan hasil QC</button>
            </form>
          ))}
        </section>
      )}
    </main>
  );
}
