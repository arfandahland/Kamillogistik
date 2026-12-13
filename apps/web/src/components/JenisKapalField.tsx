"use client";
import { useEffect, useState } from "react";

/** Jenis kapal untuk kiriman laut: kontainer atau curah. Dipilih sekali saat resi dibuat; sesudah itu manifest dan PIC (kontainer/curah) ditentukan otomatis. Tampil hanya bila moda Laut. */
export default function JenisKapalField() {
  const [moda, setModa] = useState("LAUT");
  const [nilai, setNilai] = useState("KONTAINER");
  useEffect(() => {
    const el = document.getElementById("moda") as HTMLSelectElement | null;
    if (!el) return;
    const baca = () => setModa(el.value);
    baca();
    el.addEventListener("change", baca);
    return () => el.removeEventListener("change", baca);
  }, []);
  if (moda !== "LAUT") return null;
  return (
    <div className="rbf">
      <label className="f" htmlFor="jenis-kapal">Jenis kapal</label>
      <select id="jenis-kapal" name="jenis_kapal" value={nilai} onChange={(e) => setNilai(e.target.value)} aria-describedby="jenis-kapal-info">
        <option value="KONTAINER">Kapal kontainer</option>
        <option value="CURAH">Kapal curah</option>
      </select>
      <small id="jenis-kapal-info" className="hint">Sekali dipilih di sini, manifest dan PIC ({nilai === "CURAH" ? "PIC Curah" : "PIC Kontainer"}) terisi otomatis sampai tiba. Kendaraan dan alat berat biasanya kapal curah.</small>
    </div>
  );
}
