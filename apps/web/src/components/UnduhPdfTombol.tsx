"use client";
import { useState } from "react";
import Icon from "./Icon";
import { unduhPdf } from "@/lib/unduhDok";

/** Tombol unduh PDF A4 untuk dokumen di halaman (kelas .docprint atau .docprint-card). */
export default function UnduhPdfTombol({ label = "Unduh PDF" }: { label?: string }) {
  const [sibuk, setSibuk] = useState(false);
  const [err, setErr] = useState("");
  return (
    <>
      <button type="button" className="btn shine" disabled={sibuk} onClick={async () => { setSibuk(true); setErr(""); try { await unduhPdf(); } catch { setErr("Gagal membuat PDF. Coba lagi."); } setSibuk(false); }}>
        <Icon name="file" size={20} /> {sibuk ? "Membuat PDF…" : label}
      </button>
      {err && <span className="err" role="alert">{err}</span>}
    </>
  );
}
