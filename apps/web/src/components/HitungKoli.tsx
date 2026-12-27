"use client";
import { useState } from "react";

/**
 * Menghitung koli satu resi per tumpukan: ketik isi satu tumpukan, tekan Tambah, ulangi sampai lengkap.
 * Kolom tidak terisi otomatis dengan jumlah resi, supaya angka berasal dari hitungan fisik.
 */
export default function HitungKoli({ koli, jumlah, onUbah }: { koli: number; jumlah: number; onUbah: (n: number) => void }) {
  const [tumpuk, setTumpuk] = useState("");
  const batas = (n: number) => Math.min(koli, Math.max(0, n));
  const tambah = () => { const n = Number(tumpuk) || 0; if (n > 0) { onUbah(batas(jumlah + n)); setTumpuk(""); } };
  const sisa = koli - jumlah;
  return (
    <div className="stack" style={{ gap: 8 }}>
      <p style={{ margin: 0, fontSize: "1.4rem" }} role="status"><b className="mono">{jumlah}</b> dari <b className="mono">{koli}</b> koli{sisa > 0 ? <span className="muted"> · kurang {sisa}</span> : <span className="muted"> · lengkap</span>}</p>
      <label className="f" htmlFor="hk-tumpuk">Tambah satu tumpukan atau palet</label>
      <div className="row" style={{ gap: 8 }}>
        <input id="hk-tumpuk" inputMode="numeric" autoComplete="off" placeholder="Contoh: 50" value={tumpuk} onChange={(e) => setTumpuk(e.target.value.replace(/\D/g, ""))}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); tambah(); } }} style={{ flex: 1, minWidth: 0 }} />
        <button type="button" className="btn ghost" onClick={tambah} disabled={!tumpuk}>Tambah</button>
      </div>
      <label className="kchip tbsama"><input type="checkbox" checked={jumlah === koli} onChange={(e) => onUbah(e.target.checked ? koli : 0)} /> Sudah saya hitung, {koli} koli lengkap</label>
      {jumlah > 0 && <button type="button" className="btn ghost sm" onClick={() => onUbah(0)}>Hitung ulang</button>}
    </div>
  );
}
