import type { Metadata } from "next";
import TandaTangan from "@/components/TandaTangan";
import FotoDokumen from "@/components/FotoDokumen";
import BackLink from "@/components/BackLink";
import TombolKonfirmasi from "@/components/ui/Konfirmasi";
import Icon from "@/components/Icon";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { tanggalWaktu } from "@/lib/brand";
import { catatDariDriver } from "./actions";

export const metadata: Metadata = { title: "Catat ke Kasir" };
type Item = { id: string; code: string; pengirim: string; status: string; createdAt: string; resiNo: string | null };

/** Form ultra-sederhana untuk Driver saat jemput: hanya data pengirim dan foto barang. Berat, ukuran, tarif, dan resi diisi Kasir. */
export default async function Catat({ searchParams }: { searchParams: Promise<{ e?: string; ok?: string }> }) {
  await requireRole(["DRIVER"]); const sp = await searchParams;
  const q = await staffRpc<{ items: Item[] }>("driver_intake_list");
  const items = (q.data?.items ?? []).slice(0, 10);
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <h1>Catat ke Kasir</h1>
      <p className="muted" style={{ marginTop: -6 }}>Isi data pengirim, data penerima, foto barang, dan minta pengirim tanda tangan. Kasir yang melengkapi berat, ukuran, tarif, dan mencetak resi.</p>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}{(sp.e || q.error) && <div className="err" role="alert">{sp.e ?? q.error}</div>}
      <form action={catatDariDriver} className="card stack">
        <div className="rbf"><label className="f" htmlFor="c-nama">Nama pengirim</label><input id="c-nama" name="pengirim" required minLength={2} maxLength={120} autoComplete="off" /></div>
        <div className="rbf"><label className="f" htmlFor="c-hp">WhatsApp pengirim</label><input id="c-hp" name="hp" type="tel" inputMode="tel" maxLength={30} autoComplete="off" /></div>
        <div className="rbf"><label className="f" htmlFor="c-alamat">Alamat jemput (opsional)</label><input id="c-alamat" name="alamat" maxLength={300} autoComplete="off" /></div>
        <h2 style={{ margin: "4px 0 0", fontSize: 16 }}>Penerima</h2>
        <div className="rbf"><label className="f" htmlFor="c-pnm">Nama penerima</label><input id="c-pnm" name="penerima" maxLength={120} autoComplete="off" /></div>
        <div className="rbf"><label className="f" htmlFor="c-php">No HP penerima</label><input id="c-php" name="hp_penerima" type="tel" inputMode="tel" maxLength={30} autoComplete="off" /></div>
        <div className="rbf"><label className="f" htmlFor="c-pal">Alamat penerima</label><input id="c-pal" name="alamat_penerima" maxLength={300} autoComplete="off" /></div>
        <FotoDokumen wajib label="Foto barang" />
        <TandaTangan name="ttd" label="Tanda tangan pengirim (bukti serah barang saat dijemput)" />
        <div className="rbf"><label className="f" htmlFor="c-cat">Catatan (opsional)</label><input id="c-cat" name="catatan" maxLength={300} autoComplete="off" /></div>
        <TombolKonfirmasi className="btn green block" judul="Kirim catatan ke Kasir?" pesan="Kasir akan membuat resi dari catatan ini. Pastikan nama pengirim dan foto barang sudah benar." labelYa="Ya, kirim" steps={["Memeriksa data…", "Mengirim ke Kasir…"]}>Kirim ke Kasir</TombolKonfirmasi>
      </form>
      <h2 style={{ margin: "8px 0 0" }}>Terkirim terakhir</h2>
      {items.length === 0 ? <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="box" size={28} /></span><b>Belum ada catatan</b></div> : (
        <div className="stack">{items.map((c) => (
          <div key={c.id} className="card" style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
            <span><b>{c.pengirim}</b><br /><small className="muted">{c.code} · {tanggalWaktu(c.createdAt)}</small></span>
            <span className={`pill ${c.status === "DIPROSES" ? "done" : "wait"}`}>{c.status === "DIPROSES" ? `Resi ${c.resiNo ?? ""}` : c.status === "BATAL" ? "Dibatalkan" : "Menunggu Kasir"}</span>
          </div>))}</div>)}
    </main>
  );
}
