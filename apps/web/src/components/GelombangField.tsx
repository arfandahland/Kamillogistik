"use client";
import { useState } from "react";

type Baris = { nama: string; qty: string; p: string; l: string; t: string };
const kosong = (): Baris => ({ nama: "", qty: "", p: "", l: "", t: "" });
const n = (s: string) => { const v = Number(String(s).replace(",", ".")); return Number.isFinite(v) ? v : 0; };
const m3 = (b: Baris) => (n(b.qty) * n(b.p) * n(b.l) * n(b.t)) / 1_000_000;

/** Catatan barang per gelombang: tiap baris = satu kelompok koli berukuran sama. Total koli dan m3 dihitung otomatis (server menghitung ulang). */
export default function GelombangField({ name = "gelombang" }: { name?: string }) {
  const [rows, setRows] = useState<Baris[]>([]);
  const set = (i: number, k: keyof Baris, v: string) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const sah = rows.filter((b) => n(b.qty) > 0 && n(b.p) > 0 && n(b.l) > 0 && n(b.t) > 0);
  const totQty = sah.reduce((a, b) => a + n(b.qty), 0);
  const totM3 = sah.reduce((a, b) => a + m3(b), 0);
  const json = JSON.stringify(sah.map((b) => ({ nama: b.nama.trim(), qty: n(b.qty), p: n(b.p), l: n(b.l), t: n(b.t) })));
  return (
    <div className="gelombang" data-noresp>
      <input type="hidden" name={name} value={sah.length ? json : ""} />
      <div className="muted" style={{ marginBottom: 6 }}>Barang banyak dengan ukuran berbeda? Catat per gelombang: satu baris untuk tiap kelompok koli berukuran sama. Jumlah koli dan volume diisi otomatis.</div>
      {rows.map((b, i) => (
        <div key={i} className="rbrow" style={{ alignItems: "end", flexWrap: "wrap" }}>
          <div className="rbf"><label className="f" htmlFor={`g-n${i}`}>Gelombang {i + 1}</label><input id={`g-n${i}`} value={b.nama} onChange={(e) => set(i, "nama", e.target.value)} maxLength={60} placeholder="Nama barang" /></div>
          <div className="rbf"><label className="f" htmlFor={`g-q${i}`}>Koli</label><input id={`g-q${i}`} inputMode="numeric" value={b.qty} onChange={(e) => set(i, "qty", e.target.value)} /></div>
          <div className="rbf"><label className="f" htmlFor={`g-p${i}`}>P cm</label><input id={`g-p${i}`} inputMode="decimal" value={b.p} onChange={(e) => set(i, "p", e.target.value)} /></div>
          <div className="rbf"><label className="f" htmlFor={`g-l${i}`}>L cm</label><input id={`g-l${i}`} inputMode="decimal" value={b.l} onChange={(e) => set(i, "l", e.target.value)} /></div>
          <div className="rbf"><label className="f" htmlFor={`g-t${i}`}>T cm</label><input id={`g-t${i}`} inputMode="decimal" value={b.t} onChange={(e) => set(i, "t", e.target.value)} /></div>
          <div className="rbf"><span className="mono">{m3(b).toFixed(3)} m³</span> <button type="button" className="btn" onClick={() => setRows((r) => r.filter((_, j) => j !== i))} aria-label={`Hapus gelombang ${i + 1}`}>Hapus</button></div>
        </div>
      ))}
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginTop: 6 }}>
        <button type="button" className="btn" onClick={() => setRows((r) => (r.length < 50 ? [...r, kosong()] : r))}>+ Tambah gelombang</button>
        {sah.length > 0 && <span className="mono">Total {totQty} koli · {totM3.toFixed(3)} m³ · berat volume {(totM3 * 250).toFixed(0)} kg</span>}
      </div>
    </div>
  );
}
