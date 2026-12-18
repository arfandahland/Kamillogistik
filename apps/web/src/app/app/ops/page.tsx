import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import Daftar from "@/components/Daftar";
import ManifestBaris, { type ManifestRow } from "@/components/ManifestBaris";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Ops dan Trip" };
const FILTER = [
  { k: "", t: "Semua", st: [] as string[] }, { k: "siap", t: "Siap jalan", st: ["SEALED"] }, { k: "muat", t: "Muat", st: ["OPEN"] },
  { k: "jalan", t: "Berjalan", st: ["IN_TRANSIT"] }, { k: "tiba", t: "Tiba", st: ["ARRIVED", "UNLOADED"] },
];

/** Tab Ops Kasir: manifest yang sudah dibuat, per status. Penugasan driver dan keberangkatan dilakukan Manajer Operasional di menu Tugas. */
export default async function Ops({ searchParams }: { searchParams: Promise<{ s?: string; hal?: string }> }) {
  const me = await requireRole(["MITRA_POS", "SUPER_ADMIN", "OWNER"]);
  if (me.role === "MITRA_POS") redirect("/app/manifest"); // Kasir mengelola manifest di tab Manifest; keberangkatan oleh Manajer Operasional
  const sp = await searchParams;
  const f = FILTER.find((x) => x.k === sp.s) ?? FILTER[0]!;
  const r = await staffRpc<ManifestRow[]>("manifest_list", { p_status: null, p_limit: 300 });
  const semua = r.data ?? [];
  const jumlah = (st: string[]) => (st.length ? semua.filter((m) => st.includes(m.status)).length : semua.length);
  const rows = f.st.length ? semua.filter((m) => f.st.includes(m.status)) : semua;
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Ops dan trip</h1><p className="muted">Manifest yang sudah Anda buat otomatis masuk daftar siap jalan. Manajer Operasional memilih manifest, menugaskan driver, dan memberangkatkannya.</p></div></div>
      <div className="kchips" role="tablist" aria-label="Status trip" style={{ overflowX: "auto", flexWrap: "nowrap" }}>
        {FILTER.map((x) => <Link key={x.k} role="tab" aria-selected={x.k === f.k} className={`kchip ${x.k === f.k ? "on" : ""}`} href={x.k ? `/app/ops?s=${x.k}` : "/app/ops"} style={{ whiteSpace: "nowrap" }}>{x.t} <b>{jumlah(x.st)}</b></Link>)}
      </div>
      {r.error && <div className="err" role="alert">{r.error}</div>}
      <Daftar p={sp.hal} path="/app/ops" params={{ s: f.k }} kelas="mlist" satuan="manifest" ukuran={10} tanpaSaring items={rows.map((m) => <ManifestBaris key={m.id} m={m} />)} />
      {!r.error && rows.length === 0 && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="ship" size={28} /></span><b>Belum ada manifest di status ini</b></div>}
    </main>
  );
}
