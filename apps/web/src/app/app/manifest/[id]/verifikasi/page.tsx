import { requireRole } from "@/lib/auth";
import { PERAN_MANIFEST } from "@/lib/peranManifest";
import type { Metadata } from "next";
import PrintButton from "@/components/PrintButton";
import KopDok from "@/components/KopDok";
import FootDok from "@/components/FootDok";
import BackLink from "@/components/BackLink";
import { tanggalWaktu } from "@/lib/brand";
import { staffRpc } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Lembar Verifikasi Muatan" };
export const dynamic = "force-dynamic";
type V = { code: string; sjTujuan: string | null; kontainer: string | null; segel: string | null; kapal: string | null; voyage: string | null; kunciAt: string | null; kunciOleh: string | null; asal: string; tujuan: string; pic: string | null;
  resi: { resiNo: string; penerima: string; isi: string | null; koli: number; dihitung: number; kg: number }[] };

/** Lembar Verifikasi Muatan: koli seharusnya dibanding koli yang dihitung PIC Depo, dengan kolom tanda tangan. */
export default async function Verifikasi({ params }: { params: Promise<{ id: string }> }) {
  await requireRole(PERAN_MANIFEST);
  const { id } = await params;
  const r = await staffRpc<V>("manifest_verifikasi", { p_id: id });
  if (r.error || !r.data) return <main className="wrap section stack"><BackLink href={`/app/manifest/${id}`} ke="manifest" /><div className="err">{r.error ?? "Lembar tidak tersedia."}</div></main>;
  const v = r.data;
  const curah = v.sjTujuan === "CURAH";
  const koli = v.resi.reduce((a, x) => a + x.koli, 0), hitung = v.resi.reduce((a, x) => a + x.dihitung, 0), kg = v.resi.reduce((a, x) => a + Number(x.kg), 0);
  const nomor = (s: string | null) => (s && !s.startsWith("AUTO-") ? s : "-");
  return (
    <main className="wrap section stack">
      <BackLink href={`/app/manifest/${id}`} ke="manifest" />
      <div className="noprint resiact"><PrintButton label="Cetak lembar verifikasi" /></div>
      <article className="docprint">
        <KopDok />
        <h1>LEMBAR VERIFIKASI MUATAN · {curah ? "KAPAL CURAH" : "KONTAINER"}</h1>
        <b style={{ fontFamily: "ui-monospace, Menlo, monospace", wordBreak: "break-all" }}>{v.code}</b>
        <table data-noresp><tbody>
          <tr><th>Asal</th><td>{v.asal}</td><th>Tujuan</th><td>{v.tujuan}</td></tr>
          <tr><th>Kapal</th><td>{v.kapal ?? "-"}</td><th>Voyage</th><td>{v.voyage ?? "-"}</td></tr>
          {!curah && <tr><th>No. kontainer</th><td>{nomor(v.kontainer)}</td><th>No. segel</th><td>{nomor(v.segel)}</td></tr>}
          {v.kunciAt && <tr><th>Dikunci</th><td colSpan={3}>{tanggalWaktu(v.kunciAt)}{v.kunciOleh ? ` oleh ${v.kunciOleh}` : ""}</td></tr>}
          <tr><th>Jumlah koli</th><td colSpan={3}>Seharusnya {koli}, dihitung {hitung}{koli === hitung ? " (cocok)" : ` (selisih ${koli - hitung})`} · {v.resi.length} resi · {kg.toLocaleString("id-ID")} kg</td></tr>
        </tbody></table>
        <table data-noresp style={{ marginTop: 10, fontSize: 12 }}>
          <thead><tr><th>Resi</th><th>Penerima / isi</th><th>Seharusnya</th><th>Dihitung</th><th>Selisih</th></tr></thead>
          <tbody>{v.resi.map((x) => (
            <tr key={x.resiNo}><td style={{ fontFamily: "ui-monospace, Menlo, monospace" }}>{x.resiNo}</td><td>{x.penerima}{x.isi ? ` · ${x.isi}` : ""}</td><td>{x.koli}</td><td>{x.dihitung}</td><td>{x.koli === x.dihitung ? "-" : x.koli - x.dihitung}</td></tr>
          ))}</tbody>
        </table>
        <div style={{ display: "flex", gap: 24, marginTop: 36 }}>
          <div style={{ flex: 1, textAlign: "center" }}><div style={{ height: 56, borderBottom: "1px solid #000" }} /><small>PIC Depo{v.pic ? `: ${v.pic}` : ""}</small></div>
          <div style={{ flex: 1, textAlign: "center" }}><div style={{ height: 56, borderBottom: "1px solid #000" }} /><small>Petugas kapal / pelabuhan</small></div>
        </div>
        <FootDok />
      </article>
    </main>
  );
}
