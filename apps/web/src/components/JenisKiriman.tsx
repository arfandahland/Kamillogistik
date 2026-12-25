"use client";
import { useState, type ReactNode } from "react";
import DataKendaraan from "./DataKendaraan";

type Kat = "UMUM" | "KENDARAAN" | "ALAT_BERAT";
const PILIHAN: { v: Kat; t: string; d: string }[] = [
  { v: "UMUM", t: "Barang umum", d: "Dus, karung, peti, palet. Gudang menimbang dan mengukur tiap koli." },
  { v: "KENDARAAN", t: "Kendaraan", d: "Motor, mobil, pikap. Dicatat per unit, tanpa hitung volume." },
  { v: "ALAT_BERAT", t: "Alat berat", d: "Excavator, crane, grader. Dicatat per unit, tanpa hitung volume." },
];

/** Pilihan jenis kiriman di langkah Barang: barang umum (koli, berat, volume) dipisah dari kendaraan dan alat berat (per unit). */
export default function JenisKiriman({ umum }: { umum: ReactNode }) {
  const [kat, setKat] = useState<Kat>("UMUM");
  return (
    <>
      <fieldset className="kchips rbf jk" aria-label="Jenis kiriman">
        <legend className="f">Apa yang dikirim?</legend>
        {PILIHAN.map((p) => (
          <label key={p.v} className={`kchip jk-opsi ${kat === p.v ? "on" : ""}`}>
            <input type="radio" name="kategori" value={p.v} checked={kat === p.v} onChange={() => setKat(p.v)} />
            <span><b>{p.t}</b></span>
          </label>
        ))}
      </fieldset>
      <p className="hint" role="status">{PILIHAN.find((p) => p.v === kat)?.d}</p>
      {kat === "UMUM" ? umum : (
        <>
          <DataKendaraan polos kategori={kat} key={kat} />
          <div className="rbf">
            <label className="f" htmlFor="jumlah">Jumlah unit</label>
            <input id="jumlah" name="jumlah" type="number" inputMode="numeric" min={1} max={100} defaultValue={1} required />
          </div>
          <div className="rbf">
            <label className="f" htmlFor="harga_unit">Harga per unit, Rp</label>
            <input id="harga_unit" name="harga_unit" inputMode="numeric" required placeholder="Contoh: 5000000" autoComplete="off" />
            <p className="hint">Tagihan = jumlah unit × harga ini. Tanpa timbang dan tanpa ukuran. Biaya lain (muat, packing) diisi di bagian Biaya lain-lain.</p>
          </div>
          <label className="rbcek"><input type="checkbox" name="ppn_unit" value="1" /> Tambah PPN 1,1%</label>
        </>
      )}
    </>
  );
}
