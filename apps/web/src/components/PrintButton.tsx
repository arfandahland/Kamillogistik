"use client";
import { useState } from "react";
import Icon from "./Icon";
import { unduhGambar, unduhExcel, unduhPdf, DokumenPanjang } from "@/lib/unduhDok";
import BtPrint from "./BtPrint";

/** Cetak, serta unduh dokumen sebagai PDF (A4), gambar (PNG) dan Excel (.xlsx) lengkap dengan logo dan kop Kamil Logistik. */
export default function PrintButton({ label = "Cetak", unduh = true }: { label?: string; unduh?: boolean }) {
  const [sibuk, setSibuk] = useState<"" | "pdf" | "png" | "xlsx">("");
  const [err, setErr] = useState("");
  const jalan = async (j: "pdf" | "png" | "xlsx") => {
    setSibuk(j); setErr("");
    try { await (j === "pdf" ? unduhPdf() : j === "png" ? unduhGambar() : unduhExcel()); } catch (e) { setErr(e instanceof DokumenPanjang ? e.message : "Gagal membuat berkas. Coba lagi."); }
    setSibuk("");
  };
  return (
    <>
      <button type="button" className="btn shine" onClick={() => window.print()}><Icon name="print" size={20} /> {label}</button>
      {unduh && <>
        <button type="button" className="btn ghost" disabled={!!sibuk} onClick={() => jalan("pdf")}><Icon name="file" size={20} /> {sibuk === "pdf" ? "Membuat PDF…" : "Unduh PDF"}</button>
        <button type="button" className="btn ghost" disabled={!!sibuk} onClick={() => jalan("png")}><Icon name="file" size={20} /> {sibuk === "png" ? "Membuat gambar…" : "Unduh gambar"}</button>
        <button type="button" className="btn ghost" disabled={!!sibuk} onClick={() => jalan("xlsx")}><Icon name="file" size={20} /> {sibuk === "xlsx" ? "Membuat Excel…" : "Unduh Excel"}</button>
      </>}
      {err && <span className="err" role="alert">{err}</span>}
      <BtPrint ambil={() => { const e = document.querySelector<HTMLElement>(".docprint, .inv-sheet, .docprint-card"); return e ? [e] : []; }} />
    </>
  );
}
