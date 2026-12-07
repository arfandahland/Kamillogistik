import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import { staffRpc } from "@/lib/supabase/server";
import { tanggalWaktu } from "@/lib/brand";
import StatRow from "@/components/StatRow";
import { requireRole } from "@/lib/auth";
import Daftar from "@/components/Daftar";
import SubmitButton from "@/components/SubmitButton";
import { terimaSemuaSerah } from "../actions";
import { terimaDokumen } from "./actions";
import BackLink from "@/components/BackLink";

export const metadata: Metadata = { title: "Serah Terima" };

export default async function Serah({ searchParams }: { searchParams: Promise<{ hal?: string; ok?: string; e?: string }> }) {
  const sp = await searchParams;
  const me = await requireRole(["HUB_MANAGER","WAREHOUSE","DRIVER","CONTAINER_DRIVER","MITRA_POS"]);
  const kasir = me.role === "MITRA_POS";
  const dok = kasir ? await staffRpc<{ menunggu: { id: string; resiNo: string; pengirim: string; penerima: string; tujuan: string }[]; riwayat: { id: string; resiNo: string | null; kind: string; dari: string; at: string; note: string | null }[] }>("kasir_dokumen_list") : null;
  const p = await staffRpc<{ id: string; shipmentId: string; resiNo: string; fromName: string; createdAt: string }[]>("my_pending_handovers");
  const list = p.data ?? [];
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Serah terima</h1><p className="muted">Barang yang diserahkan kepada Anda. Periksa barangnya, lalu terima.</p></div></div>
      <StatRow items={[{ ikon: "swap", n: list.length, label: "Menunggu diterima", sub: list.length ? "Ketuk untuk memeriksa" : "Semua sudah diterima", warm: list.length > 0 }]} />
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}{sp.e && <div className="err" role="alert">{sp.e}</div>}
      {p.error && <div className="err">{p.error}</div>}
      {list.length > 0 && <form action={terimaSemuaSerah}><SubmitButton className="btn green" steps={["Menerima…"]}>{list.length > 1 ? `Terima semua (${list.length} barang)` : "Terima barang"}</SubmitButton></form>}
      <Daftar p={sp.hal} path="/app/serah" params={{  }} kelas="rlist stagger" satuan="barang" items={list.map((h) => (
          <Link key={h.id} href={`/app/resi/${h.shipmentId}`} className="card resi lift">
            <span className="ic warm"><Icon name="swap" size={24} /></span>
            <span className="meta"><span className="toprow"><b className="no">{h.resiNo}</b><span className="pill new">Perlu diterima</span></span><small>Dari {h.fromName}</small><small>{tanggalWaktu(h.createdAt)}</small></span>
          </Link>
        ))} />
      {kasir && (
        <div className="card stack">
          <h2 style={{ margin: 0 }}>Dokumen diterima Kasir</h2>
          <p className="muted small" style={{ margin: 0 }}>Catat dokumen fisik yang diserahkan ke Anda, terutama Surat Jalan Kembali dari mitra PKS. Saat surat jalan tercatat, hitung mundur 30 hari invoice dimulai dan resi masuk antrean Finance Pusat.</p>
          {dok?.error && <div className="err">{dok.error}</div>}
          <form action={terimaDokumen} className="stack">
            <div className="rbrow dua">
              <div className="rbf"><label className="f" htmlFor="dk-jenis">Jenis dokumen</label><select id="dk-jenis" name="jenis" defaultValue="SJ_KEMBALI"><option value="SJ_KEMBALI">Surat Jalan Kembali</option><option value="DOKUMEN">Dokumen lain</option></select></div>
              <div className="rbf"><label className="f" htmlFor="dk-resi">Resi (wajib untuk surat jalan)</label>
                <select id="dk-resi" name="resi" defaultValue=""><option value="">Tanpa resi</option>{(dok?.data?.menunggu ?? []).map((x) => <option key={x.id} value={x.id}>{x.resiNo} · {x.penerima} · {x.tujuan}</option>)}</select></div>
            </div>
            <div className="rbrow dua">
              <div className="rbf"><label className="f" htmlFor="dk-dari">Diserahkan oleh</label><input id="dk-dari" name="dari" required minLength={2} maxLength={120} placeholder="Nama kurir atau pengirim" /></div>
              <div className="rbf"><label className="f" htmlFor="dk-cat">Catatan</label><input id="dk-cat" name="catatan" maxLength={300} /></div>
            </div>
            <SubmitButton className="btn">Catat dokumen diterima</SubmitButton>
          </form>
          {(dok?.data?.riwayat ?? []).length > 0 && <div className="stack" style={{ gap: 4 }}>{dok!.data!.riwayat.slice(0, 8).map((r) => <div key={r.id} className="row small" style={{ justifyContent: "space-between", gap: 8 }}><span>{r.kind === "SJ_KEMBALI" ? "Surat jalan" : "Dokumen"}{r.resiNo ? ` · ${r.resiNo}` : ""} · dari {r.dari}</span><span className="muted">{tanggalWaktu(r.at)}</span></div>)}</div>}
        </div>
      )}
      <div>
        {list.length === 0 && !p.error && (
          <div className="card kosong">
            <span className="kic"><Icon name="check" size={28} /></span>
            <b>Tidak ada yang menunggu</b>
            <p className="muted">Semua barang yang diserahkan kepada Anda sudah diterima.</p>
          </div>
        )}
      </div>
    </main>
  );
}
