import type { Metadata } from "next";
import Link from "next/link";
import BackLink from "@/components/BackLink";
import KopDok from "@/components/KopDok";
import UnduhPdfTombol from "@/components/UnduhPdfTombol";
import PrintButton from "@/components/PrintButton";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { rupiah, tanggal, tanggalWita } from "@/lib/brand";
import { KATEGORI_PENGELUARAN } from "@/lib/pengeluaran";

export const metadata: Metadata = { title: "Laporan pajak" };
export const dynamic = "force-dynamic";

type Rekap = {
  keluaran: { jumlahResi: number; jumlahBerPpn: number; total: number; ppn: number; dpp: number; dppBerPpn: number; items: { resiNo: string; invoiceNo: string | null; tgl: string; pelanggan: string; dpp: number; ppn: number; total: number }[] };
  masukan: { ppn: number; jumlah: number; items: { tgl: string; cabang: string; kategori: string; vendor: string | null; noNota: string | null; ppn: number; jumlah: number }[] };
  labaRugi: { pendapatanDpp: number; hpp: number; biayaManifest: number; pengeluaran: number; perKategori: { kategori: string; jumlah: number }[] };
};
const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

/** Laporan pajak bulanan atau tahunan: PPN keluaran, PPN masukan, laba rugi ringkas. Estimasi bahan pelaporan, bukan pengganti faktur pajak resmi. */
export default async function LaporanPajak({ searchParams }: { searchParams: Promise<{ j?: string; p?: string }> }) {
  await requireRole(["SUPER_ADMIN", "OWNER", "FINANCE"]);
  const sp = await searchParams;
  const [thn, bln] = tanggalWita().split("-").map(Number) as [number, number];
  const tahunan = sp.j === "tahun";
  let y = thn, m = bln;
  if (tahunan && /^\d{4}$/.test(sp.p ?? "")) y = Number(sp.p);
  if (!tahunan && /^\d{4}-\d{2}$/.test(sp.p ?? "")) { y = Number(sp.p!.slice(0, 4)); m = Math.min(12, Math.max(1, Number(sp.p!.slice(5)))); }
  const pad = (n: number) => String(n).padStart(2, "0");
  const dari = tahunan ? `${y}-01-01` : `${y}-${pad(m)}-01`;
  const penuh = tahunan ? `${y}-12-31` : new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
  const hariIni = tanggalWita(), sampai = penuh > hariIni ? hariIni : penuh;
  const judul = tahunan ? `Tahun ${y}` : `${BULAN[m - 1]} ${y}`;
  const r = await staffRpc<Rekap>("finance_pajak_rekap", { p_dari: dari, p_sampai: sampai });
  const d = r.data;
  const pilih = tahunan
    ? [thn, thn - 1, thn - 2].map((v) => ({ t: String(v), href: `/app/keuangan/pajak?j=tahun&p=${v}`, on: v === y }))
    : Array.from({ length: 6 }, (_, i) => { const x = new Date(Date.UTC(thn, bln - 1 - i, 1)); return { yy: x.getUTCFullYear(), mm: x.getUTCMonth() + 1 }; }).map(({ yy, mm }) => ({ t: `${BULAN[mm - 1]!.slice(0, 3)} ${yy}`, href: `/app/keuangan/pajak?j=bulan&p=${yy}-${pad(mm)}`, on: yy === y && mm === m }));
  const lr = d?.labaRugi;
  const labaUsaha = lr ? lr.pendapatanDpp - lr.hpp - lr.biayaManifest - lr.pengeluaran : 0;
  const netPpn = d ? d.keluaran.ppn - d.masukan.ppn : 0;
  const tanpaPpn = d ? d.keluaran.jumlahResi - d.keluaran.jumlahBerPpn : 0;
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink href="/app/keuangan" ke="keuangan" />
      <div className="pghead"><div><h1>Laporan pajak</h1><p className="muted">Bahan pelaporan pajak per bulan atau tahun: PPN keluaran dari tagihan resi, PPN masukan dari nota pengeluaran, dan laba rugi ringkas. Ini estimasi dari data aplikasi, bukan pengganti faktur pajak resmi.</p></div></div>
      <nav className="chips kapsul" aria-label="Jenis laporan">
        <Link className={`chip ${!tahunan ? "on" : ""}`} href="/app/keuangan/pajak?j=bulan">Bulanan</Link>
        <Link className={`chip ${tahunan ? "on" : ""}`} href="/app/keuangan/pajak?j=tahun">Tahunan</Link>
      </nav>
      <nav className="chips kapsul" aria-label="Pilih periode">{pilih.map((c) => <Link key={c.href} className={`chip ${c.on ? "on" : ""}`} href={c.href}>{c.t}</Link>)}</nav>
      {r.error && <div className="err">{r.error}</div>}
      {d && lr && (
        <>
          <p className="stack" style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}><UnduhPdfTombol /><PrintButton unduh={false} /></p>
          <article className="docprint rinci-root" data-noresp>
            <KopDok />
            <h1>LAPORAN PAJAK</h1>
            <p><b>{judul}</b> · {tanggal(dari)} sampai {tanggal(sampai)}{sampai < penuh ? " (periode berjalan)" : ""} · dibuat {tanggal(hariIni)}</p>

            <h2>1. Ringkasan PPN</h2>
            <div style={{ overflowX: "auto" }}><table data-noresp><tbody>
              <tr><td>PPN keluaran (dari tagihan resi)</td><td className="num"><b>{rupiah(d.keluaran.ppn)}</b></td></tr>
              <tr><td>PPN masukan (dari nota pengeluaran)</td><td className="num"><b>{rupiah(d.masukan.ppn)}</b></td></tr>
              <tr><td>{netPpn >= 0 ? "Estimasi PPN kurang bayar" : "Estimasi PPN lebih bayar"}</td><td className="num"><b>{rupiah(Math.abs(netPpn))}</b></td></tr>
              <tr><td>DPP resi ber-PPN</td><td className="num">{rupiah(d.keluaran.dppBerPpn)}</td></tr>
              <tr><td>Resi pada periode / ber-PPN</td><td className="num">{d.keluaran.jumlahResi} / {d.keluaran.jumlahBerPpn}</td></tr>
            </tbody></table></div>
            {tanpaPpn > 0 && <p className="muted" style={{ fontSize: 12 }}>{tanpaPpn} resi tanpa PPN (perorangan atau pelanggan tanpa faktur) tidak masuk daftar PPN keluaran.</p>}

            <h2 style={{ marginTop: 14 }}>2. Laba rugi ringkas</h2>
            <div style={{ overflowX: "auto" }}><table data-noresp><tbody>
              <tr><td>Pendapatan (di luar PPN)</td><td className="num">{rupiah(lr.pendapatanDpp)}</td></tr>
              <tr><td>HPP vendor</td><td className="num">- {rupiah(lr.hpp)}</td></tr>
              <tr><td>Biaya manifest</td><td className="num">- {rupiah(lr.biayaManifest)}</td></tr>
              <tr><td>Pengeluaran cabang</td><td className="num">- {rupiah(lr.pengeluaran)}</td></tr>
              <tr><td><b>Laba usaha sebelum pajak penghasilan</b></td><td className="num"><b>{rupiah(labaUsaha)}</b></td></tr>
            </tbody></table></div>
            {lr.perKategori.length > 0 && (
              <>
                <h3 style={{ margin: "10px 0 4px", fontSize: 14 }}>Pengeluaran per kategori</h3>
                <div style={{ overflowX: "auto" }}><table data-noresp><tbody>{lr.perKategori.map((k) => <tr key={k.kategori}><td>{KATEGORI_PENGELUARAN[k.kategori] ?? k.kategori}</td><td className="num">{rupiah(k.jumlah)}</td></tr>)}</tbody></table></div>
              </>
            )}

            <h2 style={{ marginTop: 14 }}>3. Daftar PPN keluaran</h2>
            {d.keluaran.items.length === 0 ? <p className="muted">Tidak ada tagihan ber-PPN pada periode ini.</p> : (
              <div style={{ overflowX: "auto" }}><table data-noresp><thead><tr><th>Tanggal</th><th>Resi / tagihan</th><th>Pelanggan</th><th className="num">DPP</th><th className="num">PPN</th><th className="num">Total</th></tr></thead>
                <tbody>{d.keluaran.items.map((x) => <tr key={x.resiNo}><td>{tanggal(x.tgl)}</td><td className="mono">{x.resiNo}{x.invoiceNo ? ` / ${x.invoiceNo}` : ""}</td><td>{x.pelanggan}</td><td className="num">{rupiah(x.dpp)}</td><td className="num">{rupiah(x.ppn)}</td><td className="num">{rupiah(x.total)}</td></tr>)}
                  <tr><td colSpan={3}><b>Jumlah</b></td><td className="num"><b>{rupiah(d.keluaran.dppBerPpn)}</b></td><td className="num"><b>{rupiah(d.keluaran.ppn)}</b></td><td className="num"><b>{rupiah(d.keluaran.dppBerPpn + d.keluaran.ppn)}</b></td></tr></tbody></table></div>
            )}

            <h2 style={{ marginTop: 14 }}>4. Daftar PPN masukan</h2>
            {d.masukan.items.length === 0 ? <p className="muted">Tidak ada nota pengeluaran ber-PPN pada periode ini.</p> : (
              <div style={{ overflowX: "auto" }}><table data-noresp><thead><tr><th>Tanggal</th><th>Cabang</th><th>Dibayar ke</th><th>Nota</th><th className="num">PPN</th><th className="num">Jumlah</th></tr></thead>
                <tbody>{d.masukan.items.map((x, i) => <tr key={i}><td>{tanggal(x.tgl)}</td><td>{x.cabang}</td><td>{x.vendor ?? "-"}</td><td className="mono">{x.noNota ?? "-"}</td><td className="num">{rupiah(x.ppn)}</td><td className="num">{rupiah(x.jumlah)}</td></tr>)}
                  <tr><td colSpan={4}><b>Jumlah</b></td><td className="num"><b>{rupiah(d.masukan.ppn)}</b></td><td className="num"><b>{rupiah(d.masukan.items.reduce((a, x) => a + x.jumlah, 0))}</b></td></tr></tbody></table></div>
            )}
            <p className="muted" style={{ marginTop: 12, fontSize: 12 }}>Catatan: PPN keluaran dihitung dari tagihan yang dicatat Kasir (atau tagihan Finance bila tidak ada tagihan Kasir). PPN masukan hanya dari pengeluaran yang diisi kolom PPN-nya. HPP dan biaya manifest diambil dari laporan laba rugi per resi (hanya resi yang sudah punya invoice Finance), sehingga laba usaha bisa terlihat lebih tinggi bila ada resi Kasir tanpa HPP tercatat. Pendapatan di sini mencakup semua tagihan Kasir dan invoice, jadi bisa berbeda dari omzet di laporan KPI. NPWP pelanggan tidak dicetak di laporan ini; isi faktur pajak resmi lewat Coretax.</p>
          </article>
        </>
      )}
    </main>
  );
}
