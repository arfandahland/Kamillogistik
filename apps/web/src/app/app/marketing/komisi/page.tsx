import type { Metadata } from "next";
import { redirect } from "next/navigation";
import SubmitButton from "@/components/SubmitButton";
import Pager from "@/components/Pager";
import { halamanDari } from "@/lib/halaman";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { aturKomisi } from "./actions";

export const metadata: Metadata = { title: "Aturan Komisi Marketing" };
export const dynamic = "force-dynamic";
type B = { id: string; nama: string; persen: number; diatur: boolean };

/** Persen komisi tiap Marketing (dari omzet). Hanya Pemilik, Super Admin, dan Kepala Cabang Jakarta; cabang lain ditolak oleh database. */
export default async function Komisi({ searchParams }: { searchParams: Promise<{ ok?: string; e?: string; hal?: string }> }) {
  const me = await requireRole(["SUPER_ADMIN", "OWNER", "KEPALA_CABANG"]);
  if (me.role === "KEPALA_CABANG" && !/jakarta/i.test(me.branchName ?? "")) redirect("/app/marketing/laporan");
  const sp = await searchParams;
  const q = await staffRpc<B[]>("komisi_aturan_list");
  const pg = halamanDari(q.data ?? [], sp.hal);
  if (q.error) return <main className="wrap"><div className="err" role="alert">{q.error}</div></main>;
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <div className="pghead"><div><h1>Aturan komisi marketing</h1><p className="muted">Komisi dihitung dari omzet resi bulan berjalan. Atur persen tiap marketing; marketing hanya melihat komisinya sendiri.</p></div></div>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {sp.e && <div className="err" role="alert">{sp.e}</div>}
      {(q.data ?? []).length === 0 && <p className="muted">Belum ada marketing aktif.</p>}
      {pg.tampil.map((m) => (
        <form key={m.id} action={aturKomisi} className="card stack" style={{ gap: 6 }}>
          <b>{m.nama}</b>
          <input type="hidden" name="id" value={m.id} />
          <label className="f" htmlFor={`k-${m.id}`}>Komisi (% dari omzet){m.diatur ? "" : " – belum diatur"}</label>
          <input id={`k-${m.id}`} name="persen" inputMode="decimal" defaultValue={m.diatur ? String(m.persen) : ""} required />
          <SubmitButton className="btn sm" steps={["Menyimpan…"]}>Simpan</SubmitButton>
        </form>
      ))}
      <Pager h={pg} path="/app/marketing/komisi" satuan="marketing" />
    </main>
  );
}
