import Daftar from "@/components/Daftar";
import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import BackLink from "@/components/BackLink";
import Icon from "@/components/Icon";
import { siapkanWa, tandaiWa } from "./actions";

export const metadata: Metadata = { title: "Pesan WhatsApp pelanggan" };
type W = { id: string; jenis: "STATUS" | "TAGIH"; nama: string | null; phone: string; pesan: string; status: string; at: string };

/** Antrean pesan WhatsApp: sistem menyiapkan kalimatnya, petugas menekan Kirim (membuka WhatsApp dengan pesan terisi), lalu menandai terkirim. */
export default async function Wa({ searchParams }: { searchParams: Promise<{ ok?: string; e?: string; s?: string; hal?: string }> }) {
  await requireRole(["SUPER_ADMIN", "OWNER", "FINANCE", "CS_SALES", "MITRA_POS"]);
  const sp = await searchParams;
  const tab = sp.s === "TERKIRIM" ? "TERKIRIM" : "ANTRE";
  const r = await staffRpc<W[]>("wa_antrean_list", { p_status: tab });
  const list = r.data ?? [];
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Pesan WhatsApp pelanggan</h1>
        <p className="muted">Kabar status resi (diterima, berangkat, tiba, diantar, selesai) dan pengingat bayar. Tekan Siapkan pesan, kirim satu per satu lewat WhatsApp, lalu tandai terkirim.</p></div></div>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {(sp.e || r.error) && <div className="err" role="alert">{sp.e ?? r.error}</div>}
      <form action={siapkanWa}><button className="btn"><Icon name="send" size={18} /> Siapkan pesan baru</button></form>
      <nav className="seg dua" aria-label="Status pesan">
        <a className={tab === "ANTRE" ? "on" : ""} href="/app/wa">Menunggu dikirim</a>
        <a className={tab === "TERKIRIM" ? "on" : ""} href="/app/wa?s=TERKIRIM">Sudah terkirim</a>
      </nav>
      <Daftar p={sp.hal} path="/app/wa" params={{ s: sp.s }} kelas="stack" satuan="pesan" items={list.map((w) => (
          <div key={w.id} className="card stack">
            <div><span className={`pill ${w.jenis === "TAGIH" ? "new" : ""}`}>{w.jenis === "TAGIH" ? "Pengingat bayar" : "Kabar status"}</span> <b>{w.nama ?? "Pelanggan"}</b> <small className="muted">+{w.phone}</small></div>
            <p style={{ margin: 0 }}>{w.pesan}</p>
            {tab === "ANTRE" && (
              <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
                <a className="btn" href={`https://wa.me/${w.phone}?text=${encodeURIComponent(w.pesan)}`} target="_blank" rel="noopener noreferrer"><Icon name="send" size={18} /> Kirim lewat WhatsApp</a>
                <form action={tandaiWa}><input type="hidden" name="id" value={w.id} /><input type="hidden" name="status" value="TERKIRIM" /><button className="btn ghost">Tandai terkirim</button></form>
                <form action={tandaiWa}><input type="hidden" name="id" value={w.id} /><input type="hidden" name="status" value="LEWAT" /><button className="btn ghost">Lewati</button></form>
              </div>
            )}
          </div>
        ))} />
        {list.length === 0 && <div className="card"><p className="muted" style={{ margin: 0 }}>{tab === "ANTRE" ? "Tidak ada pesan menunggu. Tekan Siapkan pesan baru untuk memeriksa resi dan tagihan terbaru." : "Belum ada pesan yang ditandai terkirim."}</p></div>}
    </main>
  );
}
