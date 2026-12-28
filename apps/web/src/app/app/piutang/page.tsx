import Pager from "@/components/Pager";
import { halamanDari } from "@/lib/halaman";
import type { Metadata } from "next";
import StatRow from "@/components/StatRow";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { rupiah, tanggal } from "@/lib/brand";
import BackLink from "@/components/BackLink";

export const metadata: Metadata = { title: "Umur piutang" };
type Pel = { nama: string; tagihan: number; total: number; belum: number; d1_7: number; d8_30: number; d31_60: number; d60p: number; terlama: number };
type Lap = {
  total: number;
  bucket: { belum: number; d1_7: number; d8_30: number; d31_60: number; d60p: number };
  pelanggan: Pel[];
  tagihan: { invoiceNo: string; token: string; resiNo: string; pelanggan: string; sisa: number; jatuhTempo: string; telat: number }[];
};

/** Umur piutang: sisa tagihan yang belum lunas, dikelompokkan menurut lama lewat jatuh tempo. Angka dihitung dari pembayaran yang tidak dibatalkan. */
export default async function Piutang({ searchParams }: { searchParams: Promise<{ hal?: string; hal2?: string }> }) {
  await requireRole(["SUPER_ADMIN", "OWNER", "FINANCE"]);
  const r = await staffRpc<Lap>("piutang_umur");
  const d = r.data;
  const sp = await searchParams;
  const pl = halamanDari(d?.pelanggan ?? [], sp.hal), tg = halamanDari(d?.tagihan ?? [], sp.hal2);
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Umur piutang</h1>
        <p className="muted">Sisa tagihan yang belum dibayar, dikelompokkan menurut lama lewat jatuh tempo. Pengingat WhatsApp disiapkan di halaman Pesan WhatsApp.</p></div></div>
      {r.error && <div className="err">{r.error}</div>}
      {d && (
        <>
          <StatRow items={[
            { ikon: "cash", n: rupiah(d.total), label: "Total piutang" },
            { ikon: "clock", n: rupiah(d.bucket.belum), label: "Belum jatuh tempo" },
            { ikon: "alert", n: rupiah(d.bucket.d1_7), label: "Telat 1 sampai 7 hari", warm: d.bucket.d1_7 > 0 },
            { ikon: "alert", n: rupiah(d.bucket.d8_30), label: "Telat 8 sampai 30 hari", warm: d.bucket.d8_30 > 0 },
            { ikon: "alert", n: rupiah(d.bucket.d31_60 + d.bucket.d60p), label: "Telat lebih dari 30 hari", warm: d.bucket.d31_60 + d.bucket.d60p > 0 },
          ]} />
          <h2 style={{ margin: "6px 2px -4px" }}>Per pelanggan</h2>
          <div className="card" style={{ overflowX: "auto" }}>
            <table><thead><tr><th>Pelanggan</th><th>Tagihan</th><th>Belum jatuh tempo</th><th>1-7 hari</th><th>8-30 hari</th><th>31-60 hari</th><th>&gt; 60 hari</th><th>Total</th></tr></thead>
              <tbody>{pl.tampil.map((x) => <tr key={x.nama}><td><b>{x.nama}</b>{x.terlama > 0 && <small className="muted"> · terlama {x.terlama} hari</small>}</td><td>{x.tagihan}</td>
                <td>{rupiah(x.belum)}</td><td>{rupiah(x.d1_7)}</td><td>{rupiah(x.d8_30)}</td><td>{rupiah(x.d31_60)}</td><td>{rupiah(x.d60p)}</td><td><b>{rupiah(x.total)}</b></td></tr>)}
                {d.pelanggan.length === 0 && <tr><td colSpan={8} className="muted">Tidak ada piutang. Semua tagihan sudah lunas.</td></tr>}</tbody></table>
          </div>
          <Pager h={pl} path="/app/piutang" params={{ hal2: sp.hal2 }} satuan="pelanggan" />
          <h2 style={{ margin: "6px 2px -4px" }}>Tagihan lewat jatuh tempo (paling lama di atas)</h2>
          <div className="card" style={{ overflowX: "auto" }}>
            <table><thead><tr><th>Invoice</th><th>Resi</th><th>Pelanggan</th><th>Jatuh tempo</th><th>Telat</th><th>Sisa</th></tr></thead>
              <tbody>{tg.tampil.map((x) => <tr key={x.invoiceNo}><td><a href={`/invoice/${x.token}`}><b>{x.invoiceNo}</b></a></td><td>{x.resiNo}</td><td>{x.pelanggan}</td><td>{tanggal(x.jatuhTempo)}</td><td>{x.telat} hari</td><td><b>{rupiah(x.sisa)}</b></td></tr>)}
                {d.tagihan.length === 0 && <tr><td colSpan={6} className="muted">Tidak ada tagihan yang lewat jatuh tempo.</td></tr>}</tbody></table>
          </div>
          <Pager h={tg} path="/app/piutang" params={{ hal: sp.hal }} param="hal2" satuan="tagihan" />
        </>
      )}
    </main>
  );
}
