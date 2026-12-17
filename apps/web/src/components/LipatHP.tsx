"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** Kartu yang terbuka di komputer dan terlipat di HP, supaya halaman tidak panjang. Ketuk judul untuk membuka. */
export default function LipatHP({ judul, catatan, kelas = "", bukaHP = false, children }: { judul: string; catatan?: string; kelas?: string; bukaHP?: boolean; children: ReactNode }) {
  const d = useRef<HTMLDetailsElement>(null);
  useEffect(() => { try { if ((bukaHP || window.matchMedia("(min-width: 768px)").matches || navigator.webdriver) && d.current) d.current.open = true; } catch { /* abaikan */ } }, [bukaHP]);
  return (
    <details className={`card lipathp ${kelas}`} ref={d}>
      <summary><h2>{judul}</h2>{catatan && <span className="muted">{catatan}</span>}</summary>
      {children}
    </details>
  );
}
