import type { Metadata } from "next";
import Link from "next/link";
import BackLink from "@/components/BackLink";
import TombolKonfirmasi from "@/components/ui/Konfirmasi";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { qrSvg } from "@/lib/barcode";
import { tanggalWaktu } from "@/lib/brand";
import type { SjDetail } from "@/lib/sjDriver";
import { batalSuratJalan } from "../actions";

export const metadata: Metadata = { title: "Surat Jalan Driver" };
export const dynamic = "force-dynamic";

export default async function SuratJalanDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; e?: string }> }) {
  const me = await requireRole(["KEPALA_OPS", "SUPER_ADMIN", "OWNER", "DRIVER", "DEPO", "HUB_MANAGER"]);
  const { id } = await params, sp = await searchParams;
  const q = await staffRpc<SjDetail>("sj_detail", { p_id: id });
  const s = q.data;
  if (!s) return <main className="wrap narrow stack" style={{ paddingTop: 8 }}><BackLink /><div className="err" role="alert">{q.error ?? "Surat jalan tidak ditemukan."}</div></main>;
  const bisaBatal = s.status === "AKTIF" && (me.role === "KEPALA_OPS" || me.role === "SUPER_ADMIN") && s.manifest.every((m) => !m.diterima && (m.status === "OPEN" || m.status === "SEALED"));
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1 className="mono">{s.nomor}</h1><p className="muted">Surat jalan Driver · {s.cabang} · {tanggalWaktu(s.dibuatAt)}</p></div></div>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}{sp.e && <div className="err" role="alert">{sp.e}</div>}
      {s.status === "BATAL" ? <div className="err" role="status">Dibatalkan: {s.alasanBatal}</div> : (
        <section className="card" style={{ textAlign: "center" }} aria-label="QR surat jalan">
          <div style={{ background: "#fff", padding: 10, borderRadius: 12, width: "min(240px, 70vw)", margin: "0 auto 8px" }} dangerouslySetInnerHTML={{ __html: qrSvg(s.nomor) }} />
          <div><b className="mono">{s.nomor}</b></div>
          <small className="muted">PIC memindai QR ini di menu Pindai.</small>
        </section>)}
      <section className="card stack" style={{ gap: 4 }}>
        <div><b>{s.driver}</b></div><div>{s.jenis} · {s.plat}</div>
        {s.catatan && <div>{s.catatan}</div>}
        <small className="muted">Dibuat oleh {s.dibuatOleh ?? "-"}</small>
      </section>
      {s.manifest.map((m) => (
        <section key={m.id} className="card stack" style={{ gap: 6 }} aria-label={`Manifest ${m.kode}`}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b className="mono">{m.kode}</b><span className={`pill ${m.diterima ? "ok" : "wait"}`}>{m.diterima ? "Sudah diterima" : "Belum diterima"}</span></div>
          <small className="muted">Tujuan {m.tujuan ?? "-"}{m.pic ? ` · PIC ${m.pic}` : ""}{m.diterimaAt ? ` · ${tanggalWaktu(m.diterimaAt)}` : ""}</small>
          <details><summary style={{ cursor: "pointer" }}>▾ Lihat isi: {m.resi.length} resi · {m.resi.reduce((a, r) => a + Number(r.koli), 0)} koli · {m.resi.reduce((a, r) => a + Number(r.kg), 0).toLocaleString("id-ID")} kg</summary>
            <ul className="rows">{m.resi.map((r) => <li key={r.resiNo}><b className="mono">{r.resiNo}</b><br /><small className="muted">{r.penerima} · {r.koli} koli · {Number(r.kg).toLocaleString("id-ID")} kg</small></li>)}</ul>
          </details>
          {me.role === "DEPO" && !m.milikSaya ? <small className="muted">Belum diserahkan kepada Anda.</small>
            : <Link className="btn ghost" href={`/app/manifest/${m.id}`}>{me.role === "DEPO" && !m.diterima ? "Terima manifest ini" : "Buka manifest"}</Link>}
        </section>))}
      {s.manifest.length === 0 && s.status !== "BATAL" && <p className="muted">Tidak ada manifest di surat jalan ini.</p>}
      {bisaBatal && (
        <form action={batalSuratJalan} className="card stack" style={{ gap: 6 }}><input type="hidden" name="id" value={s.id} />
          <input name="alasan" required minLength={5} placeholder="Alasan jika dibatalkan" aria-label="Alasan pembatalan" autoComplete="off" />
          <TombolKonfirmasi bahaya className="btn ghost danger-outline" judul="Batalkan surat jalan ini?" pesan="Manifest di dalamnya dilepas dari Driver dan bisa dipilih lagi." labelYa="Ya, batalkan" steps={["Membatalkan…"]}>Batalkan surat jalan</TombolKonfirmasi>
        </form>)}
    </main>
  );
}
