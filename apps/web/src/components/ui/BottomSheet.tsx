"use client";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Icon from "../Icon";

/**
 * Lembar bawah: meluncur dari bawah di HP, di tengah di komputer.
 * Ada pegangan geser (seret ke bawah untuk menutup), latar gelap, tombol X, Esc, dan kunci gulir halaman.
 * `aksi` adalah baris tombol tetap di bagian bawah lembar (tombol utama lebar penuh).
 */
export default function BottomSheet({ open, onClose, judul, children, aksi, varian }: { open: boolean; onClose: () => void; judul: string; children?: React.ReactNode; aksi?: React.ReactNode; varian?: "bahaya" }) {
  const kotak = useRef<HTMLDivElement>(null);
  const tarik = useRef<{ y0: number; dy: number } | null>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", k);
    document.documentElement.classList.add("nolock");
    kotak.current?.focus({ preventScroll: true });
    return () => { document.removeEventListener("keydown", k); document.documentElement.classList.remove("nolock"); prev?.focus?.(); };
  }, [open, onClose]);
  if (!open || typeof document === "undefined") return null;

  const mulai = (e: React.PointerEvent) => { tarik.current = { y0: e.clientY, dy: 0 }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); };
  const geser = (e: React.PointerEvent) => {
    const t = tarik.current; if (!t || !kotak.current) return;
    t.dy = Math.max(0, e.clientY - t.y0);
    kotak.current.style.transform = `translateY(${t.dy}px)`; kotak.current.style.transition = "none";
  };
  const lepas = () => {
    const t = tarik.current; tarik.current = null; if (!t || !kotak.current) return;
    kotak.current.style.transition = ""; kotak.current.style.transform = "";
    if (t.dy > 90) onClose();
  };

  return createPortal(
    <div className="ui-sheet theme-kamil-night">
      <button type="button" className="back" aria-label="Tutup" onClick={onClose} tabIndex={-1} />
      <div className={`box ui-glass${varian ? ` konfirm ${varian}` : ""}`} role="dialog" aria-modal="true" aria-label={judul} ref={kotak} tabIndex={-1}>
        <div className="sheet-kepala" onPointerDown={mulai} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
          <span className="grip" aria-hidden="true" />
          <div className="sheet-judul">
            <h2>{varian === "bahaya" && <span className="konfirm-ico" aria-hidden="true"><Icon name="alert" size={18} /></span>}{judul}</h2>
            <button type="button" className="iconbtn" aria-label="Tutup" onClick={onClose} onPointerDown={(e) => e.stopPropagation()}><Icon name="close" size={22} /></button>
          </div>
        </div>
        <div className="sheet-isi">{children}</div>
        {aksi && <div className="sheet-aksi">{aksi}</div>}
      </div>
    </div>, document.body);
}
