import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import StatRow from "@/components/StatRow";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import type { KurirPilihan } from "@/components/JemputKartu";

export const metadata: Metadata = { title: "Armada dan Kurir" };

type Armada = { kurir: (KurirPilihan & { cabang: string | null; terakhir: string | null })[]; belumDitugaskan: number; terlewat: number };

export default async function ArmadaHalaman() {
  await requireRole(["SUPER_ADMIN", "OWNER", "HUB_MANAGER", "DISPATCHER"]);
  const q = await staffRpc<Armada>("staff_fleet");
  const d = q.data;
  const idle = d?.kurir.filter((k) => k.status === "IDLE").length ?? 0;
  const duty = (d?.kurir.length ?? 0) - idle;
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <h1>Armada dan kurir</h1>
      <p className="muted" style={{ marginTop: -6 }}>Kurir bertugas bila punya tugas jemput atau barang yang sedang diantar. Selain itu dianggap bebas dan siap diberi tugas.</p>
      {q.error && <div className="err" role="alert">{q.error}</div>}
      <StatRow items={[
        { ikon: "users", n: idle, label: "Kurir bebas" },
        { ikon: "truck", n: duty, label: "Sedang bertugas" },
        { ikon: "alert", n: d?.belumDitugaskan ?? 0, label: "Jemputan belum ditugaskan", href: "/app/jemput?k=belum", warm: (d?.belumDitugaskan ?? 0) > 0 },
        { ikon: "clock", n: d?.terlewat ?? 0, label: "Terlewat jadwal", href: "/app/jemput?k=terlewat", warm: (d?.terlewat ?? 0) > 0 },
      ]} />
      <div className="stagger fstack">
        {(d?.kurir ?? []).map((k) => (
          <article key={k.id} className="card stack" style={{ gap: 4 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{k.nama}</b><span className={`pill ${k.status === "IDLE" ? "ok" : "go"}`}>{k.status === "IDLE" ? "Bebas" : "Bertugas"}</span></div>
            <div className="muted">{k.cabang ?? "Semua cabang"} · {k.tugas} tugas jemput · {k.antar} barang diantar</div>
            {k.terakhir && <div className="muted">Aktivitas terakhir {new Date(k.terakhir).toLocaleString("id-ID", { timeZone: "Asia/Makassar", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>}
          </article>
        ))}
        {(d?.kurir ?? []).length === 0 && !q.error && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="truck" size={28} /></span><b>Belum ada kurir di cabang ini</b><p className="muted" style={{ margin: "4px 0 0" }}>Pemilik membuat akun kurir di menu Petugas.</p></div>}
      </div>
      <p><Link className="btn" href="/app/jemput">Atur penugasan jemput</Link></p>
    </main>
  );
}
