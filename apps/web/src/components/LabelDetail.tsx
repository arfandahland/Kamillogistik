import type { DetailResi } from "@/lib/labelResi";
import type { LabelData } from "./LabelStudio";

const f = (n: number, d = 2) => n.toLocaleString("id-ID", { maximumFractionDigits: d });
const MAKS_BARIS = 8;

/** Label rinci 150x100 mm per resi: tanpa stempel dan merek Kamil. Memuat rute, kode, pihak, isi, ukuran dan volume tiap koli, dan total. Data pelanggan tetap tertutup seperti label lain. */
export default function LabelDetail({ induk, items, mode }: { induk: LabelData; items: DetailResi["items"]; mode: "LAUT" | "DARAT" | "UDARA" }) {
  const div = mode === "UDARA" ? 6000 : 4000;
  const perUnit = items.length > 0 && items.every((it) => Number(it.weightKg) === 0 && !it.lCm);
  const baris = items.map((it, i) => {
    const l = Number(it.lCm) || 0, w = Number(it.wCm) || 0, h = Number(it.hCm) || 0;
    const cm3 = l && w && h ? l * w * h : null;
    return { no: i + 1, kg: !perUnit && it.weightKg != null ? Number(it.weightKg) : null, ukuran: cm3 ? `${f(l, 1)}×${f(w, 1)}×${f(h, 1)}` : "-", m3: cm3 ? cm3 / 1e6 : null, vol: cm3 ? cm3 / div : null };
  });
  const totKg = !perUnit && baris.every((b) => b.kg != null) ? baris.reduce((a, b) => a + (b.kg ?? 0), 0) : null;
  const totM3 = baris.length && baris.every((b) => b.m3 != null) ? baris.reduce((a, b) => a + (b.m3 ?? 0), 0) : null;
  const totVol = baris.length && baris.every((b) => b.vol != null) ? baris.reduce((a, b) => a + (b.vol ?? 0), 0) : null;
  const tagih = totKg != null || totVol != null ? Math.max(totKg ?? 0, totVol ?? 0) : null;
  const tampil = baris.slice(0, MAKS_BARIS), sisa = baris.length - tampil.length;
  return (
    <div className="ld150" style={{ ["--lw" as string]: "150mm", ["--lh" as string]: "100mm" }}>
      <div className="ld-kiri">
        <div className="ld-rute"><b>{induk.asal}</b><span aria-hidden="true">➜</span><b>{induk.tujuan}</b><em>{induk.moda}</em></div>
        <div className="ld-kota">{induk.kotaAsal} → {induk.kotaTujuan}</div>
        <div className="ld-bar" role="img" aria-label={`Barcode ${induk.resi}`} dangerouslySetInnerHTML={{ __html: induk.bar }} />
        <div className="ld-kode">{induk.resi}</div>
        <dl className="ld-pihak">
          <dt>Pengirim</dt><dd>{induk.pengirim}{induk.hpPengirim ? ` · ${induk.hpPengirim}` : ""}</dd>
          <dt>Penerima</dt><dd><b>{induk.penerima}</b>{induk.hpPenerima ? ` · ${induk.hpPenerima}` : ""}</dd>
          {induk.alamat && (<><dt>Tujuan</dt><dd>{induk.alamat}</dd></>)}
          <dt>Isi</dt><dd>{induk.isi ?? "-"}{induk.rapuh ? " · RAPUH" : ""}</dd>
          {induk.layanan && (<><dt>Layanan</dt><dd>{induk.layanan}</dd></>)}
        </dl>
      </div>
      <div className="ld-kanan">
        <table className="ld-tbl" data-noresp>
          <thead><tr><th>Koli</th><th>Berat (kg)</th><th>P×L×T (cm)</th><th>Volume (m³)</th><th>Vol. (kg)</th></tr></thead>
          <tbody>
            {tampil.map((b) => (<tr key={b.no}><td>{b.no}</td><td>{b.kg != null ? f(b.kg) : "-"}</td><td>{b.ukuran}</td><td>{b.m3 != null ? f(b.m3, 3) : "-"}</td><td>{b.vol != null ? f(b.vol) : "-"}</td></tr>))}
            {sisa > 0 && <tr><td colSpan={5}>+ {sisa} koli lain (lihat rincian di aplikasi)</td></tr>}
          </tbody>
          <tfoot><tr><td>{items.length} koli</td><td>{totKg != null ? f(totKg) : "-"}</td><td>Total</td><td>{totM3 != null ? f(totM3, 3) : "-"}</td><td>{totVol != null ? f(totVol) : "-"}</td></tr></tfoot>
        </table>
        <div className="ld-tagih">{perUnit ? <>Ditagih: <b>per unit</b><small> ({items.length} unit, tanpa timbang dan ukuran)</small></> : <>Berat tagih: <b>{tagih != null ? `${f(tagih)} kg` : "belum lengkap"}</b><small> (terbesar dari berat aktual dan volume, pembagi {div})</small></>}</div>
        <div className="ld-bawah">
          <div className="ld-qr" role="img" aria-label={`QR ${induk.resi}`} dangerouslySetInnerHTML={{ __html: induk.qr }} />
          <div className="ld-meta">
            <span>Tgl: {induk.tanggal}</span>
            <span>{induk.masukLabel}{induk.manifest ? ` · Manifest ${induk.manifest}` : ""}</span>
            <span>{induk.pelanggan ?? ""}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
