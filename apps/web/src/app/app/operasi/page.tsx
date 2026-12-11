import type { Metadata } from "next";
import { MODA_LABEL } from "@kamil/core";
import Icon from "@/components/Icon";
import StatRow from "@/components/StatRow";
import SubmitButton from "@/components/SubmitButton";
import Daftar from "@/components/Daftar";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { tanggalWaktu } from "@/lib/brand";
import { serahkanManifest, tugaskanDriver } from "./actions";

export const metadata: Metadata = { title: "Tugas Operasional" };
export const dynamic = "force-dynamic";
type Moda = keyof typeof MODA_LABEL;
type Tunggu = { id: string; kode: string; moda: Moda; tujuanSj: string | null; asal: string | null; tujuan: string | null; resi: number; sealedAt: string | null; picId: string | null; picNama: string | null };
type Beres = { id: string; kode: string; moda: Moda; tujuanSj: string | null; tujuan: string | null; picNama: string | null; at: string | null };
const JALUR: Record<string, string> = { KONTAINER: "PIC Kontainer", CURAH: "PIC Curah" };

/** Kepala Operasional: manifest siap kirim yang menunggu diserahkan ke PIC. PIC dipilih otomatis; cukup satu ketukan. */
export default async function Operasi({ searchParams }: { searchParams: Promise<{ ok?: string; e?: string; hal?: string; hd?: string }> }) {
  const me = await requireRole(["KEPALA_OPS", "SUPER_ADMIN", "OWNER"]);
  const bisaSerah = me.role !== "OWNER"; // Pemilik hanya memantau
  const sp = await searchParams;
  const q = await staffRpc<{ menunggu: Tunggu[]; diserahkan: Beres[] }>("ops_tugas_serah");
  const dp = await staffRpc<{ driver: { id: string; nama: string; manifest: number; resi: number }[]; manifest: { id: string; kode: string; moda: Moda; status: string; asal: string | null; tujuan: string | null; resi: number; driverId: string | null; driverNama: string | null }[]; mengendap: number }>("ops_driver_papan");
  const drivers = dp.data?.driver ?? [], mans = dp.data?.manifest ?? [];
  const maks = Math.max(1, ...drivers.map((d) => d.resi));
  const tunggu = q.data?.menunggu ?? [], beres = q.data?.diserahkan ?? [];
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <div className="pghead"><div><h1>Tugas operasional</h1><p className="muted">Manifest yang sudah disegel dan siap dikirim. Serahkan ke PIC Kontainer atau PIC Curah; sistem memilih PIC yang cocok otomatis.</p></div></div>
      <StatRow items={[{ ikon: "layers", n: tunggu.length, label: "Menunggu diserahkan", sub: tunggu.length ? "Serahkan ke PIC" : "Semua sudah diserahkan", warm: tunggu.length > 0 }, { ikon: "check", n: beres.length, label: "Sudah diserahkan", sub: "20 terakhir" }]} />
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {(sp.e || q.error) && <div className="err" role="alert">{sp.e ?? q.error}</div>}
      <section className="stack" aria-label="Beban Driver">
        <h2>Beban Driver</h2>
        {(dp.data?.mengendap ?? 0) > 0 && <p className="hint" role="status">{dp.data!.mengendap} resi sudah lebih dari 3 hari di gudang dan belum masuk manifest.</p>}
        {drivers.length === 0 ? <p className="muted">Belum ada akun Driver aktif di cabang ini.</p> : (
          <ul className="rows">{drivers.map((d) => <li key={d.id}><span><b>{d.nama}</b><small>{d.manifest} manifest · {d.resi} resi</small></span><span className="bar" style={{ display: "block", height: 6, borderRadius: 4, background: "var(--st-go)", width: `${Math.max(6, Math.round((d.resi / maks) * 100))}%` }} aria-hidden /></li>)}</ul>)}
      </section>
      {bisaSerah && (
        <section className="stack" aria-label="Tugaskan manifest ke Driver">
          <h2>Tugaskan ke Driver</h2>
          {mans.length === 0 && <p className="muted">Tidak ada manifest siap kirim.</p>}
          <Daftar p={sp.hd} param="hd" path="/app/operasi" params={{ hal: sp.hal }} satuan="manifest" tag="ul" kelas="crows" ukuran={6} tanpaSaring items={mans.map((m) => (
            <li key={m.id} className="crow" style={{ display: "grid", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{m.kode}</b><span className={`pill ${m.driverNama ? "go" : "wait"}`}>{m.driverNama ?? "Belum ada Driver"}</span></div>
              <div className="muted">{m.asal ?? "-"} → {m.tujuan ?? "-"} · {MODA_LABEL[m.moda]} · {m.resi} resi</div>
              <form action={tugaskanDriver} style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <input type="hidden" name="id" value={m.id} />
                <select name="driver" defaultValue={m.driverId ?? ""} aria-label={`Driver untuk ${m.kode}`} style={{ flex: "1 1 160px", minHeight: 44 }}>
                  <option value="">Tanpa Driver</option>
                  {drivers.map((d) => <option key={d.id} value={d.id}>{d.nama} ({d.resi} resi)</option>)}
                </select>
                <SubmitButton className="btn green" steps={["Menyimpan…"]}>{m.driverId ? "Alihkan" : "Tugaskan"}</SubmitButton>
              </form>
            </li>))} />
        </section>)}
      <section className="stack" aria-label="Manifest menunggu diserahkan">
        <h2>Menunggu diserahkan</h2>
        {tunggu.length === 0 && <p className="muted">Tidak ada manifest yang menunggu.</p>}
        <Daftar p={sp.hal} path="/app/operasi" satuan="manifest" kelas="stagger fstack" items={tunggu.map((m) => (
            <article key={m.id} className="card stack" style={{ gap: 4 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{m.kode}</b><span className="pill wait">{m.tujuanSj ? JALUR[m.tujuanSj] ?? m.tujuanSj : "PIC"}</span></div>
              <div className="muted">{m.asal ?? "-"} → {m.tujuan ?? "-"} · {MODA_LABEL[m.moda]} · {m.resi} resi{m.sealedAt ? ` · disegel ${tanggalWaktu(m.sealedAt)}` : ""}</div>
              {!bisaSerah
                ? <p className="hint">{m.picNama ? `Akan diserahkan ke ${m.picNama}.` : "Belum ada PIC yang cocok."}</p>
                : m.picNama
                ? <form action={serahkanManifest}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="pic" value={m.picId ?? ""} /><SubmitButton className="btn green" steps={["Menyerahkan…"]}><Icon name="swap" size={18} /> Serahkan ke {m.picNama}</SubmitButton></form>
                : <p className="hint" role="status">Belum ada PIC {m.tujuanSj ? (JALUR[m.tujuanSj] ?? "").replace("PIC ", "") : ""} aktif di cabang ini. Minta Super Admin menambahkan akun PIC.</p>}
            </article>
          ))} />
      </section>
      {beres.length > 0 && (
        <section className="stack" aria-label="Manifest sudah diserahkan">
          <h2>Sudah diserahkan</h2>
          <ul className="rows">
            {beres.map((m) => <li key={m.id}><b>{m.kode}</b> <span className="muted">→ {m.picNama ?? "PIC"} · {m.tujuan ?? "-"} · {MODA_LABEL[m.moda]}{m.at ? ` · ${tanggalWaktu(m.at)}` : ""}</span></li>)}
          </ul>
        </section>
      )}
    </main>
  );
}
