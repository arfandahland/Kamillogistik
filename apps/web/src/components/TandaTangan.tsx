"use client";
import { useEffect, useRef, useState } from "react";

/** Kotak tanda tangan jari/pena. Hasil (PNG kecil) ada di input tersembunyi `name`, terkirim bersama form. */
export default function TandaTangan({ name, label }: { name: string; label: string }) {
  const [ttd, setTtd] = useState("");
  const cv = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const strokes = useRef(0);

  useEffect(() => {
    const c = cv.current; if (!c) return;
    const r = c.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
    const g = c.getContext("2d")!; g.scale(d, d); g.lineWidth = 2.6; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#0b2f2a";
  }, []);

  const pos = (e: React.PointerEvent) => { const r = cv.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
  const down = (e: React.PointerEvent) => { drawing.current = true; cv.current!.setPointerCapture(e.pointerId); const g = cv.current!.getContext("2d")!; const [x, y] = pos(e); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 0.01, y); g.stroke(); };
  const move = (e: React.PointerEvent) => { if (!drawing.current) return; const g = cv.current!.getContext("2d")!; const [x, y] = pos(e); g.lineTo(x, y); g.stroke(); strokes.current += 1; };
  const up = () => {
    if (!drawing.current) return; drawing.current = false;
    if (strokes.current > 6) {
      const src = cv.current!, c = document.createElement("canvas");
      c.width = 420; c.height = Math.round(420 * (src.height / src.width));
      c.getContext("2d")!.drawImage(src, 0, 0, c.width, c.height);
      setTtd(c.toDataURL("image/png"));
    }
  };
  const hapus = () => { const c = cv.current!; c.getContext("2d")!.clearRect(0, 0, c.width, c.height); strokes.current = 0; setTtd(""); };

  return (
    <div>
      <label className="f">{label}</label>
      <input type="hidden" name={name} value={ttd} />
      <div className={`sigbox ${ttd ? "ok" : ""}`}>
        <canvas ref={cv} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label={label} />
        {!ttd && <span className="sighint">Tanda tangan di sini dengan jari</span>}
      </div>
      <button type="button" className="btn ghost" onClick={hapus} style={{ marginTop: 8 }}>Hapus tanda tangan</button>
    </div>
  );
}
