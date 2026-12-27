"use client";
import { useState } from "react";

/** Metode pembayaran: Transfer atau Tunai (cash). COD tidak tersedia. */
export default function MetodeBayar() {
  const [pilih, setPilih] = useState("TRANSFER");
  return (
    <fieldset className="kchips rbf" aria-label="Metode pembayaran">
      <legend className="f">Metode pembayaran</legend>
      <label className="kchip"><input type="radio" name="bayar" value="TRANSFER" checked={pilih === "TRANSFER"} onChange={() => setPilih("TRANSFER")} required /> Transfer</label>
      <label className="kchip"><input type="radio" name="bayar" value="TUNAI" checked={pilih === "TUNAI"} onChange={() => setPilih("TUNAI")} /> Tunai (cash)</label>
    </fieldset>
  );
}
