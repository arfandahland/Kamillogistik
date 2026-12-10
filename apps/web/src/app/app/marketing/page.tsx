import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { statusLabel, type AnyStatus } from "@kamil/core";
import Icon from "@/components/Icon";
import StatRow from "@/components/StatRow";
import Daftar from "@/components/Daftar";
import BackLink from "@/components/BackLink";
import BatasData from "@/components/BatasData";
import SubmitButton from "@/components/SubmitButton";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { rupiah, tanggal } from "@/lib/brand";
import { simpanTargetMarketing } from "./actions";

export const metadata: Metadata = { title: "Penjualan Marketing" };
type Dash = { id: string; nama: string; bulan: string; target: number | null; resi: number; resiHariIni: number; omzet: number; lunas: number; tren: { d: string; n: number }[]; pelanggan: { nama: string; resi: number; omzet: number }[] };
type Resi = { id: string; resiNo: string; at: string; pelanggan: string; tujuan: string; status: AnyStatus; total: number | null; invoiceStatus: string | null };
const BAYAR: Record<string, { t: string; cls: string }> = { PAID: { t: "Lunas", cls: "done" }, UNPAID: { t: "Belum lunas", cls: "late" }, PARTIAL: { t: "Dibayar sebagian", cls: "part" } };

export default async function Marketing({ searchParams }: { searchParams: Promise<{ u?: string; hal?: string; e?: string; ok?: string }> }) {
  const me = await requireRole(["MARKETING", "SUPER_ADMIN", "OWNER", "FINANCE", "FINANCE_CABANG", "KEPALA_CABANG"]);
  const sp = await searchParams;
  const sendiri = me.role === "MARKETING";
  const u = /^[0-9a-f-]{36}$/i.test(sp.u ?? "") ? sp.u! : null;
  if (!sendiri && !u) redirect("/app/marketing/laporan");
  const [d, l, pk, km] = await Promise.all([
    staffRpc<Dash>("marketing_dashboard", { p_user: u }),
    staffRpc<Resi[]>("marketing_resi_list", { p_user: u, p_limit: 300 }),
    sendiri ? staffRpc<{ id: string; nama: string; omzet: number; resi: number; saya: boolean }[]>("marketing_peringkat") : Promise.resolve({ data: null }),
    sendiri ? staffRpc<{ diatur: boolean; persen: number; omzet: number; komisi: number }>("marketing_komisi_saya") : Promise.resolve({ data: null }),
  ]);
  if (!d.data) return <main className="wrap"><div className="err" role="alert">{d.error ?? "Data marketing belum tersedia."}</div></main>;
  const x = d.data, rows = l.data ?? [];
  const capaian = x.target ? Math.min(100, Math.round((x.omzet / x.target) * 100)) : null;
  const bulan = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "Asia/Makassar" }).format(new Date(x.bulan));
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      {!sendiri && <BackLink href="/app/marketing/laporan" label="Laporan marketing" />}
      <div className="pghead"><div><h1>{sendiri ? "Penjualan saya" : x.nama}</h1><p className="muted">Resi yang Anda tangani, omzet, dan capaian target {bulan}.</p></div></div>
      {sp.e && <div className="err" role="alert">{sp.e}</div>}
      {sp.ok && <div className="ok" role="status">Target tersimpan.</div>}
      <StatRow items={[
        { ikon: "box", n: x.resi, label: "Resi bulan ini", sub: `${x.resiHariIni} hari ini` },
        { ikon: "cash", n: rupiah(x.omzet), label: "Omzet bulan ini" },
        { ikon: "check", n: rupiah(x.lunas), label: "Sudah lunas" },
        { ikon: "chart", n: capaian == null ? "-" : `${capaian}%`, label: "Capaian target", sub: x.target ? `Target ${rupiah(x.target)}` : "Target belum diatur", warm: capaian != null && capaian < 50 },
      ]} />
      {capaian != null && <div className="card" role="img" aria-label={`Capaian target ${capaian} persen`}><div className="progbar"><i style={{ width: `${capaian}%` }} /></div></div>}
      {me.role === "SUPER_ADMIN" && (
        <form action={simpanTargetMarketing} className="card stack">
          <input type="hidden" name="id" value={x.id} />
          <label className="f" htmlFor="target">Target omzet bulan ini (Rp)</label>
          <input id="target" name="target" inputMode="numeric" defaultValue={x.target ?? ""} placeholder="Contoh 50000000" />
          <SubmitButton className="btn sm">Simpan target</SubmitButton>
        </form>
      )}
      {x.pelanggan.length > 0 && (
        <section className="card stack"><h2 style={{ margin: 0 }}>Pelanggan teratas bulan ini</h2>
          <ul className="plain">{x.pelanggan.map((p) => <li key={p.nama}><b>{p.nama}</b> <span className="muted">{p.resi} resi · {rupiah(p.omzet)}</span></li>)}</ul>
        </section>
      )}
      {km.data && (
        <section className="card stack" aria-label="Komisi saya"><h2 style={{ margin: 0 }}>Komisi saya bulan ini</h2>
          {km.data.diatur
            ? <p style={{ margin: 0 }}><b>{rupiah(km.data.komisi)}</b> <span className="muted">({km.data.persen}% dari omzet {rupiah(km.data.omzet)})</span></p>
            : <p className="muted" style={{ margin: 0 }}>Persen komisi Anda belum diatur oleh pimpinan.</p>}
        </section>
      )}
      {pk.data && pk.data.length > 0 && (
        <section className="card stack" aria-label="Peringkat marketing bulan ini"><h2 style={{ margin: 0 }}>Peringkat bulan ini</h2>
          <ol className="plain">{pk.data.map((m, i) => <li key={m.id}><b>{i + 1}. {m.nama}{m.saya ? " (Anda)" : ""}</b> <span className="muted">{rupiah(m.omzet)} · {m.resi} resi</span></li>)}</ol>
        </section>
      )}
      {(() => {
        const tagih = rows.filter((r) => r.invoiceStatus === "UNPAID" || r.invoiceStatus === "PARTIAL");
        if (!tagih.length) return null;
        const per = new Map<string, { n: number; total: number }>();
        tagih.forEach((r) => { const v = per.get(r.pelanggan) ?? { n: 0, total: 0 }; v.n += 1; v.total += Number(r.total ?? 0); per.set(r.pelanggan, v); });
        return (
          <section className="card stack" aria-label="Tagihan pelanggan saya"><h2 style={{ margin: 0 }}>Tagihan pelanggan saya</h2>
            <p className="muted" style={{ margin: 0 }}>Pelanggan Anda yang belum lunas. Ingatkan mereka agar barang lancar.</p>
            <ul className="plain">{[...per.entries()].map(([nama, v]) => <li key={nama}><b>{nama}</b> <span className="muted">{v.n} resi · {rupiah(v.total)}</span></li>)}</ul>
          </section>
        );
      })()}
      <h2 style={{ margin: "8px 0 0" }}>Resi yang ditangani</h2>
      <BatasData n={rows.length} batas={300} satuan="resi" />
      {rows.length === 0 ? <p className="muted">Belum ada resi. Kasir akan memilih nama Anda saat membuat resi pelanggan Anda.</p> : (
        <Daftar p={sp.hal} path="/app/marketing" params={{ u }} kelas="rlist stagger" satuan="resi" items={rows.map((r) => {
          const b = r.invoiceStatus ? BAYAR[r.invoiceStatus] : null;
          return (
            <div key={r.id} className="card resi" data-tgl={r.at.slice(0, 10)}>
              <span className="ic"><Icon name="box" size={24} /></span>
              <span className="meta">
                <span className="toprow"><b className="no">{r.resiNo}</b>{b ? <span className={`pill ${b.cls}`}>{b.t}</span> : <span className="pill new">{statusLabel(r.status)}</span>}</span>
                <small>{r.pelanggan} → {r.tujuan}</small>
                <small>{tanggal(r.at)}{r.total != null ? ` · ${rupiah(r.total)}` : " · belum ada tagihan"}</small>
              </span>
            </div>
          );
        })} />
      )}
      {!sendiri && <Link href="/app/marketing/laporan" className="btn ghost sm">Kembali ke laporan semua marketing</Link>}
    </main>
  );
}
