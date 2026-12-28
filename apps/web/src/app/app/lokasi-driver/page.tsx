import Daftar from "@/components/Daftar";
import FotoWajah from "@/components/FotoWajah";
import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import BackLink from "@/components/BackLink";
import SegarkanBerkala from "@/components/SegarkanBerkala";

export const metadata: Metadata = { title: "Posisi driver" };
type P = { id: string; nama: string; role: string; lat: number; lng: number; akurasi: number | null; menit: number };

/** Lokasi terakhir driver dari aplikasi Android atau tombol Bagikan di web; posisi lama (lebih dari 12 jam) tidak ditampilkan. */
export default async function LokasiDriver({ searchParams }: { searchParams: Promise<{ hal?: string }> }) {
  await requireRole(["SUPER_ADMIN", "OWNER", "HUB_MANAGER", "CS_SALES", "KEPALA_OPS"]);
  const r = await staffRpc<P[]>("driver_posisi_list");
  const list = r.data ?? [];
  const sp = await searchParams;
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <SegarkanBerkala />
      <BackLink />
      <div className="pghead"><div><h1>Posisi driver</h1>
        <p className="muted">Lokasi terakhir tiap driver, diperbarui sendiri tiap 30 detik. Aplikasi Android mengirim posisi selama driver punya tugas, juga saat layar mati.</p></div></div>
      {r.error && <div className="err" role="alert">{r.error}</div>}
      <Daftar p={sp.hal} path="/app/lokasi-driver" kelas="stack" satuan="driver" items={list.map((p) => (
          <div key={p.id} className="card">
            <span className="avatar" aria-hidden="true" style={{ float: "right" }}>{p.nama.slice(0, 2).toUpperCase()}<FotoWajah id={p.id} /></span>
            <b>{p.nama}</b> <small className="muted">{p.role === "CONTAINER_DRIVER" ? "Sopir kontainer" : "Driver"}</small>
            <p style={{ margin: "4px 0" }}>{p.menit < 1 ? "Baru saja" : p.menit < 60 ? `${p.menit} menit lalu` : `${Math.round(p.menit / 60)} jam lalu`}{p.akurasi ? ` · ketelitian sekitar ${p.akurasi} m` : ""}</p>
            <a className="btn ghost" href={`https://www.google.com/maps?q=${p.lat},${p.lng}`} target="_blank" rel="noopener noreferrer">Lihat di peta</a>
          </div>
        ))} />
        {list.length === 0 && <div className="card"><p className="muted" style={{ margin: 0 }}>Belum ada driver yang membagikan lokasi dalam 12 jam terakhir.</p></div>}
    </main>
  );
}
