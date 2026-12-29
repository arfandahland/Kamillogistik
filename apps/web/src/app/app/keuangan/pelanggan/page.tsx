import type { Metadata } from "next";
import BackLink from "@/components/BackLink";
import Daftar from "@/components/Daftar";
import SubmitButton from "@/components/SubmitButton";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { simpanTempo } from "./actions";

export const metadata: Metadata = { title: "Tempo dan pajak pelanggan" };
export const dynamic = "force-dynamic";

type P = { id: string; nama: string; tempo: number; mulai: string | null; npwp: string | null; alamat?: string | null; pph23: boolean };
const MULAI: Record<string, string> = { "": "Seperti biasa", RESI: "Tanggal resi terbit", SJ: "Surat jalan fisik kembali", INVOICE: "Invoice diterima pelanggan" };

export default async function TempoPelanggan({ searchParams }: { searchParams: Promise<{ ok?: string; e?: string; hal?: string }> }) {
  const me = await requireRole(["SUPER_ADMIN", "OWNER", "FINANCE"]);
  const sp = await searchParams;
  const r = await staffRpc<P[]>("keuangan_pelanggan_daftar");
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink href="/app/keuangan" ke="keuangan" />
      <div className="pghead"><div><h1>Tempo dan pajak pelanggan</h1><p className="muted">Berlaku untuk invoice yang terbit setelah disimpan. Invoice lama tidak berubah.</p></div></div>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {(sp.e || r.error) && <div className="err" role="alert">{sp.e ?? r.error}</div>}
      {r.data?.length === 0 && <div className="card muted">Belum ada pelanggan perusahaan.</div>}
      <Daftar p={sp.hal} path="/app/keuangan/pelanggan" satuan="pelanggan" kelas="stack" items={(r.data ?? []).map((c) => (
        <article key={c.id} className="card stack" style={{ gap: 4 }}>
          <b>{c.nama}</b>
          <div className="muted small">{c.tempo === 0 ? "Tunai" : `Tempo ${c.tempo} hari`} · mulai: {MULAI[c.mulai ?? ""]} · NPWP {c.npwp ?? "belum diisi"}{c.pph23 ? " · potong PPh 23" : ""}</div>
          {me.role !== "OWNER" && (
            <details><summary style={{ cursor: "pointer" }}>▾ Ubah</summary>
              <form action={simpanTempo} className="stack"><input type="hidden" name="id" value={c.id} />
                <div className="rbrow">
                  <div className="rbf"><label className="f" htmlFor={`t-${c.id}`}>Tempo (hari, 0 = tunai)</label><input id={`t-${c.id}`} name="tempo" type="number" min={0} max={365} inputMode="numeric" required defaultValue={c.tempo} /></div>
                  <div className="rbf"><label className="f" htmlFor={`m-${c.id}`}>Dihitung sejak</label><select id={`m-${c.id}`} name="mulai" defaultValue={c.mulai ?? ""}>{Object.entries(MULAI).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
                </div>
                <div className="rbf"><label className="f" htmlFor={`n-${c.id}`}>NPWP (15 atau 16 angka)</label><input id={`n-${c.id}`} name="npwp" inputMode="numeric" maxLength={25} autoComplete="off" defaultValue={c.npwp ?? ""} /></div>
                <div className="rbf"><label className="f" htmlFor={`a-${c.id}`}>Alamat pajak (sesuai NPWP, untuk faktur)</label><textarea id={`a-${c.id}`} name="alamat" maxLength={300} defaultValue={c.alamat ?? ""} /></div>
                <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" name="pph23" defaultChecked={c.pph23} style={{ width: 20, height: 20 }} /> Pelanggan memotong PPh 23 (2% dari DPP)</label>
                <SubmitButton className="btn green" steps={["Menyimpan…"]}>Simpan</SubmitButton>
              </form>
            </details>)}
        </article>))} />
    </main>
  );
}
