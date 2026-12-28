import Pager from "@/components/Pager";
import { halamanDari } from "@/lib/halaman";
import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { tanggalWita } from "@/lib/brand";

export const metadata: Metadata = { title: "Cek SJ balik dan BAST" };
type Hari = { tgl: string; resi: number; sj_wajib: number; sj_terima_mv: number; sj_serah_finance: number; terkirim: number; bast_ada: number };
type Baris = { id: string; resiNo: string; tgl: string; asal: string; tujuan: string; status: string; sjWajib: boolean | null; sjStatus: string | null; sjSerahNo: string | null; terkirim: boolean; bastAda: boolean; kurangSj: boolean; kurangBast: boolean };
type Rekap = { harian: Hari[]; rincian: Baris[] };
const STATUS_SJ: Record<string, string> = { BELUM_KEMBALI: "Belum kembali", DALAM_PERJALANAN_BALIK: "Dalam perjalanan balik", DITERIMA_MV: "Di Divisi MV, belum ke Finance", BERMASALAH: "Bermasalah", HILANG: "Hilang", DISERAHKAN_FINANCE: "Sudah di Finance" };
const tgl = (d: string) => new Date(d + "T00:00:00+08:00").toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Makassar" });
const sel = (a: number, b: number) => (a === b ? "pill done" : "pill late");

export default async function CekSJ({ searchParams }: { searchParams: Promise<{ dari?: string; sampai?: string; hal?: string; hal2?: string }> }) {
  await requireRole(["SUPER_ADMIN", "OWNER", "FINANCE"]);
  const sp = await searchParams;
  const ok = (s?: string) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null);
  const hariIni = tanggalWita();
  const dari = ok(sp.dari) ?? tanggalWita(new Date(Date.now() - 6 * 864e5));
  const sampai = ok(sp.sampai) ?? hariIni;
  const r = await staffRpc<Rekap>("finance_sj_bast_rekap", { p_dari: dari, p_sampai: sampai, p_cabang: null });
  const h = r.data?.harian ?? [], rin = r.data?.rincian ?? [];
  const ph = halamanDari(h, sp.hal), pr = halamanDari(rin, sp.hal2);
  const jml = (k: keyof Hari) => h.reduce((a, x) => a + Number(x[k]), 0);
  const kartu = [
    { n: `${jml("sj_serah_finance")} / ${jml("sj_wajib")}`, t: "SJ balik sudah di Finance dari yang wajib kembali (menurut Kasir)", bad: jml("sj_serah_finance") < jml("sj_wajib") },
    { n: `${jml("bast_ada")} / ${jml("terkirim")}`, t: "Resi terkirim yang lembar BAST bertanda tangannya sudah difoto", bad: jml("bast_ada") < jml("terkirim") },
  ];
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink href="/app/keuangan" ke="keuangan" />
      <div className="pghead"><div><h1>Cek SJ balik dan BAST</h1><p className="muted">Patokannya pilihan Kasir saat membuat resi: surat jalan wajib kembali atau tidak. Bandingkan dengan yang benar-benar sudah sampai ke Finance, dan dengan lembar BAST yang sudah ditandatangani penerima.</p></div></div>
      {r.error && <div className="err">{r.error}</div>}
      <form method="get" className="card mvfilter">
        <div className="rbf"><label className="f" htmlFor="dari">Tanggal resi dari</label><input id="dari" name="dari" type="date" defaultValue={dari} max={hariIni} /></div>
        <div className="rbf"><label className="f" htmlFor="sampai">Sampai</label><input id="sampai" name="sampai" type="date" defaultValue={sampai} max={hariIni} /></div>
        <button className="btn ghost"><Icon name="search" size={18} /> Tampilkan</button>
      </form>
      <div className="admgrid">
        {kartu.map((k) => <div key={k.t} className="card"><b style={{ fontSize: 28 }}>{k.n}</b><br /><span className={k.bad ? "pill late" : "pill done"}>{k.bad ? "Belum cocok" : "Cocok"}</span><p className="muted">{k.t}</p></div>)}
      </div>
      <section className="card stack" aria-label="Rekap per tanggal">
        <h2>Per tanggal resi</h2>
        {h.length === 0 ? <p className="muted">Tidak ada resi pada rentang ini.</p> : (
          <div style={{ overflowX: "auto" }}><table data-noresp>
            <thead><tr><th>Tanggal</th><th className="r">Resi</th><th className="r">SJ wajib kembali</th><th className="r">Di MV</th><th className="r">Di Finance</th><th className="r">Terkirim</th><th className="r">BAST difoto</th></tr></thead>
            <tbody>{ph.tampil.map((x) => (
              <tr key={x.tgl}><td>{tgl(x.tgl)}</td><td className="r">{x.resi}</td><td className="r">{x.sj_wajib}</td><td className="r">{x.sj_terima_mv}</td>
                <td className="r"><span className={sel(x.sj_serah_finance, x.sj_wajib)}>{x.sj_serah_finance}</span></td><td className="r">{x.terkirim}</td>
                <td className="r"><span className={sel(x.bast_ada, x.terkirim)}>{x.bast_ada}</span></td></tr>
            ))}</tbody></table></div>
        )}
        <Pager h={ph} path="/app/keuangan/cek-sj" params={{ dari: sp.dari, sampai: sp.sampai, hal2: sp.hal2 }} satuan="tanggal" />
      </section>
      <section className="card stack" aria-label="Resi yang belum cocok">
        <h2>Resi yang perlu dicek ({rin.length})</h2>
        {rin.length === 0 ? <p className="muted">Semua cocok pada rentang ini.</p> : (
          <div style={{ overflowX: "auto" }}><table data-noresp>
            <thead><tr><th>Resi</th><th>Tanggal</th><th>Rute</th><th>Surat jalan balik</th><th>BAST</th></tr></thead>
            <tbody>{pr.tampil.map((x) => (
              <tr key={x.id}><td><Link href={`/app/resi/${x.id}`}><b className="mono">{x.resiNo}</b></Link></td><td>{tgl(x.tgl)}</td><td>{x.asal} → {x.tujuan}</td>
                <td>{x.kurangSj ? <span className="pill late">{STATUS_SJ[x.sjStatus ?? ""] ?? "Belum dipantau"}</span> : "-"}</td>
                <td>{x.kurangBast ? <span className="pill late">Lembar belum difoto</span> : "-"}</td></tr>
            ))}</tbody></table></div>
        )}
        <Pager h={pr} path="/app/keuangan/cek-sj" params={{ dari: sp.dari, sampai: sp.sampai, hal: sp.hal }} param="hal2" satuan="resi" />
      </section>
    </main>
  );
}
