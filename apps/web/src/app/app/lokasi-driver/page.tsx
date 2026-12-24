import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import BackLink from "@/components/BackLink";

export const metadata: Metadata = { title: "Posisi driver" };
type P = { nama: string; role: string; lat: number; lng: number; akurasi: number | null; menit: number };

/** Lokasi terakhir driver. Hanya ada bila driver membuka aplikasi dan mengizinkan lokasi; posisi lama (lebih dari 12 jam) tidak ditampilkan. */
export default async function LokasiDriver() {
  await requireRole(["SUPER_ADMIN", "OWNER", "HUB_MANAGER", "CS_SALES"]);
  const r = await staffRpc<P[]>("driver_posisi_list");
  const list = r.data ?? [];
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Posisi driver</h1>
        <p className="muted">Lokasi terakhir tiap driver yang sedang membuka aplikasi dan mengizinkan lokasi. Posisi tidak terkirim bila aplikasi ditutup.</p></div></div>
      {r.error && <div className="err" role="alert">{r.error}</div>}
      <div className="stack">
        {list.map((p) => (
          <div key={p.nama + p.menit} className="card">
            <b>{p.nama}</b> <small className="muted">{p.role === "CONTAINER_DRIVER" ? "Sopir kontainer" : "Driver"}</small>
            <p style={{ margin: "4px 0" }}>{p.menit < 1 ? "Baru saja" : p.menit < 60 ? `${p.menit} menit lalu` : `${Math.round(p.menit / 60)} jam lalu`}{p.akurasi ? ` · ketelitian sekitar ${p.akurasi} m` : ""}</p>
            <a className="btn ghost" href={`https://www.google.com/maps?q=${p.lat},${p.lng}`} target="_blank" rel="noopener noreferrer">Lihat di peta</a>
          </div>
        ))}
        {list.length === 0 && <div className="card"><p className="muted" style={{ margin: 0 }}>Belum ada driver yang membagikan lokasi dalam 12 jam terakhir.</p></div>}
      </div>
    </main>
  );
}
