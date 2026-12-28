import Pager from "@/components/Pager";
import { halamanDari } from "@/lib/halaman";
import type { Metadata } from "next";
import BackLink from "@/components/BackLink";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { ROLE_LABEL } from "@kamil/core";

export const metadata: Metadata = { title: "Pemakaian Halaman" };
export const dynamic = "force-dynamic";
type Baris = { path: string; total: number; hariAktif: number; perPeran: Record<string, number> };

export default async function Pemakaian({ searchParams }: { searchParams: Promise<{ hari?: string; hal?: string }> }) {
  await requireRole(["SUPER_ADMIN", "OWNER"]);
  const sp = await searchParams;
  const hari = [7, 28, 90].includes(Number(sp.hari)) ? Number(sp.hari) : 28;
  const r = await staffRpc<Baris[]>("page_usage_report", { p_days: hari });
  const rows = r.data ?? [];
  const pg = halamanDari(rows, sp.hal);
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <h1>Pemakaian halaman</h1>
      <p className="muted" style={{ marginTop: -6 }}>Berapa kali tiap halaman dibuka selama {hari} hari terakhir, tanpa nama orang. Halaman yang tidak muncul di sini belum dibuka sama sekali sejak pencatatan dimulai.</p>
      <p style={{ display: "flex", gap: 8 }}>{[7, 28, 90].map((h) => <a key={h} href={`/app/pemakaian?hari=${h}`} className={`fchip ${h === hari ? "on" : ""}`}>{h} hari</a>)}</p>
      {r.error && <div className="err">{r.error}</div>}
      {rows.length === 0 && !r.error ? <div className="card" style={{ textAlign: "center" }}><b>Belum ada data</b><p className="muted" style={{ margin: "4px 0 0" }}>Pencatatan berjalan sejak fitur ini dipasang. Data muncul setelah petugas membuka halaman.</p></div> : (
        <div className="card" style={{ overflowX: "auto" }}>
          <table data-noresp style={{ width: "100%", fontSize: 14 }}>
            <thead><tr><th style={{ textAlign: "left" }}>Halaman</th><th>Dibuka</th><th>Hari aktif</th><th style={{ textAlign: "left" }}>Per peran</th></tr></thead>
            <tbody>{pg.tampil.map((x) => (
              <tr key={x.path}><td><code>{x.path}</code></td><td className="r">{x.total}</td><td className="r">{x.hariAktif}</td>
                <td><small>{Object.entries(x.perPeran).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${(ROLE_LABEL as Record<string, string>)[k] ?? k} ${v}`).join(" · ")}</small></td></tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <Pager h={pg} path="/app/pemakaian" params={{ hari: sp.hari }} satuan="halaman" />
    </main>
  );
}
