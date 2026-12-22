"use client";
import { useState } from "react";

/** Metode pembayaran: Transfer, COD, atau Tunai (cash). COD bisa dipilih untuk tujuan mana pun; database menolak bila tujuan diantar vendor (bukan armada Kamil). */
export default function MetodeBayar() {
  const sulsel = true;
  const [pilih, setPilih] = useState("TRANSFER");
  return (
    <fieldset className="kchips rbf" aria-label="Metode pembayaran">
      <legend className="f">Metode pembayaran</legend>
      <label className="kchip"><input type="radio" name="bayar" value="TRANSFER" checked={pilih === "TRANSFER"} onChange={() => setPilih("TRANSFER")} required /> Transfer</label>
      <label className="kchip"><input type="radio" name="bayar" value="TUNAI" checked={pilih === "TUNAI"} onChange={() => setPilih("TUNAI")} /> Tunai (cash)</label>
      <label className="kchip" style={sulsel ? undefined : { opacity: 0.5 }}><input type="radio" name="bayar" value="COD" checked={pilih === "COD"} disabled={!sulsel} onChange={() => setPilih("COD")} /> COD (bayar di tujuan)</label>
      <p className="hint" style={{ flexBasis: "100%", margin: 0 }}>COD hanya untuk tujuan yang diantar armada Kamil Logistik. Tujuan yang diantar vendor akan ditolak saat disimpan.</p>
    </fieldset>
  );
}
