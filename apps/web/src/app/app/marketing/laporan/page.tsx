import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import Daftar from "@/components/Daftar";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { rupiah } from "@/lib/brand";

export const metadata: Metadata = { title: "Laporan Marketing" };
type Baris = { id: string; nama: string; cabang: string | null; resi: number; omzet: number; target: number | null };
type Lap = { dari: string; sampai: string; baris: Baris[]; tanpaMarketing: number };

export default async function LaporanMarketing({ searchParams }: { searchParams: Promise<{ dari?: string; sampai?: string; hal?: string }> }) {
  const me = await requireRole(["SUPER_ADMIN", "OWNER", "FINANCE", "FINANCE_CABANG", "KEPALA_CABANG"]);
  const bisaAturKomisi = ["SUPER_ADMIN", "OWNER"].includes(me.role) || (me.role === "KEPALA_CABANG" && /jakarta/i.test(me.branchName ?? ""));
  const sp = await searchParams;
  const tgl = (v?: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v ?? "") ? v : null);
  const r = await staffRpc<Lap>("marketing_report", { p_from: tgl(sp.dari), p_to: tgl(sp.sampai) });
  if (!r.data) return <main className="wrap"><div className="err" role="alert">{r.error ?? "Laporan belum tersedia."}</div></main>;
  const { baris, tanpaMarketing, dari, sampai } = r.data;
  const totalResi = baris.reduce((a, b) => a + b.resi, 0), totalOmzet = baris.reduce((a, b) => a + b.omzet, 0);
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <div className="pghead"><div><h1>Laporan marketing</h1><p className="muted">Resi dan omzet per marketing, {dari} sampai {sampai}. Target dibandingkan pada bulan {sampai.slice(0, 7)}.</p></div></div>
      {bisaAturKomisi && <Link href="/app/marketing/komisi" className="btn ghost sm">Atur komisi marketing</Link>}
      <form className="card dp-tgl" method="get" aria-label="Rentang tanggal">
        <label>Dari <input type="date" name="dari" defaultValue={dari} /></label>
        <label>Sampai <input type="date" name="sampai" defaultValue={sampai} /></label>
        <button className="btn sm" type="submit">Terapkan</button>
      </form>
      <dl className="infogrid">
        <div><dt>Total resi bermarketing</dt><dd>{totalResi.toLocaleString("id-ID")}</dd></div>
        <div><dt>Total omzet</dt><dd>{rupiah(totalOmzet)}</dd></div>
        <div><dt>Resi tanpa marketing</dt><dd>{tanpaMarketing.toLocaleString("id-ID")}</dd></div>
      </dl>
      {baris.length === 0 ? <p className="muted">Belum ada akun marketing.</p> : (
        <Daftar p={sp.hal} path="/app/marketing/laporan" params={{ dari: sp.dari, sampai: sp.sampai }} kelas="rlist stagger" satuan="marketing" tanpaCari items={baris.map((b) => {
          const pct = b.target ? Math.round((b.omzet / b.target) * 100) : null;
          return (
            <Link key={b.id} href={`/app/marketing?u=${b.id}`} className="card resi lift">
              <span className="ic"><Icon name="user" size={24} /></span>
              <span className="meta">
                <span className="toprow"><b className="no">{b.nama}</b>{pct != null && <span className={`pill ${pct >= 100 ? "done" : pct >= 50 ? "part" : "late"}`}>{pct}% target</span>}</span>
                <small>{b.cabang ?? "Semua cabang"} · {b.resi.toLocaleString("id-ID")} resi</small>
                <small><b>{rupiah(b.omzet)}</b>{b.target ? ` dari target ${rupiah(b.target)}` : " · target belum diatur"}</small>
              </span>
              <Icon name="arrow" size={20} />
            </Link>
          );
        })} />
      )}
    </main>
  );
}
