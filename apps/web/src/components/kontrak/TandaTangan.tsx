"use client";
import { useEffect, useRef, useState } from "react";

/** Bidang tanda tangan dengan jari atau tetikus. */
export default function TandaTangan({ perluNik, namaAwal, kirim }: { perluNik: boolean; namaAwal: string; kirim: (nama: string, nik: string, gambar: string) => Promise<string | null> }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const gores = useRef(0), turun = useRef(false);
  const [ada, setAda] = useState(false), [setuju, setSetuju] = useState(false), [sibuk, setSibuk] = useState(false), [galat, setGalat] = useState<string | null>(null);
  const [nama, setNama] = useState(namaAwal), [nik, setNik] = useState("");

  const bersih = () => { const c = kanvas.current!; c.getContext("2d")!.clearRect(0, 0, c.width, c.height); gores.current = 0; setAda(false); };
  useEffect(() => {
    const c = kanvas.current!; c.width = 600; c.height = 260;
    const g = c.getContext("2d")!; g.lineWidth = 4; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#0b1f4d";
  }, []);
  const titik = (e: React.PointerEvent) => { const c = kanvas.current!, r = c.getBoundingClientRect(); return [(e.clientX - r.left) * (c.width / r.width), (e.clientY - r.top) * (c.height / r.height)] as const; };

  return (
    <form className="kk-form" onSubmit={async (e) => {
      e.preventDefault(); setSibuk(true); setGalat(null);
      const g = await kirim(nama, nik, kanvas.current!.toDataURL("image/png")).catch(() => "Koneksi terputus. Coba lagi.");
      if (g) { setGalat(g); setSibuk(false); }
    }}>
      <label>Nama lengkap<input value={nama} onChange={(e) => setNama(e.target.value)} required maxLength={80} autoComplete="name" /></label>
      {perluNik && <label>NIK KTP (16 angka)<input value={nik} onChange={(e) => setNik(e.target.value.replace(/\D/g, "").slice(0, 16))} inputMode="numeric" pattern="[0-9]{16}" required /></label>}
      <div className="kk-kanvas">
        <canvas ref={kanvas} aria-label="Bidang tanda tangan"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); turun.current = true; const [x, y] = titik(e), g = e.currentTarget.getContext("2d")!; g.beginPath(); g.moveTo(x, y); }}
          onPointerMove={(e) => { if (!turun.current) return; const [x, y] = titik(e), g = e.currentTarget.getContext("2d")!; g.lineTo(x, y); g.stroke(); if (++gores.current === 12) setAda(true); }}
          onPointerUp={() => { turun.current = false; }} onPointerCancel={() => { turun.current = false; }} />
        <span>{ada ? "" : "Gambar tanda tangan di sini"}</span>
        <button type="button" onClick={bersih}>Hapus</button>
      </div>
      <label className="kk-cek"><input type="checkbox" checked={setuju} onChange={(e) => setSetuju(e.target.checked)} />Saya sudah membaca seluruh isi perjanjian dan menyetujuinya.</label>
      {galat && <p className="kk-galat" role="alert">{galat}</p>}
      <button className="kk-btn utama" disabled={!ada || !setuju || sibuk}>{sibuk ? "Menyimpan…" : "Tanda tangani"}</button>
    </form>
  );
}
