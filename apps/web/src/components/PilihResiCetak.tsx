"use client";
import { useMemo, useState } from "react";

type R = { id: string; resiNo: string; senderName: string; receiverName: string; dest: string };
const MAKS = 30;

/** Pilih beberapa resi untuk dicetak labelnya sekaligus. Cari, centang, lalu lanjut ke halaman cetak gabungan. */
export default function PilihResiCetak({ resi }: { resi: R[] }) {
  const [q, setQ] = useState("");
  const [pilih, setPilih] = useState<string[]>([]);
  const tampil = useMemo(() => { const k = q.trim().toLowerCase(); return k ? resi.filter((r) => `${r.resiNo} ${r.senderName} ${r.receiverName} ${r.dest}`.toLowerCase().includes(k)) : resi; }, [q, resi]);
  const toggle = (id: string) => setPilih((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= MAKS ? p : [...p, id]));
  const semua = () => setPilih((p) => Array.from(new Set([...p, ...tampil.map((r) => r.id)])).slice(0, MAKS));
  return (
    <form action="/app/cetak-gabungan" className="stack">
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nomor resi, pengirim, penerima, atau kota" aria-label="Cari resi" />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <button type="button" className="btn ghost sm" onClick={semua}>Pilih yang tampil</button>
        <button type="button" className="btn ghost sm" onClick={() => setPilih([])} disabled={pilih.length === 0}>Kosongkan</button>
        <span className="muted" role="status">{pilih.length} dari maksimal {MAKS} resi dipilih</span>
      </div>
      <div className="stack">
        {tampil.map((r) => (
          <label key={r.id} className="card" style={{ display: "flex", gap: 10, alignItems: "center", cursor: "pointer" }}>
            <input type="checkbox" checked={pilih.includes(r.id)} onChange={() => toggle(r.id)} aria-label={`Pilih ${r.resiNo}`} />
            <span style={{ minWidth: 0 }}><b className="mono">{r.resiNo}</b><br /><small className="muted">{r.senderName} → {r.receiverName} · {r.dest}</small></span>
          </label>
        ))}
        {tampil.length === 0 && <p className="muted">Tidak ada resi yang cocok.</p>}
      </div>
      {pilih.map((id) => <input key={id} type="hidden" name="ids" value={id} />)}
      <button className="btn green block" disabled={pilih.length === 0}>Lanjut cetak {pilih.length > 0 ? `${pilih.length} resi` : ""}</button>
    </form>
  );
}
