import type { Metadata } from "next";
import Link from "next/link";
import BackLink from "@/components/BackLink";
import KopDok from "@/components/KopDok";
import UnduhPdfTombol from "@/components/UnduhPdfTombol";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { rupiah, tanggal, tanggalWita } from "@/lib/brand";

export const metadata: Metadata = { title: "Laporan KPI" };
export const dynamic = "force-dynamic";

type Ringkas = Record<"resiBaru" | "terkirim" | "dibatalkan" | "bermasalah" | "tagihan" | "omzet" | "terbayar" | "kasMasuk" | "belumLunas" | "jatuhTempo" | "rataTagihan" | "komisi" | "jemputBaru" | "klaimBaru" | "klaimTerbuka", number> & { rataHariKirim: number | null };
type K = { k: string; n: number; omzet?: number };
type Lap = { ringkas: Ringkas; harian: { d: string; resi: number; omzet: number }[]; cabang: (K & { type: string; terkirim: number })[]; rute: (K & { mode: string })[] };
const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const num = (n: number) => n.toLocaleString("id-ID");
const persen = (a: number, b: number) => (b > 0 ? `${Math.round((a / b) * 100)}%` : "-");
const delta = (now: number, was?: number) => {
  if (was === undefined) return "-";
  if (was === 0) return now > 0 ? "baru" : "sama";
  const d = Math.round(((now - was) / was) * 100);
  return d === 0 ? "sama" : `${d > 0 ? "+" : ""}${d}%`;
};

/** Laporan KPI dan performa bulanan atau tahunan, siap diunduh sebagai PDF A4 atau dicetak. Data dari laporan pemilik (owner_report). */
export default async function LaporanKpi({ searchParams }: { searchParams: Promise<{ j?: string; p?: string }> }) {
  await requireRole(["SUPER_ADMIN", "OWNER", "FINANCE"]);
  const sp = await searchParams;
  const [thn, bln] = tanggalWita().split("-").map(Number) as [number, number];
  const tahunan = sp.j === "tahun";
  let y = thn, m = bln;
  if (tahunan && /^\d{4}$/.test(sp.p ?? "")) y = Number(sp.p);
  if (!tahunan && /^\d{4}-\d{2}$/.test(sp.p ?? "")) { y = Number(sp.p!.slice(0, 4)); m = Math.min(12, Math.max(1, Number(sp.p!.slice(5)))); }
  const pad = (n: number) => String(n).padStart(2, "0");
  const akhirBln = (yy: number, mm: number) => new Date(Date.UTC(yy, mm, 0)).toISOString().slice(0, 10);
  const dari = tahunan ? `${y}-01-01` : `${y}-${pad(m)}-01`;
  const sampaiPenuh = tahunan ? `${y}-12-31` : akhirBln(y, m);
  const hariIni = tanggalWita();
  const sampai = sampaiPenuh > hariIni ? hariIni : sampaiPenuh;
  const [py, pm] = tahunan ? [y - 1, 1] : m === 1 ? [y - 1, 12] : [y, m - 1];
  const pDari = tahunan ? `${py}-01-01` : `${py}-${pad(pm)}-01`, pSampai = tahunan ? `${py}-12-31` : akhirBln(py, pm);
  const judulPeriode = tahunan ? `Tahun ${y}` : `${BULAN[m - 1]} ${y}`;
  const judulLalu = tahunan ? `Tahun ${py}` : `${BULAN[pm - 1]} ${py}`;
  const [r, prev] = await Promise.all([
    staffRpc<Lap>("owner_report", { p_from: dari, p_to: sampai }),
    dari > hariIni ? Promise.resolve({ data: null, error: null }) : staffRpc<Lap>("owner_report", { p_from: pDari, p_to: pSampai }),
  ]);
  const k = r.data?.ringkas, kp = prev.data?.ringkas;
  const bulanan = tahunan && r.data ? Array.from({ length: 12 }, (_, i) => {
    const kunci = `${y}-${pad(i + 1)}`; const hr = r.data!.harian.filter((x) => x.d.startsWith(kunci));
    return { nama: BULAN[i]!, resi: hr.reduce((a, x) => a + Number(x.resi), 0), omzet: hr.reduce((a, x) => a + Number(x.omzet), 0) };
  }) : [];
  const baris: { t: string; f: (x: Ringkas) => string; n: (x: Ringkas) => number | null; baikNaik: boolean | null }[] = [
    { t: "Resi dibuat", f: (x) => num(x.resiBaru), n: (x) => x.resiBaru, baikNaik: true },
    { t: "Barang sampai ke penerima", f: (x) => num(x.terkirim), n: (x) => x.terkirim, baikNaik: true },
    { t: "Tingkat barang sampai (terhadap resi dibuat)", f: (x) => persen(x.terkirim, x.resiBaru), n: () => null, baikNaik: null },
    { t: "Rata-rata lama pengiriman", f: (x) => (x.rataHariKirim != null ? `${String(x.rataHariKirim).replace(".", ",")} hari` : "-"), n: (x) => x.rataHariKirim, baikNaik: false },
    { t: "Resi dibatalkan", f: (x) => num(x.dibatalkan), n: (x) => x.dibatalkan, baikNaik: false },
    { t: "Resi bermasalah", f: (x) => num(x.bermasalah), n: (x) => x.bermasalah, baikNaik: false },
    { t: "Omzet (tagihan dibuat)", f: (x) => rupiah(x.omzet), n: (x) => x.omzet, baikNaik: true },
    { t: "Uang masuk", f: (x) => rupiah(x.kasMasuk), n: (x) => x.kasMasuk, baikNaik: true },
    { t: "Sudah dibayar dari omzet", f: (x) => persen(x.terbayar, x.omzet), n: () => null, baikNaik: null },
    { t: "Rata-rata per tagihan", f: (x) => rupiah(x.rataTagihan), n: (x) => x.rataTagihan, baikNaik: true },
    { t: "Piutang belum lunas", f: (x) => rupiah(x.belumLunas), n: (x) => x.belumLunas, baikNaik: false },
    { t: "Piutang lewat jatuh tempo", f: (x) => rupiah(x.jatuhTempo), n: (x) => x.jatuhTempo, baikNaik: false },
    { t: "Komisi mitra terhitung", f: (x) => rupiah(x.komisi), n: (x) => x.komisi, baikNaik: null },
    { t: "Pesanan jemput dari website", f: (x) => num(x.jemputBaru), n: (x) => x.jemputBaru, baikNaik: true },
    { t: "Klaim dan keluhan baru", f: (x) => num(x.klaimBaru), n: (x) => x.klaimBaru, baikNaik: false },
  ];
  const pilih: { t: string; href: string; on: boolean }[] = tahunan
    ? [y + 1, y, y - 1, y - 2].filter((v) => v <= thn).map((v) => ({ t: String(v), href: `/app/laporan/kpi?j=tahun&p=${v}`, on: v === y }))
    : Array.from({ length: 6 }, (_, i) => { const d = new Date(Date.UTC(thn, bln - 1 - i, 1)); return { yy: d.getUTCFullYear(), mm: d.getUTCMonth() + 1 }; }).map(({ yy, mm }) => ({ t: `${BULAN[mm - 1]!.slice(0, 3)} ${yy}`, href: `/app/laporan/kpi?j=bulan&p=${yy}-${pad(mm)}`, on: yy === y && mm === m }));
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Laporan KPI dan performa</h1><p className="muted">Ringkasan angka kerja dan keuangan per bulan atau per tahun, dibandingkan dengan periode sebelumnya. Unduh sebagai PDF untuk arsip atau rapat.</p></div></div>
      <nav className="chips kapsul" aria-label="Jenis laporan">
        <Link className={`chip ${!tahunan ? "on" : ""}`} href="/app/laporan/kpi?j=bulan">Bulanan</Link>
        <Link className={`chip ${tahunan ? "on" : ""}`} href="/app/laporan/kpi?j=tahun">Tahunan</Link>
      </nav>
      <nav className="chips kapsul" aria-label="Pilih periode">
        {pilih.map((c) => <Link key={c.href} className={`chip ${c.on ? "on" : ""}`} href={c.href}>{c.t}</Link>)}
      </nav>
      {r.error && <div className="err">{r.error}</div>}
      {k && r.data && (
        <>
          <p><UnduhPdfTombol /></p>
          <article className="docprint rinci-root" data-noresp>
            <KopDok />
            <h1>LAPORAN KPI DAN PERFORMA</h1>
            <p><b>{judulPeriode}</b> · {tanggal(dari)} sampai {tanggal(sampai)}{sampai < sampaiPenuh ? " (periode berjalan)" : ""}<br />Pembanding: {judulLalu}. Dibuat {tanggal(hariIni)}.</p>
            <div style={{ overflowX: "auto" }}><table data-noresp>
              <thead><tr><th>Indikator</th><th className="num">{judulPeriode}</th><th className="num">{judulLalu}</th><th className="num">Perubahan</th></tr></thead>
              <tbody>{baris.map((b) => {
                const a = b.n(k), z = kp ? b.n(kp) : null;
                return <tr key={b.t}><td>{b.t}</td><td className="num"><b>{b.f(k)}</b></td><td className="num">{kp ? b.f(kp) : "-"}</td><td className="num">{a != null && z != null ? delta(a, z) : "-"}</td></tr>;
              })}</tbody>
            </table></div>
            {tahunan && (
              <>
                <h2 style={{ marginTop: 14 }}>Per bulan</h2>
                <div style={{ overflowX: "auto" }}><table data-noresp><thead><tr><th>Bulan</th><th className="num">Resi dibuat</th><th className="num">Omzet</th></tr></thead>
                  <tbody>{bulanan.map((b) => <tr key={b.nama}><td>{b.nama}</td><td className="num">{num(b.resi)}</td><td className="num">{rupiah(b.omzet)}</td></tr>)}
                    <tr><td><b>Jumlah</b></td><td className="num"><b>{num(bulanan.reduce((a, b) => a + b.resi, 0))}</b></td><td className="num"><b>{rupiah(bulanan.reduce((a, b) => a + b.omzet, 0))}</b></td></tr></tbody></table></div>
              </>
            )}
            {r.data.cabang.length > 0 && (
              <>
                <h2 style={{ marginTop: 14 }}>Per cabang</h2>
                <div style={{ overflowX: "auto" }}><table data-noresp><thead><tr><th>Cabang</th><th className="num">Resi</th><th className="num">Sampai</th><th className="num">Omzet</th></tr></thead>
                  <tbody>{r.data.cabang.slice(0, 10).map((c) => <tr key={c.k}><td>{c.k}</td><td className="num">{num(c.n)}</td><td className="num">{num(c.terkirim)}</td><td className="num">{rupiah(c.omzet ?? 0)}</td></tr>)}</tbody></table></div>
              </>
            )}
            {r.data.rute.length > 0 && (
              <>
                <h2 style={{ marginTop: 14 }}>Rute terbanyak</h2>
                <div style={{ overflowX: "auto" }}><table data-noresp><thead><tr><th>Rute</th><th className="num">Resi</th><th className="num">Omzet</th></tr></thead>
                  <tbody>{r.data.rute.slice(0, 8).map((c) => <tr key={c.k}><td>{c.k}</td><td className="num">{num(c.n)}</td><td className="num">{rupiah(c.omzet ?? 0)}</td></tr>)}</tbody></table></div>
              </>
            )}
            <p className="muted" style={{ marginTop: 12, fontSize: 12 }}>Omzet = total tagihan yang dibuat pada periode. Uang masuk = pembayaran yang diterima pada periode. Piutang dihitung per hari laporan dibuat.</p>
          </article>
        </>
      )}
    </main>
  );
}
