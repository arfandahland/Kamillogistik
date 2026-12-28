import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import CariProspek from "@/components/CariProspek";
import { LABEL_STATUS as LABEL, LABEL_SUMBER, type Prospek as P } from "@/lib/prospek";
import StatRow from "@/components/StatRow";
import SubmitButton from "@/components/SubmitButton";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { tanggal } from "@/lib/brand";
import Daftar from "@/components/Daftar";
import TombolKonfirmasi from "@/components/ui/Konfirmasi";
import { simpanProspek, hapusProspek, hubungkanResi } from "./actions";

export const metadata: Metadata = { title: "Prospek dan Tindak Lanjut" };
export const dynamic = "force-dynamic";
/** Prospek dan tindak lanjut Marketing: calon pelanggan, status, dan tanggal menghubungi lagi. */
export default async function Prospek({ searchParams }: { searchParams: Promise<{ ok?: string; e?: string; hal?: string }> }) {
  await requireRole(["MARKETING"]);
  const sp = await searchParams;
  const q = await staffRpc<P[]>("prospek_list");
  const list = q.data ?? [];
  const aktif = list.filter((p) => !["DEAL", "BATAL"].includes(p.status));
  const sumber = Object.entries(LABEL_SUMBER).map(([k, t]) => ({ t, n: list.filter((p) => p.sumber === k).length, deal: list.filter((p) => p.sumber === k && p.status === "DEAL").length })).filter((x) => x.n > 0);
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <div className="pghead"><div><h1>Prospek dan tindak lanjut</h1><p className="muted">Catat calon pelanggan, status, dan kapan menghubungi lagi.</p></div></div>
      <StatRow items={[{ ikon: "users", n: aktif.length, label: "Prospek aktif" }, { ikon: "alert", n: list.filter((p) => p.terlambat).length, label: "Perlu ditindaklanjuti", warm: list.some((p) => p.terlambat) }, { ikon: "check", n: list.filter((p) => p.status === "DEAL").length, label: "Deal" }]} />
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {(sp.e || q.error) && <div className="err" role="alert">{sp.e ?? q.error}</div>}
      <CariProspek />
      <form action={simpanProspek} className="card stack">
        <h2 style={{ margin: 0 }}>Tambah prospek</h2>
        <label className="f" htmlFor="p-nama">Nama calon pelanggan</label><input id="p-nama" name="nama" required minLength={2} maxLength={120} autoComplete="off" />
        <label className="f" htmlFor="p-hp">Nomor WhatsApp</label><input id="p-hp" name="hp" inputMode="tel" maxLength={30} autoComplete="off" />
        <label className="f" htmlFor="p-kota">Kota</label><input id="p-kota" name="kota" maxLength={60} autoComplete="off" />
        <label className="f" htmlFor="p-sumber">Ketemu dari mana</label><select id="p-sumber" name="sumber" defaultValue=""><option value="">Belum diisi</option>{Object.entries(LABEL_SUMBER).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <label className="f" htmlFor="p-cat">Catatan</label><input id="p-cat" name="catatan" maxLength={500} autoComplete="off" />
        <label className="f" htmlFor="p-tgl">Hubungi lagi tanggal</label><input id="p-tgl" name="tindak" type="date" />
        <input type="hidden" name="status" value="BARU" />
        <SubmitButton className="btn green" steps={["Menyimpan…"]}><Icon name="plus" size={18} /> Simpan prospek</SubmitButton>
      </form>
      {sumber.length > 0 && <section className="card stack" style={{ gap: 4 }} aria-label="Sumber prospek"><h2 style={{ margin: 0 }}>Sumber prospek</h2>{sumber.map((x) => <div key={x.t} style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><span>{x.t}</span><span className="mono">{x.n} prospek · {x.deal} deal</span></div>)}</section>}
      {list.length === 0 && <p className="muted">Belum ada prospek.</p>}
      {list.length > 0 && (<>
        <div className="fchips" aria-label="Unduh data"><a className="fchip" href="/app/marketing/prospek/unduh" download>Unduh Excel</a><a className="fchip" href="/app/marketing/prospek/unduh?f=csv" download>Unduh CSV</a></div>
      </>)}
      <Daftar p={sp.hal} path="/app/marketing/prospek" satuan="prospek" kelas="stack" items={list.map((p) => (
          <article key={p.id} className="card stack" style={{ gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{p.nama}</b><span className={`pill ${p.status === "DEAL" ? "done" : p.terlambat ? "late" : "wait"}`}>{LABEL[p.status] ?? p.status}</span></div>
            {p.catatan && <span className="muted">{p.catatan}</span>}
            <small className="muted">{p.hp ?? "tanpa nomor"}{p.kota ? ` · ${p.kota}` : ""}{p.sumber ? ` · dari ${LABEL_SUMBER[p.sumber] ?? p.sumber}` : ""}{p.tindakLanjut ? ` · hubungi lagi ${tanggal(p.tindakLanjut)}` : ""}</small>
            <form action={simpanProspek} className="stack" style={{ gap: 6 }}>
              <input type="hidden" name="id" value={p.id} /><input type="hidden" name="nama" value={p.nama} /><input type="hidden" name="hp" value={p.hp ?? ""} /><input type="hidden" name="catatan" value={p.catatan ?? ""} />
              <label className="f" htmlFor={`s-${p.id}`}>Status</label>
              <select id={`s-${p.id}`} name="status" defaultValue={p.status}>{Object.entries(LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              <label className="f" htmlFor={`t-${p.id}`}>Hubungi lagi</label><input id={`t-${p.id}`} name="tindak" type="date" defaultValue={p.tindakLanjut ?? ""} />
              <SubmitButton className="btn sm" steps={["Menyimpan…"]}>Perbarui</SubmitButton>
            </form>
            {p.resiNo ? <div className="small">Resi pertama: <Link className="mono" href={`/app/resi/${p.resiId}`}>{p.resiNo}</Link></div> : (
              <details><summary className="small" style={{ cursor: "pointer" }}>▾ Hubungkan ke resi pertama</summary>
                <form action={hubungkanResi} style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 6 }}><input type="hidden" name="id" value={p.id} /><input name="resi" required aria-label={`Nomor resi ${p.nama}`} placeholder="Nomor resi" style={{ flex: "1 1 160px" }} /><SubmitButton className="btn sm" steps={["Menyimpan…"]}>Hubungkan</SubmitButton></form>
              </details>)}
            <form action={hapusProspek}><input type="hidden" name="id" value={p.id} /><TombolKonfirmasi bahaya className="btn ghost danger-outline sm" judul={`Hapus prospek ${p.nama}?`} pesan="Prospek dihapus dari daftar dan tidak bisa dikembalikan." labelYa="Ya, hapus" steps={["Menghapus…"]}>Hapus</TombolKonfirmasi></form>
          </article>
        ))} />
    </main>
  );
}
