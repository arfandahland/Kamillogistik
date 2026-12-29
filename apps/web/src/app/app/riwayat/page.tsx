import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import Daftar from "@/components/Daftar";
import StatRow from "@/components/StatRow";
import { tanggalWaktu } from "@/lib/brand";

export const metadata: Metadata = { title: "Riwayat Driver" };
export const dynamic = "force-dynamic";
type R = { hariIni: number; minggu: number; antarHariIni: number; antarMinggu: number; antarTotal: number; riwayat: { id: string; resiNo: string; status: string; catatan: string | null; waktu: string }[] };
const LABEL: Record<string, string> = { DELIVERED: "Terkirim", PICKED_UP: "Dijemput", IN_TRANSIT_LOCAL: "Diantar", OUT_FOR_DELIVERY: "Diantar", AT_ORIGIN_HUB: "Di gudang", AT_DEST_HUB: "Di gudang tujuan" };

/** Rekap dan riwayat Driver: hitungan kegiatan dan daftar resi yang pernah ditangani (30 hari). */
export default async function Riwayat({ searchParams }: { searchParams: Promise<{ hal?: string }> }) {
  await requireRole(["DRIVER"]);
  const sp = await searchParams;
  const r = await staffRpc<R>("driver_riwayat", { p_days: 30 });
  if (r.error || !r.data) return <main className="wrap section stack"><div className="err" role="alert">{r.error ?? "Riwayat belum tersedia."}</div></main>;
  const d = r.data;
  return (
    <section className="hub stack wrap" aria-label="Riwayat driver">
      <div className="pghead"><div><h1>Riwayat dan rekap</h1></div></div>
      <StatRow items={[
        { ikon: "check", n: d.antarHariIni, label: "Terkirim hari ini" },
        { ikon: "truck", n: d.antarMinggu, label: "Terkirim 7 hari" },
        { ikon: "box", n: d.hariIni, label: "Kegiatan hari ini" },
        { ikon: "layers", n: d.antarTotal, label: "Terkirim 30 hari" },
      ]} />
      <div className="card hubcard stack" style={{ gap: 6 }}>
        <h2 style={{ margin: 0 }}>Kegiatan 30 hari terakhir</h2>
        {d.riwayat.length === 0 ? <p className="muted" style={{ margin: 0 }}>Belum ada kegiatan.</p> : <Daftar tag="ul" kelas="rows" p={sp.hal} path="/app/riwayat" satuan="kegiatan" ukuran={10} items={d.riwayat.map((x, i) => <li key={`${x.id}-${i}`}><Link href={`/app/resi/${x.id}`}><b>{x.resiNo}</b><small>{tanggalWaktu(x.waktu)}{x.catatan ? ` · ${x.catatan}` : ""}</small></Link><span className={`pill ${x.status === "DELIVERED" ? "ok" : "go"}`}>{LABEL[x.status] ?? x.status}</span></li>)} />}
      </div>
    </section>
  );
}
