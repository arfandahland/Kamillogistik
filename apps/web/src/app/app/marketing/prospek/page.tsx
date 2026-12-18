import type { Metadata } from "next";
import Icon from "@/components/Icon";
import StatRow from "@/components/StatRow";
import SubmitButton from "@/components/SubmitButton";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { tanggal } from "@/lib/brand";
import Daftar from "@/components/Daftar";
import TombolKonfirmasi from "@/components/ui/Konfirmasi";
import { simpanProspek, hapusProspek } from "./actions";

export const metadata: Metadata = { title: "Prospek dan Tindak Lanjut" };
export const dynamic = "force-dynamic";
type P = { id: string; nama: string; hp: string | null; catatan: string | null; status: string; tindakLanjut: string | null; terlambat: boolean };
const LABEL: Record<string, string> = { BARU: "Baru", DIHUBUNGI: "Sudah dihubungi", PENAWARAN: "Penawaran terkirim", DEAL: "Deal", BATAL: "Batal" };

/** Prospek dan tindak lanjut Marketing: calon pelanggan, status, dan tanggal menghubungi lagi. */
export default async function Prospek({ searchParams }: { searchParams: Promise<{ ok?: string; e?: string; hal?: string }> }) {
  await requireRole(["MARKETING"]);
  const sp = await searchParams;
  const q = await staffRpc<P[]>("prospek_list");
  const list = q.data ?? [];
  const aktif = list.filter((p) => !["DEAL", "BATAL"].includes(p.status));
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <div className="pghead"><div><h1>Prospek dan tindak lanjut</h1><p className="muted">Catat calon pelanggan, status, dan kapan menghubungi lagi.</p></div></div>
      <StatRow items={[{ ikon: "users", n: aktif.length, label: "Prospek aktif" }, { ikon: "alert", n: list.filter((p) => p.terlambat).length, label: "Perlu ditindaklanjuti", warm: list.some((p) => p.terlambat) }, { ikon: "check", n: list.filter((p) => p.status === "DEAL").length, label: "Deal" }]} />
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {(sp.e || q.error) && <div className="err" role="alert">{sp.e ?? q.error}</div>}
      <form action={simpanProspek} className="card stack">
        <h2 style={{ margin: 0 }}>Tambah prospek</h2>
        <label className="f" htmlFor="p-nama">Nama calon pelanggan</label><input id="p-nama" name="nama" required minLength={2} maxLength={120} autoComplete="off" />
        <label className="f" htmlFor="p-hp">Nomor WhatsApp</label><input id="p-hp" name="hp" inputMode="tel" maxLength={30} autoComplete="off" />
        <label className="f" htmlFor="p-cat">Catatan</label><input id="p-cat" name="catatan" maxLength={500} autoComplete="off" />
        <label className="f" htmlFor="p-tgl">Hubungi lagi tanggal</label><input id="p-tgl" name="tindak" type="date" />
        <input type="hidden" name="status" value="BARU" />
        <SubmitButton className="btn green" steps={["Menyimpan…"]}><Icon name="plus" size={18} /> Simpan prospek</SubmitButton>
      </form>
      {list.length === 0 && <p className="muted">Belum ada prospek.</p>}
      <Daftar p={sp.hal} path="/app/marketing/prospek" satuan="prospek" kelas="stack" items={list.map((p) => (
          <article key={p.id} className="card stack" style={{ gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{p.nama}</b><span className={`pill ${p.status === "DEAL" ? "done" : p.terlambat ? "late" : "wait"}`}>{LABEL[p.status] ?? p.status}</span></div>
            {p.catatan && <span className="muted">{p.catatan}</span>}
            <small className="muted">{p.hp ?? "tanpa nomor"}{p.tindakLanjut ? ` · hubungi lagi ${tanggal(p.tindakLanjut)}` : ""}</small>
            <form action={simpanProspek} className="stack" style={{ gap: 6 }}>
              <input type="hidden" name="id" value={p.id} /><input type="hidden" name="nama" value={p.nama} /><input type="hidden" name="hp" value={p.hp ?? ""} /><input type="hidden" name="catatan" value={p.catatan ?? ""} />
              <label className="f" htmlFor={`s-${p.id}`}>Status</label>
              <select id={`s-${p.id}`} name="status" defaultValue={p.status}>{Object.entries(LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              <label className="f" htmlFor={`t-${p.id}`}>Hubungi lagi</label><input id={`t-${p.id}`} name="tindak" type="date" defaultValue={p.tindakLanjut ?? ""} />
              <SubmitButton className="btn sm" steps={["Menyimpan…"]}>Perbarui</SubmitButton>
            </form>
            <form action={hapusProspek}><input type="hidden" name="id" value={p.id} /><TombolKonfirmasi bahaya className="btn ghost danger-outline sm" judul={`Hapus prospek ${p.nama}?`} pesan="Prospek dihapus dari daftar dan tidak bisa dikembalikan." labelYa="Ya, hapus" steps={["Menghapus…"]}>Hapus</TombolKonfirmasi></form>
          </article>
        ))} />
    </main>
  );
}
