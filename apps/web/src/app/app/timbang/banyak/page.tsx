import type { Metadata } from "next";
import BackLink from "@/components/BackLink";
import TimbangBanyak, { type ResiAntre } from "@/components/TimbangBanyak";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { timbangBanyak } from "../actions";

export const metadata: Metadata = { title: "Timbang Banyak Resi" };

export default async function TimbangBanyakHalaman({ searchParams }: { searchParams: Promise<{ ok?: string; e?: string }> }) {
  await requireRole(["HUB_MANAGER", "WAREHOUSE", "DEPO", "SUPER_ADMIN", "MITRA_POS"]);
  const sp = await searchParams;
  const r = await staffRpc<ResiAntre[]>("timbang_antrean");
  return (
    <main className="wrap narrow section stack tbpage">
      <BackLink href="/app/timbang" ke="timbang" />
      <header className="pghead"><div><h1>Timbang banyak resi</h1><p className="muted">Untuk puluhan atau ratusan resi: kelompokkan resi yang beratnya sama (misalnya 20 resi 30 kg, 30 resi 45 kg), isi berat sekali, foto sekali. Foto otomatis tersimpan di setiap resi terpilih. Ulangi untuk kelompok berikutnya.</p></div></header>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {(sp.e || r.error) && <div className="err" role="alert">{sp.e ?? r.error}</div>}
      <TimbangBanyak antrean={r.data ?? []} action={timbangBanyak} />
    </main>
  );
}
