import type { Metadata } from "next";
import { MODA_LABEL } from "@kamil/core";
import Icon from "@/components/Icon";
import StatRow from "@/components/StatRow";
import SubmitButton from "@/components/SubmitButton";
import Daftar from "@/components/Daftar";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { tanggalWaktu } from "@/lib/brand";
import { serahkanManifest } from "./actions";

export const metadata: Metadata = { title: "Tugas Operasional" };
export const dynamic = "force-dynamic";
type Moda = keyof typeof MODA_LABEL;
type Tunggu = { id: string; kode: string; moda: Moda; tujuanSj: string | null; asal: string | null; tujuan: string | null; resi: number; sealedAt: string | null; picId: string | null; picNama: string | null };
type Beres = { id: string; kode: string; moda: Moda; tujuanSj: string | null; tujuan: string | null; picNama: string | null; at: string | null };
const JALUR: Record<string, string> = { KONTAINER: "PIC Kontainer", CURAH: "PIC Curah" };

/** Kepala Operasional: manifest siap kirim yang menunggu diserahkan ke PIC. PIC dipilih otomatis; cukup satu ketukan. */
export default async function Operasi({ searchParams }: { searchParams: Promise<{ ok?: string; e?: string; hal?: string }> }) {
  const me = await requireRole(["KEPALA_OPS", "SUPER_ADMIN", "OWNER"]);
  const bisaSerah = me.role !== "OWNER"; // Pemilik hanya memantau
  const sp = await searchParams;
  const q = await staffRpc<{ menunggu: Tunggu[]; diserahkan: Beres[] }>("ops_tugas_serah");
  const tunggu = q.data?.menunggu ?? [], beres = q.data?.diserahkan ?? [];
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <div className="pghead"><div><h1>Tugas operasional</h1><p className="muted">Manifest yang sudah disegel dan siap dikirim. Serahkan ke PIC Kontainer atau PIC Curah; sistem memilih PIC yang cocok otomatis.</p></div></div>
      <StatRow items={[{ ikon: "layers", n: tunggu.length, label: "Menunggu diserahkan", sub: tunggu.length ? "Serahkan ke PIC" : "Semua sudah diserahkan", warm: tunggu.length > 0 }, { ikon: "check", n: beres.length, label: "Sudah diserahkan", sub: "20 terakhir" }]} />
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {(sp.e || q.error) && <div className="err" role="alert">{sp.e ?? q.error}</div>}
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
