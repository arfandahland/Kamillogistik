"use client";
import { useState } from "react";

/** Pilihan marketing yang menangani pelanggan. Satu ketukan, tanpa dropdown; boleh dikosongkan (tanpa marketing). */
export default function MarketingField({ daftar }: { daftar: { id: string; nama: string }[] }) {
  const [v, setV] = useState("");
  if (!daftar.length) return null;
  return (
    <fieldset className="kchips rbf" aria-label="Marketing yang menangani">
      <legend className="f">Marketing yang menangani pelanggan</legend>
      <label className="kchip"><input type="radio" name="marketing" value="" checked={v === ""} onChange={() => setV("")} /> Tanpa marketing</label>
      {daftar.map((m) => (
        <label className="kchip" key={m.id}><input type="radio" name="marketing" value={m.id} checked={v === m.id} onChange={() => setV(m.id)} /> {m.nama}</label>
      ))}
      <p className="hint" style={{ flexBasis: "100%", margin: 0 }}>Dicatat pada resi supaya Finance dan Keuangan Cabang tahu siapa yang menangani pelanggan ini.</p>
    </fieldset>
  );
}
