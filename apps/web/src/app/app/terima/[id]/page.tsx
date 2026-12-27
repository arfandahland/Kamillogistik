import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import BackLink from "@/components/BackLink";
import ProsesGudangForm from "@/components/ProsesGudangForm";
import StatusPill from "@/components/ui/StatusPill";
import FotoBarangKartu from "@/components/FotoBarangKartu";
import { statusLabel, type AnyStatus } from "@kamil/core";

export const metadata: Metadata = { title: "Terima, ukur, QC, tempatkan" };
export const dynamic = "force-dynamic";
type D = { id: string; resiNo: string; status: string; pickup: string; mode: string; basis: string | null; receiver: string; sender: string; tujuan: string; contents: string | null; packaging: string | null; fragile: boolean;
  selesai: boolean; qc: string | null; qcNote: string | null; gudangId: string | null; gudangNama: string | null; bisaUbah: boolean; bisaProses: boolean; gudang: { id: string; nama: string }[];
  items: { barcode: string; berat: number | null; l: number | null; w: number | null; h: number | null }[] };

/** Satu layar proses di gudang asal: terima fisik, ukur tiap barang, QC, penempatan. Setelah disimpan resi menjadi stok siap muat. */
export default async function Terima({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ e?: string }> }) {
  const me = await requireRole(["HUB_MANAGER"]);
  const { id } = await params;
  const sp = await searchParams;
  const r = await staffRpc<D>("gudang_asal_ambil", { p_id: id });
  const d = r.data;
  return (
    <main className="wrap narrow section stack tbpage">
      <BackLink />
      <header className="pghead"><div><h1>Proses barang masuk</h1><p className="muted">Terima, ukur, QC, dan tempatkan dalam satu layar. Setelah disimpan, resi menjadi stok siap muat untuk Kepala Operasional.</p></div></header>
      {(sp.e || r.error) && <div className="err" role="alert">{sp.e ?? r.error}</div>}
      {d && (
        <>
          <section className="card tbhead">
            <div className="tbtop"><div><span className="muted">Resi</span><h2 className="resicode">{d.resiNo}</h2></div>
              <div className="tbpil"><StatusPill nada="wait">{statusLabel(d.status as AnyStatus)}</StatusPill>{d.fragile && <span className="pill warn">Rapuh</span>}</div></div>
            <dl className="infogrid">
              <div><dt>Isi barang</dt><dd>{d.contents ?? "-"}</dd></div>
              <div><dt>Pengirim</dt><dd>{d.sender}</dd></div>
              <div><dt>Penerima</dt><dd>{d.receiver}<small>ke {d.tujuan}</small></dd></div>
              <div><dt>Jumlah barang</dt><dd>{d.items.length} koli</dd></div>
            </dl>
          </section>
          {d.selesai ? (
            <section className="card stack"><b>Sudah selesai diproses.</b><p className="muted" style={{ margin: 0 }}>QC: {d.qc}{d.qcNote ? ` · ${d.qcNote}` : ""}{d.gudangNama ? ` · ${d.gudangNama}` : ""}. Resi ini sudah menjadi stok siap muat.</p><Link className="btn ghost" href={`/app/resi/${d.id}`}>Buka resi</Link></section>
          ) : !d.bisaProses ? (
            <section className="card stack"><div className="banner">Resi ini belum bisa diproses: barang masih menunggu dijemput, sudah masuk manifest, atau sudah ditutup.</div><Link className="btn ghost" href={`/app/resi/${d.id}`}>Buka resi</Link></section>
          ) : (
            <ProsesGudangForm id={d.id} items={d.items} kubik={d.basis === "M3"} mode={d.mode} gudang={d.gudang} bisaUbah={d.bisaUbah} gudangAwal={d.gudangId} />
          )}
          <FotoBarangKartu resi={d.id} role={me.role} kembali={`/app/terima/${d.id}`} catatanAwal="" judul="Foto barang rusak atau cacat (bila ada)" />
        </>
      )}
    </main>
  );
}
