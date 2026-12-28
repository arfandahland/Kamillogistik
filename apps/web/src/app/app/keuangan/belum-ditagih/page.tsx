import type { Metadata } from "next";
import BatasData from "@/components/BatasData";
import Link from "next/link";
import Icon from "@/components/Icon";
import Daftar from "@/components/Daftar";
import BackLink from "@/components/BackLink";
import MvPesan from "@/components/MvPesan";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { tanggal } from "@/lib/brand";
import { href } from "@/lib/mv";
import { SKEMA_NAMA } from "@/lib/tagih";
import SubmitButton from "@/components/SubmitButton";
import { aturTempoPks } from "../../admin-actions";

type PksSiap = { id: string; resiNo: string; mitra: string; pic: string | null; hpPic: string | null; asal: string; tujuan: string; sumber: string; sjAt: string; jatuhTempo: string; tempoDays: number; sisaHari: number; sjNo: string | null };
const SUMBER: Record<string, string> = { SJ_KASIR: "SJ diterima Kasir", SJ_MV: "SJ diterima MV", SJ_FINANCE: "SJ diserahkan ke Finance", TANPA_SJ: "Tanpa surat jalan, dihitung sejak barang diterima" };
export const metadata: Metadata = { title: "Resi belum ditagih" };
type Row = { shipmentId: string; resiNo: string; origin: string; dest: string; sender: string; receiver: string; status: string; mode: string; company: string | null; rule: string; tempoDays: number | null;
  caraBayar: string | null; createdAt: string; kg: number; ditimbang: boolean; siap: boolean; codMenunggu?: boolean };

/** Finance membuat invoice dari resi yang sudah diterbitkan Kasir. Resi yang belum ditimbang ditandai, invoice dibuat setelah data timbang masuk. */
export default async function BelumDitagih({ searchParams }: { searchParams: Promise<{ hal?: string; q?: string; s?: string }> }) {
  const me = await requireRole(["SUPER_ADMIN", "OWNER", "FINANCE"]);
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 40), s = sp.s === "siap" || sp.s === "belum" || sp.s === "pks" ? sp.s : "";
  const r = await staffRpc<Row[]>("invoice_unbilled", { p_q: q || null, p_limit: 200 });
  const pks = me.role === "OWNER" || me.role === "FINANCE" || me.role === "SUPER_ADMIN" ? await staffRpc<{ siap: PksSiap[]; menunggu: { id: string; resiNo: string; mitra: string; tujuan: string; tiba: string | null }[] }>("pks_antrean") : null;
  const semua = r.data ?? [];
  const list = semua.filter((x) => (s === "siap" ? x.siap : s === "belum" ? !x.siap : true));
  const bisaBuat = me.role !== "OWNER";
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink href="/app/keuangan" ke="keuangan" />
      <div className="pghead"><div><h1>Resi belum ditagih</h1><p className="muted">Resi yang sudah diterbitkan Kasir dan belum punya invoice. Customer retail membayar sebelum barang diantar; rekanan memakai tempo setelah hard copy diterima.</p></div></div>
      <MvPesan galat={[r.error, pks?.error ?? null]} />
      {s === "pks" && pks?.data && (
        <section className="card stack" aria-label="Siap terbit invoice PKS">
          <div className="row" style={{ justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><h2 style={{ margin: 0 }}>Siap terbit invoice (Mitra PKS)</h2><span className="pill">{pks.data.siap.length}</span></div>
          <p className="muted small" style={{ margin: 0 }}>Hitung mundur dimulai saat Surat Jalan Kembali terkonfirmasi (atau saat barang diterima bila tanpa surat jalan). Lamanya mengikuti tempo mitra (kosong = 30 hari) dan bisa diubah per resi. Invoice hanya diterbitkan Finance Pusat.</p>
          {pks.data.siap.length === 0 ? <p className="muted small" style={{ margin: 0 }}>Belum ada resi PKS yang siap diterbitkan invoicenya.</p> : pks.data.siap.map((x) => (
            <div key={x.id} className="row" style={{ justifyContent: "space-between", gap: 8, flexWrap: "wrap", borderTop: "1px solid var(--line, rgba(255,255,255,.12))", paddingTop: 8 }}>
              <div><b className="mvno">{x.resiNo}</b> · <b>{x.mitra}</b><div className="muted small">{x.asal} → {x.tujuan} · {SUMBER[x.sumber] ?? x.sumber}{x.sjNo ? ` · SJ ${x.sjNo}` : ""}</div>
                <div className="small">Jatuh tempo {tanggal(x.jatuhTempo)} · <span style={{ color: x.sisaHari <= 7 ? "var(--st-wait)" : undefined }}>{x.sisaHari} hari lagi</span> · tempo {x.tempoDays} hari</div>
                {bisaBuat && <form action={aturTempoPks} className="row" style={{ gap: 6, marginTop: 4, alignItems: "center" }}>
                  <input type="hidden" name="id" value={x.id} />
                  <label className="small" htmlFor={`tp-${x.id}`}>Ubah tempo (hari)</label>
                  <input id={`tp-${x.id}`} name="hari" inputMode="numeric" defaultValue={x.tempoDays} style={{ width: 72 }} required />
                  <SubmitButton className="btn ghost sm" steps={["Menyimpan…"]}>Simpan</SubmitButton>
                </form>}</div>
              {bisaBuat && <Link href={`/app/resi/${x.id}#invoice-form`} className="btn green sm"><Icon name="file" size={18} /> Terbitkan invoice</Link>}
            </div>))}
          {pks.data.menunggu.length > 0 && <details><summary className="small">Menunggu surat jalan kembali ({pks.data.menunggu.length})</summary>
            <div className="stack" style={{ gap: 4, marginTop: 6 }}>{pks.data.menunggu.map((x) => <div key={x.id} className="small"><b>{x.resiNo}</b> · {x.mitra} · {x.tujuan}{x.tiba ? ` · diterima ${tanggal(x.tiba)}` : ""}</div>)}</div></details>}
        </section>
      )}
      <div className="fchips" role="tablist" aria-label="Kesiapan">
        {([["", `Semua (${semua.length})`], ["siap", `Siap ditagih (${semua.filter((x) => x.siap).length})`], ["belum", `Belum ditimbang (${semua.filter((x) => !x.siap).length})`], ["pks", `PKS siap terbit (${pks?.data?.siap.length ?? 0})`]] as const).map(([k, t]) => (
          <Link key={k} href={href("/app/keuangan/belum-ditagih", { q, s: k })} className={`fchip ${s === k ? "on" : ""}`}>{t}</Link>))}
      </div>
      {s !== "pks" && (<>
      <form method="get" action="/app/keuangan/belum-ditagih" className="card mvfilter">
        <input type="hidden" name="s" value={s} />
        <div className="rbf"><label className="f" htmlFor="bq">Nomor resi atau pengirim</label><input id="bq" name="q" defaultValue={q} maxLength={40} placeholder="Ketik sebagian nomor resi atau nama" /></div>
        <button className="btn ghost"><Icon name="search" size={18} /> Cari</button>
      </form>
      {list.length === 0 && !r.error ? (
        <div className="card kosong"><span className="kic"><Icon name="check" size={28} /></span><b>Semua resi sudah ditagih</b><p className="muted">Resi baru dari Kasir akan muncul di sini sampai invoicenya dibuat.</p></div>
      ) : (<>
        <BatasData n={semua.length} batas={200} satuan="resi" />
        <Daftar tanpaCari p={sp.hal} path="/app/keuangan/belum-ditagih" params={{ q, s }} kelas="mvlist" satuan="resi" items={list.map((x) => (
          <div key={x.shipmentId} className="card mvsj">
            <div className="mvsj-a"><b className="mvno">{x.resiNo}</b><span className={`pill ${x.siap ? "done" : "warn"}`}>{x.siap ? "Siap ditagih" : "Belum ditimbang"}</span>{x.codMenunggu && <span className="pill bad">COD: uang sudah diterima driver, terbitkan invoice dulu</span>}</div>
            <small className="muted">{x.origin} → {x.dest} · {x.sender} → {x.receiver}</small>
            <small>{x.company ? <b>{x.company}</b> : "Retail"} · {SKEMA_NAMA[x.rule] ?? x.rule}{x.rule === "TEMPO" && x.tempoDays ? ` (${x.tempoDays} hari)` : ""}{x.caraBayar === "COD" ? " · COD" : ""} · {Number(x.kg).toLocaleString("id-ID")} kg · dibuat {tanggal(x.createdAt)}</small>
            {bisaBuat && x.siap && <Link href={`/app/resi/${x.shipmentId}#invoice-form`} className="btn green sm"><Icon name="file" size={18} /> Buat invoice</Link>}
            {!x.siap && <small className="muted">Invoice dibuat setelah gudang menimbang barang.</small>}
          </div>
        ))} />
      </>)}
      </>)}
    </main>
  );
}
