import type { Metadata } from "next";
import Pemindai from "@/components/PemindaiLoader";
import { cariKode } from "./actions";
import { requireRole } from "@/lib/auth";
import BackLink from "@/components/BackLink";
import Link from "next/link";
import Icon from "@/components/Icon";
import Daftar from "@/components/Daftar";
import { getMe, staffRpc } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Pindai Barang" };

type Belum = { id: string; resiNo: string; receiver: string; tujuan: string; status: string; koli: number; ditimbang: number };

export default async function Pindai({ searchParams }: { searchParams: Promise<{ hal?: string; ok?: string }> }) {
  await requireRole(["HUB_MANAGER","CONTAINER_DRIVER","MITRA_POS","DEPO","DRIVER"]);
  const sp = await searchParams;
  if ((await getMe()).data?.role === "HUB_MANAGER") {
    const r = await staffRpc<Belum[]>("gudang_asal_antrean");
    const rows = r.data ?? [];
    return (
      <main className="wrap section stack">
        <BackLink />
        <div className="pghead"><div><h1>Pindai, timbang, dan tempatkan</h1><p className="muted">Satu alur untuk barang yang baru tiba di gudang. Status berubah otomatis menjadi stok siap kirim.</p></div></div>
        <ol className="alurstep" aria-label="Langkah">
          <li><span><Icon name="scan" size={18} /></span><b>1. Pindai</b><small>Resi atau barcode barang</small></li>
          <li><span><Icon name="scale" size={18} /></span><b>2. Ukur</b><small>Berat dan volume</small></li>
          <li><span><Icon name="layers" size={18} /></span><b>3. QC dan tempatkan</b><small>Pilih gudang</small></li>
        </ol>
        {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
        <section className="card stack"><h2 className="cardh">Pindai barang</h2><Pemindai onKode={cariKode} /></section>
        <section className="stack" aria-label="Stok belum siap">
          <div className="row" style={{ justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><h2 style={{ margin: 0 }}>Menunggu diproses <span className="pill wait">{rows.length}</span></h2>
            <div className="pgaksi"><Link href="/app/gudang" className="btn ghost"><Icon name="layers" size={18} /> Barang tiba (tujuan)</Link></div></div>
          <p className="muted" style={{ margin: 0 }}>Resi baru dari Kasir masuk di sini otomatis. Ketuk resi (atau pindai labelnya), isi berat dan ukuran tiap barang, QC, dan pilih gudang. Setelah disimpan, resi menjadi stok siap muat untuk Kepala Operasional. Kendaraan, alat berat, dan barang khusus melewati timbang (buka resinya, pilih lewati timbang).</p>
          {r.error && <div className="err" role="alert">{r.error}</div>}
          {!r.error && rows.length === 0 && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="check" size={28} /></span><b>Tidak ada resi yang menunggu diproses</b></div>}
          <Daftar p={sp.hal} path="/app/pindai" satuan="resi" kelas="crows" ukuran={12} items={rows.map((x) => (
            <Link key={x.id} href={`/app/terima/${x.id}`} className="card crow lift">
              <span className="ck"><b>{x.resiNo}</b><small>{x.receiver} · {x.tujuan}</small></span>
              <span className="cm"><span>{x.ditimbang}/{x.koli} koli diukur</span></span>
              <span className={`pill ${x.status === "SORTED_INVOICED" ? "done" : "wait"}`}>{x.status === "CREATED" ? "Baru, belum diterima" : x.status === "PICKED_UP" ? "Dalam perjalanan ke gudang" : "Perlu ukur dan QC"}</span>
            </Link>
          ))} />
        </section>
      </main>
    );
  }
  return (
    <main className="wrap narrow section stack">
      <BackLink />
      <div><h1 style={{ marginBottom: 2 }}>Pindai barang</h1><p className="muted" style={{ margin: 0 }}>Pindai barcode atau QR di label untuk membuka resi, lalu lanjutkan langkahnya.</p></div>
      <Pemindai onKode={cariKode} />
    </main>
  );
}
