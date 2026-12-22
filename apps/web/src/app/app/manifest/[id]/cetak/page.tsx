import { requireRole } from "@/lib/auth";
import { PERAN_MANIFEST } from "@/lib/peranManifest";
import type { Metadata } from "next";
import Link from "next/link";
import { MANIFEST_STATUS_LABEL, MODA_LABEL } from "@kamil/core";
import PrintButton from "@/components/PrintButton";
import KopDok from "@/components/KopDok";
import FootDok from "@/components/FootDok";
import Icon from "@/components/Icon";
import { BarDok, QrDok } from "@/components/KodeDok";
import { tanggalWaktu } from "@/lib/brand";
import { staffRpc } from "@/lib/supabase/server";
import BackLink from "@/components/BackLink";
/** Segel otomatis (AUTO-…) bukan segel asli: PIC mengisi segel asli saat mengunci kontainer. */
const segel = (s: string | null) => (!s ? "-" : s.startsWith("AUTO-") ? "Menyusul (dikunci PIC)" : s);

export const metadata: Metadata = { title: "Cetak Manifest" };
export const dynamic = "force-dynamic";
type M = { id: string; code: string; status: string; mode: "LAUT" | "DARAT" | "UDARA"; seal: string | null; container: string | null; carrier: string | null; departureAt: string | null; eta: string | null; createdAt: string; sjTujuan?: "KONTAINER" | "CURAH" | null;
  origin: { city: string; name: string }; dest: { city: string; name: string }; shipments: { id: string; resiNo: string; receiver: string; sender?: string | null; isi?: string | null; basis?: string | null; items: { barcode: string; kg: number | null; cbm?: number }[] }[]; totals: { cbm?: number; resi: number; items: number; kg: number } };

export default async function CetakManifest({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ jenis?: string }> }) {
  await requireRole(PERAN_MANIFEST);
  const { id } = await params;
  const pelayaran = (await searchParams).jenis === "pelayaran"; // salinan untuk pelayaran: hanya volume, tanpa berat dan data pengirim/penerima
  const r = await staffRpc<M>("manifest_get", { p_id: id });
  if (r.error || !r.data) return <main className="wrap section stack"><div className="err">{r.error ?? "Manifest tidak ditemukan."}</div></main>;
  const m = r.data;
  return (
    <main className="wrap section stack">
      <BackLink href={`/app/manifest/${id}`} ke="manifest" />
      <div className="noprint resiact"><PrintButton label="Cetak manifest" /></div>
      <article className="docprint">
        {!pelayaran && <KopDok />}
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "start" }}>
          <div>
            <h1>{pelayaran ? "MANIFEST VOLUME MUATAN" : "MANIFEST MUATAN"} · {MODA_LABEL[m.mode].toUpperCase()}</h1>
            <b style={{ fontFamily: "ui-monospace, Menlo, monospace", wordBreak: "break-all" }}>{m.code}</b>
            <div style={{ marginTop: 6, fontSize: 13 }}>{pelayaran ? MANIFEST_STATUS_LABEL[m.status] : `Kamil Logistik Express · ${MANIFEST_STATUS_LABEL[m.status]}`}</div>
          </div>
          <QrDok kode={m.code} />
        </div>
        <BarDok kode={m.code} />
        <table><tbody>
          <tr><th>Asal</th><td>{m.origin.name} ({m.origin.city})</td><th>Tujuan</th><td>{m.dest.name} ({m.dest.city})</td></tr>
          <tr><th>Kontainer / AWB</th><td>{m.container ?? "-"}</td><th>{m.mode === "UDARA" ? "Penerbangan" : m.mode === "DARAT" ? "Truk" : "Kapal"}</th><td>{m.carrier ?? "-"}</td></tr>
          <tr><th>Nomor segel</th><td>{m.sjTujuan === "CURAH" && !m.seal ? "Kapal curah, tanpa segel" : segel(m.seal)}</td><th>Berangkat / tiba</th><td>{m.departureAt ? tanggalWaktu(m.departureAt) : "-"} / {m.eta ? tanggalWaktu(m.eta) : "-"}</td></tr>
        </tbody></table>
        <table className="dok-resi"><thead><tr><th>No</th><th>Kode resi / kode barang</th>{!pelayaran && <th>Pengirim → Penerima</th>}{!pelayaran && <th>Isi barang</th>}<th className="num">Koli</th>{!pelayaran && <th className="num">Berat</th>}<th className="num">Kubikasi</th><th>Cek</th></tr></thead>
          <tbody>{m.shipments.map((s, i) => {
            const kg = s.items.reduce((a, it) => a + Number(it.kg ?? 0), 0), cbm = s.items.reduce((a, it) => a + Number(it.cbm ?? 0), 0);
            return [
              <tr key={s.id} className="hd"><td>{i + 1}</td><td className="mono">{s.resiNo}</td>{!pelayaran && <td>{s.sender ? `${s.sender} → ` : ""}{s.receiver}</td>}{!pelayaran && <td>{s.isi ?? "-"}</td>}<td className="num">{s.items.length}</td>{!pelayaran && <td className="num">{s.basis === "M3" ? "-" : `${kg.toLocaleString("id-ID")} kg`}</td>}<td className="num">{cbm.toLocaleString("id-ID", { maximumFractionDigits: 3 })} m³</td><td>☐</td></tr>,
              ...s.items.map((it, j) => <tr key={`${s.id}-${j}`}><td className="sub" /><td className="sub mono" colSpan={pelayaran ? 1 : 3}>{it.barcode}</td><td className="sub num">1</td>{!pelayaran && <td className="sub num">{s.basis === "M3" || it.kg == null ? "-" : `${Number(it.kg).toLocaleString("id-ID")} kg`}</td>}<td className="sub num">{Number(it.cbm ?? 0).toLocaleString("id-ID", { maximumFractionDigits: 3 })} m³</td><td className="sub">☐</td></tr>),
            ];
          })}
            <tr><th colSpan={pelayaran ? 1 : 3}>Total ({m.totals.resi} resi)</th><th className="num">{m.totals.items}</th>{!pelayaran && <th className="num">{Number(m.totals.kg).toLocaleString("id-ID")} kg</th>}<th className="num">{Number(m.totals.cbm ?? 0).toLocaleString("id-ID", { maximumFractionDigits: 3 })} m³</th><th /></tr></tbody></table>
        <div className="sign"><div>Gudang asal<br /><small>nama dan tanda tangan</small></div><div>Sopir / pengangkut<br /><small>nama dan tanda tangan</small></div><div>Gudang tujuan<br /><small>nama dan tanda tangan</small></div></div>
        <p style={{ fontSize: 11, marginTop: 10 }}>Dicetak dari aplikasi Kamil Logistik. Pindai QR di atas untuk membuka manifest ini.</p>
        <FootDok />
      </article>
    </main>
  );
}
