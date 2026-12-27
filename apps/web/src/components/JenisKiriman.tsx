"use client";
import { useEffect, useState, type ReactNode } from "react";
import DataKendaraan from "./DataKendaraan";

type Kat = "UMUM" | "KENDARAAN" | "ALAT_BERAT";
type Tarif = { kategori: Kat; tipe: string; tujuanId: string; harga: number };
const PILIHAN: { v: Kat; t: string; d: string }[] = [
  { v: "UMUM", t: "Barang umum", d: "Dus, karung, peti, palet. Gudang menimbang dan mengukur tiap koli." },
  { v: "KENDARAAN", t: "Kendaraan", d: "Motor, mobil, pikap. Dicatat per unit, tanpa hitung volume." },
  { v: "ALAT_BERAT", t: "Alat berat", d: "Excavator, crane, grader. Dicatat per unit, tanpa hitung volume." },
];

/** Pilihan jenis kiriman di langkah Barang: barang umum (koli, berat, volume) dipisah dari kendaraan dan alat berat (per unit). */
export default function JenisKiriman({ umum, tarif = [] }: { umum: ReactNode; tarif?: Tarif[] }) {
  const [kat, setKat] = useState<Kat>("UMUM");
  const [tujuan, setTujuan] = useState("");
  const [harga, setHarga] = useState("");
  const [tipe, setTipe] = useState("");
  // Tujuan dipilih di bagian Rute pada form yang sama.
  useEffect(() => {
    const el = document.getElementById("tujuan") as HTMLSelectElement | null;
    if (!el) return;
    const baca = () => { setTujuan(el.value); setTipe(""); setHarga(""); };
    baca(); el.addEventListener("change", baca);
    return () => el.removeEventListener("change", baca);
  }, []);
  const cocok = tarif.filter((t) => t.kategori === kat && t.tujuanId === tujuan);
  const pilihTipe = (v: string) => {
    setTipe(v);
    const t = cocok.find((x) => x.tipe === v);
    setHarga(t ? String(t.harga) : "");
    const jenis = document.getElementById("kd-jenis") as HTMLInputElement | null;
    if (t && jenis) jenis.value = t.tipe;
  };
  return (
    <>
      <fieldset className="kchips rbf jk" aria-label="Jenis kiriman">
        <legend className="f">Apa yang dikirim?</legend>
        {PILIHAN.map((p) => (
          <label key={p.v} className={`kchip jk-opsi ${kat === p.v ? "on" : ""}`}>
            <input type="radio" name="kategori" value={p.v} checked={kat === p.v} onChange={() => { setKat(p.v); setTipe(""); setHarga(""); }} />
            <span><b>{p.t}</b></span>
          </label>
        ))}
      </fieldset>
      <p className="hint" role="status">{PILIHAN.find((p) => p.v === kat)?.d}</p>
      {kat === "UMUM" ? umum : (
        <>
          {cocok.length > 0 ? (
            <div className="rbf">
              <label className="f" htmlFor="tarif_tipe">Tipe dari daftar tarif</label>
              <select id="tarif_tipe" value={tipe} onChange={(e) => pilihTipe(e.target.value)}>
                <option value="">Tidak ada di daftar (isi sendiri)</option>
                {cocok.map((t) => <option key={t.tipe} value={t.tipe}>{t.tipe} · Rp{t.harga.toLocaleString("id-ID")}</option>)}
              </select>
            </div>
          ) : <p className="hint">{tujuan ? "Belum ada tarif untuk tujuan ini. Isi harganya sendiri." : "Pilih gudang tujuan untuk melihat daftar tarif."}</p>}
          <DataKendaraan polos kategori={kat} key={kat} />
          <div className="rbf">
            <label className="f" htmlFor="jumlah">Jumlah unit</label>
            <input id="jumlah" name="jumlah" type="number" inputMode="numeric" min={1} max={100} defaultValue={1} required />
          </div>
          <div className="rbf">
            <label className="f" htmlFor="harga_unit">Harga per unit, Rp</label>
            <input id="harga_unit" name="harga_unit" inputMode="numeric" required placeholder="Contoh: 5000000" autoComplete="off" value={harga} onChange={(e) => setHarga(e.target.value)} />
            {tipe && <p className="hint">Harga dari daftar tarif. Boleh diubah.</p>}
            <p className="hint">Tagihan = jumlah unit × harga ini. Tanpa timbang dan tanpa ukuran. Biaya lain (muat, packing) diisi di bagian Biaya lain-lain.</p>
          </div>
          <label className="rbcek"><input type="checkbox" name="ppn_unit" value="1" /> Tambah PPN 1,1%</label>
        </>
      )}
    </>
  );
}
