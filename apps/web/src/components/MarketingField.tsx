"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";

/** Pilihan marketing yang menangani pelanggan: tombol satu baris yang membuka daftar dengan kolom cari (sales bisa sangat banyak). Boleh dikosongkan. */
export default function MarketingField({ daftar, wajib = false, awal = "" }: { daftar: { id: string; nama: string }[]; wajib?: boolean; awal?: string }) {
  const [v, setV] = useState(awal);
  const [buka, setBuka] = useState(false);
  const [q, setQ] = useState("");
  const kotak = useRef<HTMLDivElement>(null);
  const cari = useRef<HTMLInputElement>(null);
  const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const hasil = useMemo(() => { const k = norm(q).split(" ").filter(Boolean); return daftar.filter((m) => k.every((w) => norm(m.nama).includes(w))); }, [daftar, q]);
  const dipilih = daftar.find((m) => m.id === v);
  useEffect(() => {
    if (!buka) return;
    cari.current?.focus();
    const tutup = (e: MouseEvent) => { if (kotak.current && !kotak.current.contains(e.target as Node)) setBuka(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setBuka(false); };
    document.addEventListener("mousedown", tutup); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", tutup); document.removeEventListener("keydown", esc); };
  }, [buka]);
  if (!daftar.length) return null;
  const pilih = (id: string) => { setV(id); setBuka(false); setQ(""); };
  return (
    <div className="rbf mktfield" ref={kotak}>
      <span className="f" id="mkt-label">Marketing yang menangani pelanggan</span>
      <input type="hidden" name="marketing" value={v} />
      {wajib && <input tabIndex={-1} aria-hidden="true" required value={v} onChange={() => {}} style={{ position: "absolute", opacity: 0, height: 1, width: 1, pointerEvents: "none" }} />}
      <button type="button" className="mktbtn" aria-haspopup="listbox" aria-expanded={buka} aria-labelledby="mkt-label" onClick={() => setBuka(!buka)}>
        <span className={dipilih ? "" : "muted"}>{dipilih ? dipilih.nama : wajib ? "Pilih nama marketing" : "Tanpa marketing"}</span>
        <Icon name="search" size={18} />
      </button>
      {buka && (
        <div className="mktpop" role="dialog" aria-label="Pilih marketing">
          <div className="mktcari"><Icon name="search" size={18} /><input ref={cari} value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Cari nama sales (${daftar.length})`} aria-label="Cari nama sales" autoComplete="off" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (hasil[0]) pilih(hasil[0].id); } }} /></div>
          <ul role="listbox" className="mktlist">
            {!wajib && <li><button type="button" role="option" aria-selected={v === ""} className={v === "" ? "on" : ""} onClick={() => pilih("")}>Tanpa marketing</button></li>}
            {hasil.map((m) => <li key={m.id}><button type="button" role="option" aria-selected={v === m.id} className={v === m.id ? "on" : ""} onClick={() => pilih(m.id)}>{m.nama}</button></li>)}
            {hasil.length === 0 && <li className="muted mktkosong">Tidak ada sales dengan nama itu.</li>}
          </ul>
        </div>
      )}
      <p className="hint">Dicatat pada resi supaya Finance dan Keuangan Cabang tahu siapa yang menangani pelanggan ini.</p>
    </div>
  );
}
