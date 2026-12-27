import FotoRusak from "@/components/FotoRusak";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { staffRpc } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import BackLink from "@/components/BackLink";
import StatRow from "@/components/StatRow";
import PilihSemua from "@/components/PilihSemua";
import StatusPill from "@/components/ui/StatusPill";
import ArahBadge from "@/components/ui/ArahBadge";
import Daftar from "@/components/Daftar";
import { tempatkanResi, simpanQc, bypassPic } from "./actions";

export const metadata: Metadata = { title: "Penempatan dan QC Gudang" };
export const dynamic = "force-dynamic";
type Papan = {
  kota: string;
  gudang: { id: string; nama: string; koli: number; resi: number }[];
  pending: { id: string; resiNo: string; regency: string | null; arah: "LOKAL" | "TRANSIT"; koli: number }[];
  qc: { id: string; resiNo: string; gudang: string | null; koli: number }[];
  terusan?: { id: string; resiNo: string; tujuan: string; koli: number }[];
};

/** Papan gudang: kartu per gudang, dua tab (Pending Penempatan, QC Tujuan). Admin Depo (PIC Pelabuhan) melihat pending dengan tombol bypass. */
export default async function Gudang({ searchParams }: { searchParams: Promise<{ tab?: string; ok?: string; e?: string; hal?: string }> }) {
  const me = await requireRole(["HUB_MANAGER", "MITRA_POS", "DEPO"]);
  const sp = await searchParams;
  const bisaTempatkan = me.role !== "DEPO";
  const tab = sp.tab === "qc" && bisaTempatkan ? "qc" : "placement";
  if (sp.tab === "terusan" && bisaTempatkan) redirect("/app/sortir");
  const r = await staffRpc<Papan>("gudang_papan");
  const p = r.data;
  return (
    <main className="wrap section stack">
      <BackLink />
      <div className="pghead"><h1>Penempatan dan QC gudang</h1></div>
      <p className="muted" style={{ margin: 0 }}>Barang yang tiba di {p?.kota ?? "cabang ini"} ditempatkan ke gudang, lalu diperiksa (QC). Nomor resi tidak berubah.</p>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {(sp.e || r.error) && <div className="err" role="alert">{sp.e ?? r.error}</div>}
      {p && p.gudang.length > 0 && <StatRow items={p.gudang.slice(0, 4).map((g) => ({ ikon: "box", n: g.koli, label: g.nama, sub: `${g.resi} resi` }))} />}
      {bisaTempatkan && (
        <nav className="seg dua" aria-label="Pilih antrean" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
          <Link aria-current={tab === "placement" ? "page" : undefined} className={tab === "placement" ? "on" : ""} href="/app/gudang?tab=placement">Pending penempatan ({p?.pending.length ?? 0})</Link>
          <Link aria-current={tab === "qc" ? "page" : undefined} className={tab === "qc" ? "on" : ""} href="/app/gudang?tab=qc">QC tujuan ({p?.qc.length ?? 0})</Link>
          <Link href="/app/sortir">Sortir tujuan akhir</Link>
        </nav>
      )}
      {p && tab === "placement" && (
        <section className="card stack">
          {p.pending.length === 0 && <p className="muted" style={{ margin: 0 }}>Tidak ada resi yang menunggu penempatan.</p>}
          {bisaTempatkan && p.pending.length > 0 && p.gudang.length === 0 && <p className="err">Cabang ini belum punya gudang terdaftar. Hubungi pemilik.</p>}
          {bisaTempatkan && p.pending.length > 0 && p.gudang.length > 0 && (
            <form action={tempatkanResi} className="stack">
              <p className="muted" style={{ margin: 0 }}>Centang resi, lalu pilih gudang tujuan.</p>
              <PilihSemua />
              <Daftar p={sp.hal} path="/app/gudang" params={{ tab }} satuan="resi" kelas="stack" tanpaCari tanpaSaring items={p.pending.map((x) => (
                <label key={x.id} className="pilihbaris">
                  <input type="checkbox" name="ids" value={x.id} />
                  <span className="mono">{x.resiNo}</span>
                  <ArahBadge arah={x.arah} kota={p.kota} namaTujuan={x.regency} />
                  <span className="muted">{x.koli} koli</span>
                </label>
              ))} />
              <div className="pilihaksi">
                {p.gudang.map((g, i) => (
                  <button key={g.id} type="submit" name="gudang" value={g.id} className={i === 0 ? "btn" : "btn ghost"}>Masuk {g.nama}</button>
                ))}
              </div>
            </form>
          )}
          {!bisaTempatkan && <Daftar p={sp.hal} path="/app/gudang" params={{ tab }} satuan="resi" kelas="stack" tanpaCari tanpaSaring items={p.pending.map((x) => (
            <form key={x.id} action={bypassPic} className="stack gdgbaris">
              <div className="pilihbaris">
                <span className="mono">{x.resiNo}</span>
                <ArahBadge arah={x.arah} kota={p.kota} namaTujuan={x.regency} />
                <span className="muted">{x.koli} koli</span>
              </div>
              <input type="hidden" name="id" value={x.id} />
              <input name="alasan" required minLength={5} placeholder="Alasan bypass (wajib)" aria-label="Alasan bypass" />
              <button type="submit" className="btn ghost">Bypass: langsung siap kirim</button>
            </form>
          ))} />}
        </section>
      )}
      {p && tab === "qc" && (
        <section className="stack">
          {p.qc.length === 0 && <div className="card"><p className="muted" style={{ margin: 0 }}>Belum ada barang yang menunggu QC.</p></div>}
          <Daftar p={sp.hal} path="/app/gudang" params={{ tab }} satuan="resi" kelas="stack" tanpaCari tanpaSaring items={p.qc.map((x) => (
            <form key={x.id} action={simpanQc} className="card stack">
              <div className="pilihbaris">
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
              <FotoRusak />
              <button type="submit" className="btn">Simpan hasil QC</button>
            </form>
          ))} />
        </section>
      )}
    </main>
  );
}
