"use client";
import { useId } from "react";

/** Balon teks singkat saat sorot/fokus/tekan tombol ikon. Satu baris, tidak keluar layar. */
export default function Tooltip({ teks, children }: { teks: string; children: React.ReactNode }) {
  const id = useId();
  return <span className="tt" aria-describedby={id}>{children}<span role="tooltip" id={id} className="tt-b">{teks}</span></span>;
}
