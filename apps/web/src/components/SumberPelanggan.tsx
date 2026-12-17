"use client";
import { useEffect, useState } from "react";
import MarketingField from "./MarketingField";

/** Sumber pelanggan wajib dipilih Kasir: dari Owner, lewat Marketing (pilih nama), atau datang langsung. Penjualan Owner tampil di dashboard Pemilik. */
export default function SumberPelanggan({ daftar }: { daftar: { id: string; nama: string }[] }) {
  const [v, setV] = useState("");
  const [awal, setAwal] = useState("");
  // Pelanggan tetap membawa marketing-nya (dikirim PengirimLangganan): pilih otomatis.
  useEffect(() => {
    const f = (e: Event) => { const id = String((e as CustomEvent).detail ?? ""); if (daftar.some((m) => m.id === id)) { setAwal(id); setV("MARKETING"); } };
    window.addEventListener("kamil:marketing", f); return () => window.removeEventListener("kamil:marketing", f);
  }, [daftar]);
  const opsi = [
    { k: "OWNER", t: "Dari Owner" },
    { k: "MARKETING", t: "Marketing", mati: daftar.length === 0 },
    { k: "LANGSUNG", t: "Datang langsung" },
  ];
  return (
    <fieldset className="kchips rbf" aria-label="Sumber pelanggan">
      <legend className="f">Pelanggan ini dari mana?</legend>
      {opsi.map((o) => (
        <label key={o.k} className="kchip" style={o.mati ? { opacity: 0.5 } : undefined}>
          <input type="radio" name="sumber" value={o.k} checked={v === o.k} disabled={o.mati} onChange={() => setV(o.k)} required /> {o.t}
        </label>
      ))}
      {v === "MARKETING" && <div style={{ flexBasis: "100%" }}><MarketingField key={awal} daftar={daftar} wajib awal={awal} /></div>}
      <p className="hint" style={{ flexBasis: "100%", margin: 0 }}>
        {v === "OWNER" ? "Penjualan ini masuk ke kartu Penjualan dari Owner di dashboard Pemilik, tanpa komisi marketing." : "Dicatat pada resi untuk laporan Pemilik dan Finance."}
      </p>
    </fieldset>
  );
}
