import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import BackLink from "@/components/BackLink";
import Pager from "@/components/Pager";
import { halamanDari } from "@/lib/halaman";
import Icon from "@/components/Icon";
import TinjauKartu, { type Tinjau } from "@/components/TinjauKartu";

export const metadata: Metadata = { title: "Tinjau absen" };
export const dynamic = "force-dynamic";
const STATUS: [string, string][] = [["MENUNGGU", "Menunggu"], ["DISETUJUI", "Disetujui"], ["DITOLAK", "Ditolak"]];

/** Absen yang ditandai sistem (QR cabang lain, di luar radius, tanpa lokasi, lapangan di luar lokasi dikenal, foto acuan baru). Diputuskan HRD. */
export default async function TinjauAbsen({ searchParams }: { searchParams: Promise<{ st?: string; hal?: string }> }) {
  const me = await requireRole(["HRD", "SUPER_ADMIN", "OWNER", "FINANCE"]);
  const sp = await searchParams;
  const st = STATUS.find(([k]) => k === sp.st)?.[0] ?? "MENUNGGU";
  const r = await staffRpc<Tinjau[]>("hr_absen_tinjau_list", { p_status: st, p_branch: null });
  const rows = r.data ?? [];
  const pg = halamanDari(rows, sp.hal);
  const bisa = me.role === "HRD" || me.role === "SUPER_ADMIN";
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Tinjau absen</h1><p className="muted">Absen yang ditandai sistem. Bandingkan selfie dengan foto acuan wajah, lalu setujui atau tolak. Pengenalan wajah otomatis menyusul; saat ini keputusan ada di HRD.</p></div></div>
      {r.error && <div className="err" role="alert">{r.error}</div>}
      <div className="arus-baris" role="group" aria-label="Status tinjauan">
        {STATUS.map(([k, t]) => <Link key={k} href={`/app/absen/tinjau${k === "MENUNGGU" ? "" : `?st=${k}`}`} className={`arus-cap ${st === k ? "on" : ""}`} aria-pressed={st === k}><span>{t}</span></Link>)}
      </div>
      {rows.length === 0 ? (
        <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="check" size={28} /></span><b>{st === "MENUNGGU" ? "Tidak ada absen yang perlu ditinjau" : "Belum ada data"}</b><p className="muted" style={{ margin: "4px 0 0" }}>{st === "MENUNGGU" ? "Semua absen terbaru bersih." : "Daftar ini terisi setelah HRD memutuskan."}</p></div>
      ) : <div className="stagger fstack">{pg.tampil.map((t) => <TinjauKartu key={t.id} t={t} bisaPutuskan={bisa} />)}</div>}
      <Pager h={pg} path="/app/absen/tinjau" params={{ st: sp.st }} satuan="absen" />
    </main>
  );
}
