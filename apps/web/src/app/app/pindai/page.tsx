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

type Belum = { id: string; resiNo: string; receiver: string; tujuan: string; koli: number; ditimbang: number; kg: number; cbm: number; dimensi: string | null };

export default async function Pindai({ searchParams }: { searchParams: Promise<{ hal?: string }> }) {
  await requireRole(["HUB_MANAGER","CONTAINER_DRIVER","MITRA_POS","DEPO"]);
  const sp = await searchParams;
  if ((await getMe()).data?.role === "HUB_MANAGER") {
    const r = await staffRpc<Belum[]>("hub_stok_belum_siap");
    const rows = r.data ?? [];
    return (
      <main className="wrap section stack">
        <BackLink />
        <div className="pghead"><div><h1>Pindai, timbang, dan tempatkan</h1><p className="muted">Satu alur untuk barang yang baru tiba di gudang. Status berubah otomatis menjadi stok siap kirim.</p></div></div>
        <ol className="alurstep" aria-label="Langkah">
          <li><span><Icon name="scan" size={18} /></span><b>1. Pindai</b><small>Barcode di label</small></li>
          <li><span><Icon name="scale" size={18} /></span><b>2. Ukur</b><small>Berat dan volume</small></li>
          <li><span><Icon name="layers" size={18} /></span><b>3. QC dan tempatkan</b><small>Gudang 1 atau 2 (Makassar)</small></li>
        </ol>
        <section className="card stack"><h2 className="cardh">Pindai barang</h2><Pemindai onKode={cariKode} /></section>
        <section className="stack" aria-label="Stok belum siap">
          <div className="row" style={{ justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><h2 style={{ margin: 0 }}>Stok belum siap <span className="pill wait">{rows.length}</span></h2>
            <div className="pgaksi"><Link href="/app/gudang" className="btn ghost"><Icon name="layers" size={18} /> QC dan penempatan</Link><Link href="/app/timbang" className="btn ghost"><Icon name="scale" size={18} /> Timbang manual</Link></div></div>
          <p className="muted" style={{ margin: 0 }}>Paket yang belum selesai diukur. Setelah ukur dan QC selesai, resi masuk Stok siap kirim dan menjadi tugas Kepala Operasional. Kendaraan, alat berat, dan barang khusus melewati timbang (buka resinya, pilih lewati timbang).</p>
          {r.error && <div className="err" role="alert">{r.error}</div>}
          {!r.error && rows.length === 0 && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="check" size={28} /></span><b>Semua paket sudah diproses</b></div>}
          <Daftar p={sp.hal} path="/app/pindai" satuan="resi" kelas="crows" ukuran={12} items={rows.map((x) => (
            <Link key={x.id} href={`/app/resi/${x.id}`} className="card crow lift">
              <span className="ck"><b>{x.resiNo}</b><small>{x.receiver} · {x.tujuan}</small></span>
              <span className="cm"><span>{x.ditimbang}/{x.koli} koli</span><small>{Number(x.kg).toLocaleString("id-ID", { maximumFractionDigits: 1 })} kg · {Number(x.cbm).toLocaleString("id-ID", { maximumFractionDigits: 3 })} m³</small>{x.dimensi && <small>{x.dimensi} cm</small>}</span>
              <span className={`pill ${x.ditimbang >= x.koli && x.koli > 0 ? "done" : "wait"}`}>{x.ditimbang >= x.koli && x.koli > 0 ? "Perlu QC" : "Belum ditimbang"}</span>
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
