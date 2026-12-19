"use client";
import { useEffect, useId, useRef, useState } from "react";

/** Balon rincian yang menempel pada tombol pemicu (dengan panah). Tutup: ketuk di luar atau ESC. */
export default function Popover({ pemicu, label, children, rata = "kiri" }: { pemicu: React.ReactNode; label: string; children: React.ReactNode; rata?: "kiri" | "kanan" }) {
  const [buka, setBuka] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const id = useId();
  useEffect(() => {
    if (!buka) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setBuka(false);
    const d = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setBuka(false); };
    document.addEventListener("keydown", k); document.addEventListener("mousedown", d);
    return () => { document.removeEventListener("keydown", k); document.removeEventListener("mousedown", d); };
  }, [buka]);
  return (
    <span className="pop" ref={ref}>
      <button type="button" className="pop-btn" aria-expanded={buka} aria-controls={id} aria-label={label} onClick={() => setBuka((b) => !b)}>{pemicu}</button>
      {buka && <span id={id} role="dialog" aria-label={label} className={`pop-box ${rata}`}>{children}</span>}
    </span>
  );
}
