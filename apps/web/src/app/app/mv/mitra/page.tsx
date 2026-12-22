import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import Pager from "@/components/Pager";
import { halamanDari } from "@/lib/halaman";
import MvPesan from "@/components/MvPesan";
import SubmitButton from "@/components/SubmitButton";
import FormDokumen from "@/components/FormDokumen";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { rupiah, tanggalWaktu } from "@/lib/brand";
import { MODA_NAMA, MV_BACA, MV_TULIS, SJ_STATUS, href, pilih } from "@/lib/mv";
import FotoLembar from "@/components/FotoLembar";
import { serahSjVendor, unggahLembarMv } from "../actions";

export const metadata: Metadata = { title: "Pantau Mitra" };
const TAHAP = [["BELUM_SERAH", "Belum diserahkan"], ["DI_VENDOR", "Di tangan vendor"], ["TIBA", "Tiba, SJ belum kembali"], ["SJ_KEMBALI", "SJ sudah kembali"], ["TERLAMBAT", "SJ terlambat"]] as const;
type Item = { allocId: string; shipmentId: string; resiNo: string; asal: string; tujuan: string; mode: string; tahap: string; vendor: string; telepon: string | null; sopir: string | null; plat: string | null; hpp: number | null;
  serahAt: string | null; serahKe: string | null; sjStatus: string | null; jatuhTempo: string | null; diterimaAt: string | null; terlambat: boolean };

/** Satu tempat memantau barang yang dibawa vendor mitra: dari surat jalan diserahkan sampai surat jalan kembali ke MV. HPP hanya diisi MV. */
export default async function PantauMitra({ searchParams }: { searchParams: Promise<{ t?: string; q?: string; ok?: string; e?: string; hal?: string }> }) {
  const me = await requireRole(MV_BACA); const sp = await searchParams;
  const t = pilih(sp.t, TAHAP.map((x) => x[0])), q = (sp.q ?? "").trim().slice(0, 40);
  const bisaUbah = MV_TULIS.includes(me.role);
  const r = await staffRpc<{ counts: Record<string, number>; items: Item[] }>("mv_mitra_pantau", { p_tahap: t || null, p_q: q || null });
  const back = href("/app/mv/mitra", { t, q });
  const semua = r.data?.items ?? [];
  const pg = halamanDari(semua, sp.hal);
  const items = pg.tampil;
  const lembar = bisaUbah ? await Promise.all(items.map(async (i) => (i.tahap === "TIBA" || i.tahap === "SJ_KEMBALI" ? (await staffRpc<{ ada: boolean; at: string | null }>("pod_lembar_info", { p_id: i.shipmentId })).data : null))) : [];
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink href="/app/mv" ke="beranda MV" />
      <div className="pghead"><div><h1>Pantau mitra</h1><p className="muted">Barang yang dibawa vendor mitra. Serahkan surat jalan ke vendor di sini, lalu pantau sampai surat jalan kembali ke MV. HPP hanya ditentukan MV.</p></div></div>
      <MvPesan ok={sp.ok} e={sp.e} galat={[r.error]} />
      <div className="fchips" role="tablist" aria-label="Tahap">
        <Link href={href("/app/mv/mitra", { q })} className={`fchip ${!t ? "on" : ""}`}>Semua</Link>
        {TAHAP.map(([k, n]) => <Link key={k} href={href("/app/mv/mitra", { t: k, q })} className={`fchip ${t === k ? "on" : ""}`}>{n}<b>{r.data?.counts[k] ?? 0}</b></Link>)}
      </div>
      <form method="get" action="/app/mv/mitra" className="card mvfilter">
        <input type="hidden" name="t" value={t} />
        <div className="rbf"><label className="f" htmlFor="mq">Resi atau vendor</label><input id="mq" name="q" defaultValue={q} maxLength={40} placeholder="Ketik nomor resi atau nama vendor" /></div>
        <button className="btn ghost"><Icon name="search" size={18} /> Terapkan</button>
      </form>
      {items.length === 0 ? <div className="card" style={{ textAlign: "center" }}><b>Belum ada barang di tahap ini</b><p className="muted" style={{ margin: "4px 0 0" }}>Pilih vendor mitra di <Link href="/app/mv/alokasi">Alokasi dan HPP</Link>; resinya akan muncul di sini.</p></div> : (
        <div className="stack stagger">
          {items.map((i, n) => (
            <article key={i.allocId} className="card rbsek">
              <header style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                <Link href={`/app/mv/alokasi?r=${i.shipmentId}#r-${i.shipmentId}`}><b className="mono">{i.resiNo}</b></Link>
                <span className={`pill ${i.terlambat ? "bad" : i.tahap === "SJ_KEMBALI" ? "ok" : i.tahap === "BELUM_SERAH" ? "warn" : "go"}`}>{i.terlambat ? "SJ terlambat" : (TAHAP.find((x) => x[0] === i.tahap)?.[1] ?? i.tahap)}</span>
              </header>
              <p style={{ margin: 0 }}>{i.asal} → {i.tujuan} · {MODA_NAMA[i.mode as keyof typeof MODA_NAMA] ?? i.mode}</p>
              <p className="hint" style={{ margin: 0 }}>Vendor: <b>{i.vendor}</b>{i.telepon ? ` · ${i.telepon}` : ""}{i.sopir ? ` · sopir ${i.sopir}` : ""}{i.plat ? ` · ${i.plat}` : ""}{i.hpp ? ` · HPP ${rupiah(i.hpp)}` : " · HPP belum diisi"}</p>
              {i.serahAt && <p className="hint" style={{ margin: 0 }}>SJ diserahkan {tanggalWaktu(i.serahAt)} kepada {i.serahKe}.{i.sjStatus ? ` Status SJ: ${SJ_STATUS[i.sjStatus] ?? i.sjStatus}.` : ""}{i.jatuhTempo ? ` Batas kembali ${tanggalWaktu(i.jatuhTempo)}.` : ""}{i.diterimaAt ? ` Diterima MV ${tanggalWaktu(i.diterimaAt)}.` : ""}</p>}
              {bisaUbah && i.tahap === "BELUM_SERAH" && (
                <form action={serahSjVendor} className="rbrow" style={{ alignItems: "end" }}>
                  <input type="hidden" name="back" value={back} /><input type="hidden" name="alloc" value={i.allocId} />
                  <div className="rbf"><label className="f" htmlFor={`ke-${i.allocId}`}>Surat jalan diterima oleh (di vendor)</label><input id={`ke-${i.allocId}`} name="ke" required minLength={2} maxLength={80} placeholder="Nama sopir atau petugas vendor" /></div>
                  <SubmitButton className="btn" steps={["Menyimpan…"]}>Serahkan SJ ke vendor</SubmitButton>
                </form>)}
              {bisaUbah && (
                <details className="potong">
                  <summary><span className="p-buka">Foto bukti serah terima</span><span className="p-tutup">Tutup</span></summary>
                  <FormDokumen shipment={i.shipmentId} back={back} master={false} />
                </details>)}
              {bisaUbah && lembar[n] && (
                <details className="potong">
                  <summary><span className="p-buka">Foto lembar BAST bertanda tangan{lembar[n]!.ada ? " (sudah ada)" : ""}</span><span className="p-tutup">Tutup</span></summary>
                  <FotoLembar id={i.shipmentId} action={unggahLembarMv} sudah={lembar[n]!.ada} tanggal={lembar[n]!.at ? tanggalWaktu(lembar[n]!.at!) : null} />
                </details>)}
              {i.tahap !== "BELUM_SERAH" && <p style={{ margin: 0 }}><Link className="btn ghost" href={`/app/mv/sj?q=${encodeURIComponent(i.resiNo)}`}>Lihat SJ balik</Link></p>}
            </article>))}
        </div>)}
      <Pager h={pg} path="/app/mv/mitra" params={{ t, q }} satuan="barang" />
    </main>
  );
}
