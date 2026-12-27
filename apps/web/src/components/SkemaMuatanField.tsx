"use client";
import { useEffect, useState } from "react";
import { SKEMA, MUATAN, KONTAINER, type Muatan } from "@/lib/logistik";

/** Skema layanan (DTD, DTP, PTD, PTP) dan jenis muatan (LCL, FCL, LTL, FTL) di form resi. Pilihan muatan mengikuti moda; keduanya jadi dasar komponen harga di invoice. */
export default function SkemaMuatanField({ kodePt = "", berbahaya = false }: { kodePt?: string; berbahaya?: boolean } = {}) {
  const [moda, setModa] = useState("LAUT");
  const [skema, setSkema] = useState("");
  const [muatan, setMuatan] = useState<Muatan>("LCL");
  useEffect(() => {
    const el = document.getElementById("moda") as HTMLSelectElement | null;
    if (!el) return;
    const baca = () => setModa(el.value);
    baca();
    el.addEventListener("change", baca);
    return () => el.removeEventListener("change", baca);
  }, []);
  const pilihan = MUATAN.filter((m) => m.moda.includes(moda as "LAUT"));
  const aktif = pilihan.some((m) => m.v === muatan) ? muatan : (pilihan[0]?.v ?? "LCL");
  return (
    <>
      <fieldset className="kchips rbf skema4" aria-label="Skema layanan">
        <legend className="f">Skema layanan</legend>
        {SKEMA.map((s) => (
          <label key={s.v} className={`kchip ${skema === s.v ? "on" : ""}`}><input type="radio" name="skema" value={s.v} checked={skema === s.v} onChange={() => setSkema(s.v)} required /> <b>{s.v}</b></label>
        ))}
        <p className="hint" role="status" style={{ flexBasis: "100%", margin: 0 }}>{SKEMA.find((s) => s.v === skema)?.d ?? "Pilih cara barang dijemput dan diantar. Ini menentukan komponen biaya jemput dan antar di invoice."}</p>
      </fieldset>
      <div className="rbrow">
        <div className="rbf">
          <label className="f" htmlFor="muatan">Jenis muatan</label>
          <select id="muatan" name="muatan" value={aktif} onChange={(e) => setMuatan(e.target.value as Muatan)}>
            {pilihan.map((m) => <option key={m.v} value={m.v}>{m.t}</option>)}
          </select>
          <small className="hint">{pilihan.find((m) => m.v === aktif)?.d}</small>
        </div>
        {aktif === "FCL" && (
          <div className="rbf">
            <label className="f" htmlFor="kontainer">Ukuran kontainer</label>
            <select id="kontainer" name="kontainer" defaultValue="20">
              {KONTAINER.map((k) => <option key={k.v} value={k.v}>{k.t}</option>)}
            </select>
          </div>
        )}
      </div>
      <details className="rbopsi" open={!!kodePt || berbahaya}>
        <summary>Kiriman perusahaan atau barang berbahaya (boleh dilewati)</summary>
        <div className="rbf">
          <label className="f" htmlFor="kodePt">Kode atau nama PT (korporat/mitra)</label>
          <input id="kodePt" name="kodePt" defaultValue={kodePt} maxLength={40} autoComplete="off" placeholder="Contoh: CBN" />
          <small className="hint">Isi bila barang kiriman langsung perusahaan atau mitra. Cukup kodenya.</small>
        </div>
        <label className="kchip"><input type="checkbox" name="berbahaya" value="true" defaultChecked={berbahaya} /> Barang berbahaya</label>
      </details>
    </>
  );
}
