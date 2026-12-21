"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { laporTugasJemput } from "@/app/app/jemput/actions";
import { waNumber } from "@/lib/publicRpc";
import { hpTampil } from "@/lib/brand";

export type Tugas = { id: string; code: string; name: string; phone: string; city: string; address: string; destination: string; service: string; barang: string; beratKg: number | null; tanggal: string | null; note: string | null; catatan: string | null; zone: string | null };
const peta = (alamat: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(alamat)}`;

/** Kartu satu tugas jemput untuk Driver: peta, WhatsApp, lalu lapor Sudah dijemput atau Gagal (alasan wajib). */
export default function TugasKartu({ t }: { t: Tugas }) {
  const [gagal, setGagal] = useState(false); const [alasan, setAlasan] = useState(""); const [err, setErr] = useState(""); const [pending, start] = useTransition(); const router = useRouter();
  const wa = waNumber(t.phone);
  const lapor = (aksi: "DIJEMPUT" | "GAGAL") => { setErr(""); start(async () => { const r = await laporTugasJemput(t.id, aksi, aksi === "GAGAL" ? alasan : ""); if (r.ok) router.refresh(); else setErr(r.error ?? "Gagal."); }); };
  return (
    <article className="card stack" style={{ gap: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{t.name}</b><span className="muted">{t.tanggal ? new Date(t.tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "long" }) : "Tanpa tanggal"}</span></div>
      <div><b>Barang:</b> {t.barang}{t.beratKg ? ` (± ${t.beratKg} kg)` : ""} · <span className="muted">{t.code}</span></div>
      <div>{t.address} <span className="muted">· {t.city} → {t.destination}</span></div>
      {t.zone && <div className="muted">Zona: {t.zone}</div>}
      {(t.catatan || t.note) && <div className="muted">{t.catatan ?? t.note}</div>}
      <div className="muted">{hpTampil(t.phone)}</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <a className="btn ghost" href={peta(`${t.address}, ${t.city}`)} target="_blank" rel="noopener noreferrer">Buka peta</a>
        {wa && <a className="btn ghost" href={`https://wa.me/${wa}?text=${encodeURIComponent(`Halo ${t.name.split(" ")[0]}, saya driver Kamil Logistik untuk jemputan ${t.code}. Boleh dipastikan Anda ada di lokasi?`)}`} target="_blank" rel="noopener noreferrer">Chat pelanggan</a>}
      </div>
      {!gagal ? (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="btn green" disabled={pending} onClick={() => lapor("DIJEMPUT")}>Sudah dijemput</button>
          <button className="btn ghost" disabled={pending} onClick={() => setGagal(true)}>Gagal jemput</button>
        </div>
      ) : (
        <div className="stack" style={{ gap: 6 }}>
          <label className="f" htmlFor={`al-${t.id}`}>Alasan gagal jemput</label>
          <textarea id={`al-${t.id}`} rows={2} maxLength={300} value={alasan} onChange={(e) => setAlasan(e.target.value)} placeholder="Contoh: pelanggan tidak di tempat, alamat tidak ditemukan" />
          <div style={{ display: "flex", gap: 8 }}><button className="btn" disabled={pending || alasan.trim().length < 3} onClick={() => lapor("GAGAL")}>Kirim laporan</button><button className="btn ghost" onClick={() => setGagal(false)}>Batal</button></div>
        </div>)}
      {err && <div className="err" role="alert">{err}</div>}
    </article>
  );
}
