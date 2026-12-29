import type { Metadata } from "next";
import Link from "next/link";
import BackLink from "@/components/BackLink";
import KopDok from "@/components/KopDok";
import Daftar from "@/components/Daftar";
import SubmitButton from "@/components/SubmitButton";
import type { BarisJual } from "./jenis";
import { simpanFaktur, simpanNpwpPerusahaan } from "./actions";
import { kurang } from "@/lib/coretax";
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
export default async function LaporanPajak({ searchParams }: { searchParams: Promise<{ j?: string; p?: string; ok?: string; e?: string; hal?: string }> }) {
  const me = await requireRole(["SUPER_ADMIN", "OWNER", "FINANCE"]);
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
  const [r, pj, npwp] = await Promise.all([staffRpc<Rekap>("finance_pajak_rekap", { p_dari: dari, p_sampai: sampai }), staffRpc<BarisJual[]>("pajak_penjualan", { p_dari: dari, p_sampai: sampai }), staffRpc<{ npwp: string | null }>("pajak_penjual")]);
  const jual = pj.data ?? [];
  const jum = (f: "dpp" | "ppn" | "pph23" | "total") => jual.reduce((a, x) => a + Number(x[f]), 0);
  const periode = { j: tahunan ? "tahun" : "bulan", p: tahunan ? String(y) : `${y}-${pad(m)}` };
  const tautUnduh = (f: string) => `/app/keuangan/pajak/unduh?f=${f}&dari=${dari}&sampai=${sampai}`;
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
      <div className="pghead noprint"><div><h1>Laporan pajak</h1><p className="muted">Bahan pelaporan pajak per bulan atau tahun: PPN keluaran dari tagihan resi, PPN masukan dari nota pengeluaran, dan laba rugi ringkas. Ini estimasi dari data aplikasi, bukan pengganti faktur pajak resmi.</p></div></div>
      <nav className="chips kapsul noprint" aria-label="Jenis laporan">
        <Link className={`chip ${!tahunan ? "on" : ""}`} href="/app/keuangan/pajak?j=bulan">Bulanan</Link>
        <Link className={`chip ${tahunan ? "on" : ""}`} href="/app/keuangan/pajak?j=tahun">Tahunan</Link>
      </nav>
      <nav className="chips kapsul noprint" aria-label="Pilih periode">{pilih.map((c) => <Link key={c.href} className={`chip ${c.on ? "on" : ""}`} href={c.href}>{c.t}</Link>)}</nav>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {(sp.e || r.error || pj.error) && <div className="err" role="alert">{sp.e ?? r.error ?? pj.error}</div>}
      {d && lr && (
        <>
          <section className="card stack noprint" style={{ gap: 8 }} aria-label="Unduh untuk akuntan">
            <b>Rekap penjualan untuk akuntan ({jual.length} resi)</b>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}><a className="btn green" href={tautUnduh("xlsx")}>Unduh Excel</a><a className="btn ghost" href={tautUnduh("csv")}>Unduh CSV</a></div>
            {jual.length > 0 && me.role !== "OWNER" && (
              <details open={!!(sp.ok || sp.e || sp.hal)}><summary style={{ cursor: "pointer" }}>▾ Isi nomor faktur dan PPh 23</summary>
                <Daftar p={sp.hal} path="/app/keuangan/pajak" params={periode} satuan="resi" kelas="stack" items={jual.map((x) => (
                  <form key={x.shipmentId} action={simpanFaktur} className="card stack" style={{ gap: 4 }}>
                    <input type="hidden" name="id" value={x.shipmentId} /><input type="hidden" name="j" value={periode.j} /><input type="hidden" name="p" value={periode.p} />
                    <div><b className="mono">{x.invoiceNo ?? x.resiNo}</b></div>
                    <small className="muted">{x.pelanggan} · DPP {rupiah(x.dpp)} · {x.lunas ? "Lunas" : "Belum lunas"}</small>
                    <div className="rbrow">
                      <div className="rbf"><label className="f" htmlFor={`f-${x.shipmentId}`}>No faktur pajak</label><input id={`f-${x.shipmentId}`} name="faktur" maxLength={40} autoComplete="off" defaultValue={x.faktur ?? ""} /></div>
                      <div className="rbf"><label className="f" htmlFor={`h-${x.shipmentId}`}>PPh 23 (Rp)</label><input id={`h-${x.shipmentId}`} name="pph23" inputMode="numeric" autoComplete="off" defaultValue={x.pph23} /></div>
                    </div>
                    <SubmitButton className="btn ghost sm" steps={["Menyimpan…"]}>Simpan</SubmitButton>
                  </form>))} />
              </details>)}
          </section>
          <section className="card stack noprint" style={{ gap: 8 }} aria-label="Faktur pajak Coretax">
            <b style={{ display: "block" }}>Faktur pajak untuk Coretax (XML)</b>
            <small className="muted" style={{ display: "block" }}>{jual.filter((x) => !kurang(x)).length} dari {jual.filter((x) => x.ppn > 0).length} tagihan ber-PPN siap. Kode transaksi 05, tarif 1,1%. Cocokkan dengan konsultan pajak sebelum unggahan pertama.</small>
            {jual.some((x) => x.ppn > 0 && kurang(x)) && (
              <details><summary style={{ cursor: "pointer" }}>▾ Yang belum bisa masuk berkas</summary>
                <ul className="muted small">{jual.filter((x) => x.ppn > 0 && kurang(x)).slice(0, 50).map((x) => <li key={x.shipmentId}>{x.invoiceNo ?? x.resiNo} · {x.pelanggan}: {kurang(x)}</li>)}</ul>
                <Link href="/app/keuangan/pelanggan">Lengkapi data pelanggan</Link>
              </details>)}
            {me.role !== "OWNER" && (
              <form action={simpanNpwpPerusahaan} className="rbrow">
                <div className="rbf"><label className="f" htmlFor="npwp-pt">NPWP perusahaan (15 atau 16 angka)</label><input id="npwp-pt" name="npwp" inputMode="numeric" maxLength={25} autoComplete="off" required defaultValue={npwp.data?.npwp ?? ""} /></div>
                <SubmitButton className="btn ghost sm" steps={["Menyimpan…"]}>Simpan NPWP</SubmitButton>
              </form>)}
            {npwp.data?.npwp && jual.some((x) => !kurang(x)) && <a className="btn green" href={tautUnduh("xml")}>Unduh XML Coretax</a>}
          </section>
          <div className="noprint"><PrintButton label="Cetak laporan" /></div>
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

            <h2 style={{ marginTop: 14 }}>3. Rekap penjualan</h2>
            {jual.length === 0 ? <p className="muted">Tidak ada penjualan pada periode ini.</p> : (
              <div style={{ overflowX: "auto" }}><table data-noresp style={{ fontSize: 11 }}><thead><tr><th>Tanggal</th><th>Invoice / resi / faktur</th><th>Pelanggan / NPWP</th><th className="num">DPP</th><th className="num">PPN</th><th className="num">PPh 23</th><th className="num">Total</th><th>Status</th></tr></thead>
                <tbody>{jual.map((x) => <tr key={x.shipmentId}><td>{tanggal(x.tgl)}</td><td className="mono">{x.invoiceNo ?? "-"}<br />{x.resiNo}<br />{x.faktur ?? "faktur belum diisi"}</td><td>{x.pelanggan}<br />{x.npwp ?? "-"}</td><td className="num">{rupiah(x.dpp)}</td><td className="num">{rupiah(x.ppn)}</td><td className="num">{rupiah(x.pph23)}</td><td className="num">{rupiah(x.total)}</td><td>{x.lunas ? "Lunas" : "Belum"}</td></tr>)}
                  <tr><td colSpan={3}><b>Jumlah</b></td><td className="num"><b>{rupiah(jum("dpp"))}</b></td><td className="num"><b>{rupiah(jum("ppn"))}</b></td><td className="num"><b>{rupiah(jum("pph23"))}</b></td><td className="num"><b>{rupiah(jum("total"))}</b></td><td /></tr></tbody></table></div>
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
