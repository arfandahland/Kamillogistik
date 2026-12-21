import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import StatRow from "@/components/StatRow";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import Daftar from "@/components/Daftar";

export const metadata: Metadata = { title: "Armada dan Driver" };

type KurirPilihan = { id: string; nama: string; status: "IDLE" | "ON_DUTY"; tugas: number; antar: number };
type Armada = { kurir: (KurirPilihan & { cabang: string | null; terakhir: string | null })[]; belumDitugaskan: number; terlewat: number };

export default async function ArmadaHalaman({ searchParams }: { searchParams: Promise<{ hal?: string }> }) {
  const sp = await searchParams;
  await requireRole(["SUPER_ADMIN", "OWNER", "KEPALA_OPS"]);
  const q = await staffRpc<Armada>("staff_fleet");
  const d = q.data;
  const idle = d?.kurir.filter((k) => k.status === "IDLE").length ?? 0;
  const duty = (d?.kurir.length ?? 0) - idle;
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <h1>Armada dan driver</h1>
      <p className="muted" style={{ marginTop: -6 }}>Driver bertugas bila punya tugas atau barang yang sedang diantar. Selain itu dianggap bebas dan siap diberi tugas.</p>
      {q.error && <div className="err" role="alert">{q.error}</div>}
      <StatRow items={[
        { ikon: "users", n: idle, label: "Driver bebas" },
        { ikon: "truck", n: duty, label: "Sedang bertugas" },
      ]} />
      <Daftar p={sp.hal} path="/app/armada" satuan="kurir" kelas="stagger fstack" items={(d?.kurir ?? []).map((k) => (
          <article key={k.id} className="card stack" style={{ gap: 4 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{k.nama}</b><span className={`pill ${k.status === "IDLE" ? "ok" : "go"}`}>{k.status === "IDLE" ? "Bebas" : "Bertugas"}</span></div>
            <div className="muted">{k.cabang ?? "Semua cabang"} · {k.tugas} tugas jemput · {k.antar} barang diantar</div>
            {k.terakhir && <div className="muted">Aktivitas terakhir {new Date(k.terakhir).toLocaleString("id-ID", { timeZone: "Asia/Makassar", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>}
          </article>
        ))} />
      {(d?.kurir ?? []).length === 0 && !q.error && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="truck" size={28} /></span><b>Belum ada driver di cabang ini</b><p className="muted" style={{ margin: "4px 0 0" }}>Pemilik membuat akun driver di menu Petugas.</p></div>}
    </main>
  );
}
