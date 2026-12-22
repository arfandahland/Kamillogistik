import { requireRole } from "@/lib/auth";
import { PERAN_MANIFEST } from "@/lib/peranManifest";
import type { Metadata } from "next";
import Link from "next/link";
import { MODA_LABEL } from "@kamil/core";
import PrintButton from "@/components/PrintButton";
import KopDok from "@/components/KopDok";
import FootDok from "@/components/FootDok";
import Icon from "@/components/Icon";
import { qrSvg } from "@/lib/barcode";
import { BarDok, QrDok } from "@/components/KodeDok";
import { BRAND, tanggalWaktu, waLink } from "@/lib/brand";
import { staffRpc } from "@/lib/supabase/server";
import BackLink from "@/components/BackLink";
/** Segel otomatis (AUTO-…) bukan segel asli: PIC mengisi segel asli saat mengunci kontainer. */
const segel = (s: string | null) => (!s ? "-" : s.startsWith("AUTO-") ? "Menyusul (dikunci PIC)" : s);

export const metadata: Metadata = { title: "Surat Jalan Pelabuhan" };
export const dynamic = "force-dynamic";
type M = { id: string; code: string; status: string; mode: "LAUT" | "DARAT" | "UDARA"; seal: string | null; container: string | null; carrier: string | null; voyage?: string | null; modaDetail?: Record<string, string>; sjTujuan?: "KONTAINER" | "CURAH" | null; portLoad?: string | null; portUnload?: string | null;
  departureAt: string | null; eta: string | null; origin: { city: string; name: string }; dest: { city: string; name: string }; holder: string | null;
  shipments: { id: string; resiNo: string; receiver: string; basis?: string | null; items: { barcode: string; kg: number | null; cbm?: number }[] }[]; totals: { resi: number; items: number; kg: number; cbm?: number } };

export default async function SuratJalan({ params }: { params: Promise<{ id: string }> }) {
  await requireRole(PERAN_MANIFEST);
  const { id } = await params;
  const r = await staffRpc<M>("manifest_get", { p_id: id });
  if (r.error || !r.data) return <main className="wrap section stack"><div className="err">{r.error ?? "Manifest tidak ditemukan."}</div></main>;
  const m = r.data;
  if (m.status === "OPEN") return <main className="wrap section stack"><BackLink href={`/app/manifest/${m.id}`} ke="manifest" /><div className="err">Surat jalan diterbitkan setelah manifest disegel.</div></main>;
  const md = m.modaDetail ?? {};
  const lautan = m.mode === "LAUT";
  const judul = m.mode === "UDARA" ? "SMU / AIRWAY BILL (RINGKASAN MUATAN)" : m.mode === "DARAT" ? "SURAT JALAN ANGKUTAN DARAT" : "SURAT JALAN PELABUHAN";
  const alat = m.mode === "UDARA" ? "Penerbangan" : m.mode === "DARAT" ? "Truk" : "Kapal";
  return (
    <main className="wrap section stack">
      <BackLink href={`/app/manifest/${id}`} ke="manifest" />
      <div className="noprint resiact"><PrintButton label={m.mode === "UDARA" ? "Cetak SMU" : "Cetak surat jalan"} /><a className="btn wabtn" href={waLink(`${judul}\n${m.code}\n${m.origin.city} → ${m.dest.city}\n${m.totals.resi} resi, ${m.totals.items} barang, ${Number(m.totals.kg).toLocaleString("id-ID")} kg${m.container ? `\n${m.mode === "UDARA" ? "AWB" : m.mode === "DARAT" ? "Plat truk" : "Kontainer"}: ${m.container}` : ""}${md.smu ? `\nSMU: ${md.smu}` : ""}${md.sopir ? `\nSopir: ${md.sopir}` : ""}${m.seal ? `\nSegel: ${m.seal}` : ""}`).replace("https://wa.me/" + BRAND.whatsappNumber, "https://wa.me/")} target="_blank" rel="noopener noreferrer">Kirim lewat WhatsApp</a></div>
      <section className="card stack noprint" aria-label="Surat jalan digital" style={{ alignItems: "center", textAlign: "center" }}>
        <b>Surat jalan digital</b>
        {m.sjTujuan && <span className="pill">Serahkan ke {m.sjTujuan === "CURAH" ? "PIC Curah" : "PIC Kontainer"}</span>}
        <div style={{ background: "#fff", padding: 10, borderRadius: 12, width: "min(260px, 70vw)" }} dangerouslySetInnerHTML={{ __html: qrSvg(m.code).replace("<svg ", '<svg style="width:100%;height:auto" ') }} />
        <b style={{ fontFamily: "var(--mono)", wordBreak: "break-all" }}>{m.code}</b>
        <div className="small">{m.origin.city} → {m.dest.city} · {m.totals.resi} resi · {m.totals.items} barang</div>
        <div className="small">{m.container ? `Kontainer ${m.container}` : "Curah"} · Segel {segel(m.seal)}{m.voyage ? ` · Voyage ${m.voyage}` : ""}</div>
        <div className="small">Perkiraan tiba {m.eta ? tanggalWaktu(m.eta) : "-"}</div>
        <p className="small" style={{ margin: 0 }}>Tunjukkan layar ini ke petugas. Petugas memindai QR untuk membuka manifest.</p>
      </section>
      <article className="docprint">
        {!lautan && <KopDok />}
        {m.sjTujuan && <p style={{ margin: "0 0 8px", fontWeight: 700 }}>Diserahkan ke: {m.sjTujuan === "CURAH" ? "PIC Curah" : "PIC Kontainer"} (gudang pengirim)</p>}
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "start" }}>
          <div>
            <h1>{judul} · {MODA_LABEL[m.mode].toUpperCase()}</h1>
            <b style={{ fontFamily: "ui-monospace, Menlo, monospace", wordBreak: "break-all" }}>{m.code}</b>
            {!lautan && <div style={{ marginTop: 6, fontSize: 13 }}>Kamil Logistik Express</div>}
          </div>
          <QrDok kode={m.code} />
        </div>
        <BarDok kode={m.code} />
        <table><tbody>
          <tr><th>Asal</th><td>{m.origin.name} ({m.origin.city})</td><th>Tujuan</th><td>{m.dest.name} ({m.dest.city})</td></tr>
          <tr><th>{alat}</th><td>{m.carrier ?? "-"}</td><th>Nomor voyage</th><td>{m.voyage ?? "-"}</td></tr>
          <tr><th>{m.mode === "UDARA" ? "Bandara muat" : "Pelabuhan muat"}</th><td>{m.portLoad ?? "-"}</td><th>{m.mode === "UDARA" ? "Bandara bongkar" : "Pelabuhan bongkar"}</th><td>{m.portUnload ?? "-"}</td></tr>
          <tr><th>Kontainer / AWB</th><td>{m.container ?? "-"}</td><th>Nomor segel</th><td>{segel(m.seal)}</td></tr>
          {m.mode === "DARAT" && <tr><th>Sopir</th><td>{md.sopir ?? "-"}{md.sopirHp ? ` · ${md.sopirHp}` : ""}</td><th>Segel box / hub transit</th><td>{md.segelBox ?? "-"} / {md.hubTransit ?? "-"}</td></tr>}
          {m.mode === "UDARA" && <><tr><th>Nomor SMU</th><td>{md.smu ?? "-"}</td><th>Maskapai / penerbangan</th><td>{md.maskapai ?? "-"} {md.penerbangan ?? ""}</td></tr>
            <tr><th>X-Ray</th><td>{({ LOLOS: "Lolos", BELUM: "Belum diperiksa", DITAHAN: "Ditahan" } as Record<string, string>)[md.xray ?? ""] ?? "-"}</td><th>Barang berbahaya ditahan</th><td>{md.berbahaya ?? "Tidak ada"}{md.reroute ? ` · alih: ${md.reroute}` : ""}</td></tr></>}
          <tr><th>Berangkat</th><td>{m.departureAt ? tanggalWaktu(m.departureAt) : "-"}</td><th>Perkiraan tiba</th><td>{m.eta ? tanggalWaktu(m.eta) : "-"}</td></tr>
          <tr><th>Pemegang muatan</th><td>{m.holder ?? "-"}</td><th>Jumlah muatan</th><td>{m.totals.resi} resi · {m.totals.items} barang {!lautan && <>· {Number(m.totals.kg).toLocaleString("id-ID")} kg </>}· {Number(m.totals.cbm ?? 0).toLocaleString("id-ID", { maximumFractionDigits: 3 })} m³</td></tr>
        </tbody></table>
        <table><thead><tr><th>No</th><th>Kode resi</th><th>Penerima</th><th>Barang</th>{!lautan && <th>Berat</th>}<th>Kubikasi</th></tr></thead>
          <tbody>{m.shipments.map((s, i) => (
            <tr key={s.id}><td>{i + 1}</td><td style={{ fontFamily: "ui-monospace, Menlo, monospace", fontSize: 11.5, wordBreak: "break-all" }}>{s.resiNo}</td><td>{s.receiver}</td><td>{s.items.length}</td>{!lautan && <td>{s.basis === "M3" ? "-" : `${Number(s.items.reduce((a, x) => a + Number(x.kg ?? 0), 0)).toLocaleString("id-ID")} kg`}</td>}<td>{Number(s.items.reduce((a, it) => a + Number(it.cbm ?? 0), 0)).toLocaleString("id-ID", { maximumFractionDigits: 3 })} m³</td></tr>))}</tbody></table>
        <p style={{ fontSize: 12 }}>Muatan di atas diserahkan dalam keadaan tersegel sesuai nomor segel. Selisih jumlah atau segel rusak dicatat pada saat serah terima.</p>
        <div className="sign"><div>Gudang asal<br /><small>nama dan tanda tangan</small></div><div>Sopir / pengangkut<br /><small>nama dan tanda tangan</small></div><div>Petugas pelabuhan<br /><small>nama, stempel, tanda tangan</small></div></div>
        {!lautan && <p style={{ fontSize: 11, marginTop: 10 }}>Dicetak dari aplikasi Kamil Logistik. Pindai QR di atas untuk membuka manifest ini.</p>}
        <FootDok />
      </article>
    </main>
  );
}
