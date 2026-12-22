"use client";
import { useEffect, useMemo, useState } from "react";
import { DASAR_LABEL, TIPE_LABEL, hitungTagihan } from "@/lib/tagihan";

const rp = (n: number) => "Rp" + Math.round(n).toLocaleString("id-ID");
const angka = (s: string) => Number(s.replace(",", ".")) || 0;

/** Tagihan perkiraan di resi: tipe pelanggan, dasar hitung (terbesar, aktual, volume, kubikasi P×L×T/1.000.000), tarif. Tercetak di resi pelanggan. */
export default function TagihanResiField() {
  const [tipe, setTipe] = useState("");
  const [dasar, setDasar] = useState("TERBESAR");
  const [berat, setBerat] = useState(""); const [p, setP] = useState(""); const [l, setL] = useState(""); const [t, setT] = useState(""); const [tarif, setTarif] = useState("");
  const [m3t, setM3t] = useState(""); const [moda, setModa] = useState("LAUT"); const [koli, setKoli] = useState(1);
  useEffect(() => {
    const m = document.getElementById("moda") as HTMLSelectElement | null;
    const j = document.querySelector<HTMLInputElement>("input[name=jumlah]");
    const baca = () => { if (m) setModa(m.value); if (j) setKoli(Math.max(1, Number(j.value) || 1)); };
    baca();
    m?.addEventListener("change", baca); j?.addEventListener("input", baca);
    return () => { m?.removeEventListener("change", baca); j?.removeEventListener("input", baca); };
  }, []);
  const h = useMemo(() => hitungTagihan({ dasar, moda, beratKg: angka(berat), p: angka(p), l: angka(l), t: angka(t), m3Total: angka(m3t), koli, tarif: Number(tarif) || 0 }), [dasar, moda, berat, p, l, t, m3t, koli, tarif]);
  const perluUkuran = dasar !== "AKTUAL";
  const dariPic = Number(m3t) > 0;
  return (
    <fieldset className="rbf tagihanresi" aria-label="Tagihan perkiraan">
      <legend className="f">Tagihan untuk pelanggan (tercetak di resi)</legend>
      <p className="hint" style={{ margin: 0 }}>Pilih jenis pelanggan: Retail (pelanggan biasa), Korporat, atau Mitra. Wajib diisi.</p>
      <div className="kchips" role="radiogroup" aria-label="Tipe pelanggan">
        {Object.entries(TIPE_LABEL).map(([k, v]) => <label key={k} className={`kchip ${tipe === k ? "on" : ""}`}><input type="radio" name="tipePelanggan" required value={k} checked={tipe === k} onChange={() => setTipe(k)} /> {v}</label>)}
      </div>
      <div className="kchips" role="radiogroup" aria-label="Dasar hitung">
        {Object.entries(DASAR_LABEL).map(([k, v]) => <label key={k} className={`kchip ${dasar === k ? "on" : ""}`}><input type="radio" name="tgDasar" value={k} checked={dasar === k} onChange={() => setDasar(k)} /> {v}</label>)}
      </div>
      <div className="rbrow">
        {dasar !== "KUBIKASI" && dasar !== "VOLUME" && <div className="rbf"><label className="f" htmlFor="tg-berat">Berat aktual total (kg)</label><input id="tg-berat" name="tgBerat" inputMode="decimal" value={berat} onChange={(e) => setBerat(e.target.value)} autoComplete="off" /></div>}
        <div className="rbf"><label className="f" htmlFor="tg-tarif">Tarif per {dasar === "KUBIKASI" ? "m³" : "kg"} (Rp)</label><input id="tg-tarif" name="tgTarif" inputMode="numeric" value={tarif} onChange={(e) => setTarif(e.target.value.replace(/\D/g, ""))} autoComplete="off" /></div>
      </div>
      {perluUkuran && (
        <div className="rbf"><label className="f" htmlFor="tg-m3">Total m³ dari PIC Kontainer (bila ada, menggantikan P × L × T)</label><input id="tg-m3" name="tgM3" inputMode="decimal" value={m3t} onChange={(e) => setM3t(e.target.value)} autoComplete="off" placeholder="Contoh: 88,8" /></div>
      )}
      {perluUkuran && !dariPic && (
        <div className="rbrow">
          <div className="rbf"><label className="f" htmlFor="tg-p">Panjang (cm)</label><input id="tg-p" name="tgP" inputMode="decimal" value={p} onChange={(e) => setP(e.target.value)} autoComplete="off" /></div>
          <div className="rbf"><label className="f" htmlFor="tg-l">Lebar (cm)</label><input id="tg-l" name="tgL" inputMode="decimal" value={l} onChange={(e) => setL(e.target.value)} autoComplete="off" /></div>
          <div className="rbf"><label className="f" htmlFor="tg-t">Tinggi (cm)</label><input id="tg-t" name="tgT" inputMode="decimal" value={t} onChange={(e) => setT(e.target.value)} autoComplete="off" /></div>
        </div>
      )}
      <p className="hint" role="status" style={{ margin: 0 }}>
        {h ? <>Kubikasi = P × L × T ÷ 1.000.000 per koli. {h.m3 != null ? `${h.m3} m³ untuk ${koli} koli` : ""}{h.volumeKg != null ? ` · berat volume ${h.volumeKg} kg` : ""}. <b>Estimasi tagihan {rp(h.ongkos)}</b> ({h.qty.toLocaleString("id-ID")} {h.satuan === "M3" ? "m³" : "kg"} × {rp(h.tarif)}), belum termasuk biaya lain. Yang dikenakan selalu yang terbesar; final mengikuti timbang gudang tujuan.</> : "Isi tarif dan berat atau ukuran. Kosongkan bila harga belum ditentukan; resi tetap bisa dibuat."}
      </p>
    </fieldset>
  );
}
