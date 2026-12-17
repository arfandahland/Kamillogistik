"use client";
import { useState } from "react";
import BottomSheet from "./ui/BottomSheet";

/** Baris ringkas (label, isi sekarang) dengan tombol Ubah yang membuka formulir di lembar bawah. */
export default function UbahSheet({ label, nilai, judul, children }: { label: string; nilai: string; judul: string; children: React.ReactNode }) {
  const [buka, setBuka] = useState(false);
  return (
    <div className="ucitem ucbaris">
      <span className="ucv"><span className="muted">{label}</span><b>{nilai}</b></span>
      <button type="button" className="btn ghost sm" onClick={() => setBuka(true)} aria-haspopup="dialog">Ubah</button>
      <BottomSheet open={buka} onClose={() => setBuka(false)} judul={judul}>{children}</BottomSheet>
    </div>
  );
}
