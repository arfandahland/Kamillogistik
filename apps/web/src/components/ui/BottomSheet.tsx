"use client";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Icon from "../Icon";

/** Lembar bawah: dari bawah di HP, di tengah di komputer. Esc, ketuk latar, atau tombol X untuk menutup. */
export default function BottomSheet({ open, onClose, judul, children }: { open: boolean; onClose: () => void; judul: string; children: React.ReactNode }) {
  const kotak = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", k);
    document.documentElement.classList.add("nolock");
    kotak.current?.focus({ preventScroll: true });
    return () => { document.removeEventListener("keydown", k); document.documentElement.classList.remove("nolock"); };
  }, [open, onClose]);
  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div className="ui-sheet theme-kamil-night">
      <button type="button" className="back" aria-label="Tutup" onClick={onClose} tabIndex={-1} />
      <div className="box ui-glass" role="dialog" aria-modal="true" aria-label={judul} ref={kotak} tabIndex={-1}>
        <span className="grip" aria-hidden="true" />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <h2 style={{ margin: 0 }}>{judul}</h2>
          <button type="button" className="tap44" aria-label="Tutup" onClick={onClose} style={{ background: "none", border: 0, color: "inherit", minWidth: 44 }}><Icon name="close" size={22} /></button>
        </div>
        <div style={{ marginTop: 10 }}>{children}</div>
      </div>
    </div>, document.body);
}
