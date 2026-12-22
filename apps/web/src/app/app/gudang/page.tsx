import type { Metadata } from "next";
import Link from "next/link";
import { staffRpc } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import BackLink from "@/components/BackLink";
import StatRow from "@/components/StatRow";
import PilihSemua from "@/components/PilihSemua";
import StatusPill from "@/components/ui/StatusPill";
import ArahBadge from "@/components/ui/ArahBadge";
import FotoDokumen from "@/components/FotoDokumen";
import Daftar from "@/components/Daftar";
import { tempatkanResi, simpanQc, bypassPic, pilihTerusan } from "./actions";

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
  const tab = sp.tab === "qc" && bisaTempatkan ? "qc" : sp.tab === "terusan" && bisaTempatkan ? "terusan" : "placement";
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
          <Link aria-current={tab === "terusan" ? "page" : undefined} className={tab === "terusan" ? "on" : ""} href="/app/gudang?tab=terusan">Terusan ({p?.terusan?.length ?? 0})</Link>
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
              <button type="submit" className="btn">Simpan hasil QC</button>
            </form>
          ))} />
        </section>
      )}
      {p && tab === "terusan" && (
        <section className="stack">
          {(p.terusan ?? []).length === 0 && <div className="card"><p className="muted" style={{ margin: 0 }}>Tidak ada barang TRANSIT yang menunggu diteruskan. Resi muncul di sini setelah QC Lolos.</p></div>}
          {(p.terusan ?? []).map((x) => (
            <form key={x.id} action={pilihTerusan} className="card stack">
              <input type="hidden" name="id" value={x.id} />
              <div className="toprow"><b className="no">{x.resiNo}</b><ArahBadge arah="TRANSIT" namaTujuan={x.tujuan} /></div>
              <small className="muted">{x.koli} koli · nomor resi tetap sama sampai tujuan akhir.</small>
              <label className="f" htmlFor={`tm-${x.id}`}>Cara meneruskan</label>
              <select id={`tm-${x.id}`} name="mode" defaultValue="ARMADA"><option value="ARMADA">Armada sendiri (Kamil Logistik, Driver)</option><option value="MITRA">Mitra ekspedisi</option></select>
              <details><summary>Data mitra ekspedisi (wajib bila memilih mitra)</summary>
                <div className="stack">
                  <label className="f" htmlFor={`tn-${x.id}`}>Nama mitra</label><input id={`tn-${x.id}`} name="mitra" maxLength={80} autoComplete="off" />
                  <label className="f" htmlFor={`tr-${x.id}`}>Nomor resi mitra</label><input id={`tr-${x.id}`} name="mitra_resi" maxLength={60} autoComplete="off" />
                  <FotoDokumen label="Foto serah terima ke mitra" />
                </div></details>
              <button type="submit" className="btn">Simpan cara meneruskan</button>
            </form>
          ))}
        </section>
      )}
    </main>
  );
}
