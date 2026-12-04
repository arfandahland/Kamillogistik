import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import { staffRpc } from "@/lib/supabase/server";
import { tanggalWaktu } from "@/lib/brand";
import StatRow from "@/components/StatRow";
import { requireRole } from "@/lib/auth";
import Daftar from "@/components/Daftar";
import BackLink from "@/components/BackLink";

export const metadata: Metadata = { title: "Resi Terlambat" };
type Row = { id: string; resiNo: string; status: string; pengirim: string; penerima: string; asal: string; tujuan: string; manifest: string; moda: string; eta: string; telatHari: number };

export default async function Terlambat({ searchParams }: { searchParams: Promise<{ hal?: string; min?: string }> }) {
  await requireRole(["SUPER_ADMIN", "OWNER", "HUB_MANAGER", "WAREHOUSE", "MITRA_POS", "CS_SALES"]);
  const sp = await searchParams;
  const r = await staffRpc<Row[]>("shipment_late_list");
  const semua = r.data ?? [];
  const min = sp.min === "3" ? 3 : 1;
  const rows = semua.filter((x) => x.telatHari >= min);
  const parah = semua.filter((x) => x.telatHari >= 3).length;
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Resi terlambat</h1><p className="muted">Resi yang masih di perjalanan padahal perkiraan tiba manifestnya sudah lewat. Kabari penerima lebih awal, jangan tunggu ditanya.</p></div></div>
      <StatRow items={[
        { ikon: "clock", n: semua.length, label: "Resi terlambat", warm: semua.length > 0, href: "/app/terlambat" },
        { ikon: "alert", n: parah, label: "Lewat 3 hari atau lebih", warm: parah > 0, href: "/app/terlambat?min=3" },
      ]} />
      <nav className="chips wrapc" aria-label="Saring">
        <Link className={`chip ${min === 1 ? "on" : ""}`} href="/app/terlambat">Semua</Link>
        <Link className={`chip ${min === 3 ? "on" : ""}`} href="/app/terlambat?min=3">Lewat 3 hari+</Link>
      </nav>
      {r.error && <div className="err">{r.error}</div>}
      <Daftar p={sp.hal} path="/app/terlambat" params={{ min: sp.min }} kelas="rlist stagger" satuan="resi" items={rows.map((k) => (
        <Link key={k.id} href={`/app/resi/${k.id}`} className="card resi lift">
          <span className="ic warm"><Icon name="clock" size={24} /></span>
          <span className="meta"><span className="toprow"><b className="no">{k.resiNo}</b><span className="pill new">Terlambat {k.telatHari} hari</span></span>
            <small>{k.asal} → {k.tujuan} · {k.penerima}</small>
            <small>Manifest {k.manifest} · seharusnya tiba {tanggalWaktu(k.eta)}</small></span>
        </Link>
      ))} />
      {!r.error && rows.length === 0 && <div className="card kosong"><span className="kic"><Icon name="check" size={28} /></span><b>Tidak ada resi terlambat</b></div>}
    </main>
  );
}
