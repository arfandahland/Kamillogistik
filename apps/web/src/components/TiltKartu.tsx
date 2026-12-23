"use client";
import { useRef } from "react";

/** Kartu 3D yang miring mengikuti gerak kursor atau jari. Mati bila pengguna memilih mengurangi gerakan. */
export default function TiltKartu({ aktif, className, children }: { aktif: boolean; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const gerak = (e: React.PointerEvent) => {
    const el = ref.current; if (!el || !aktif || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateY(${(x * 14).toFixed(2)}deg) rotateX(${(-y * 14).toFixed(2)}deg)`;
  };
  const lepas = () => { if (ref.current) ref.current.style.transform = ""; };
  return <div className="lp-3d"><div ref={ref} className={`lp-kartu3d ${className ?? ""}`} onPointerMove={gerak} onPointerLeave={lepas} onPointerUp={lepas}>{children}</div></div>;
}
