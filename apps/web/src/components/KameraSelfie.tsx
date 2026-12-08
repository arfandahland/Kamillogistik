"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "./Icon";

/** Ukuran sisi terpanjang selfie (px). Cukup untuk dikenali HRD, ringan lewat sinyal seluler. */
const SISI = 480;
const BATAS = 250_000;

/** Foto kosong (kamera tertutup atau gelap gulita) ditolak: simpangan baku kecerahan terlalu kecil. */
function terlaluGelap(c: HTMLCanvasElement): boolean {
  const k = document.createElement("canvas"); k.width = 24; k.height = 24;
  const x = k.getContext("2d"); if (!x) return false;
  x.drawImage(c, 0, 0, 24, 24);
  const d = x.getImageData(0, 0, 24, 24).data; const v: number[] = [];
  for (let i = 0; i < d.length; i += 4) v.push(0.3 * d[i]! + 0.59 * d[i + 1]! + 0.11 * d[i + 2]!);
  const m = v.reduce((a, b) => a + b, 0) / v.length;
  const sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length);
  return m < 18 || sd < 6;
}

/**
 * Selfie langsung dari kamera depan (getUserMedia). Sengaja TIDAK ada pilihan unggah dari galeri:
 * foto hanya bisa diambil saat itu juga. Hasilnya JPEG data URL lewat onFoto.
 */
export default function KameraSelfie({ foto, onFoto, label = "Selfie (wajib)", disabled }: { foto: string | null; onFoto: (f: string | null) => void; label?: string; disabled?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const aliran = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<"mati" | "minta" | "hidup">("mati");
  const [galat, setGalat] = useState("");

  const matikan = useCallback(() => { aliran.current?.getTracks().forEach((t) => t.stop()); aliran.current = null; setStatus("mati"); }, []);
  useEffect(() => matikan, [matikan]);

  const buka = async () => {
    setGalat(""); onFoto(null);
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) { setGalat("Kamera hanya bisa dipakai lewat sambungan aman (https) dan peramban yang mendukung kamera."); return; }
    setStatus("minta");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 960 } }, audio: false });
      aliran.current = s;
      const v = video.current; if (v) { v.srcObject = s; await v.play().catch(() => undefined); }
      setStatus("hidup");
    } catch (e) {
      setStatus("mati");
      const n = (e as { name?: string })?.name;
      setGalat(n === "NotAllowedError" || n === "SecurityError" ? "Izin kamera ditolak. Buka pengaturan peramban, izinkan kamera untuk situs ini, lalu coba lagi." : n === "NotFoundError" || n === "OverconstrainedError" ? "Kamera tidak ditemukan di perangkat ini." : "Kamera belum bisa dibuka. Tutup aplikasi lain yang memakai kamera, lalu coba lagi.");
    }
  };

  const ambil = () => {
    const v = video.current; if (!v || !v.videoWidth) { setGalat("Kamera belum siap. Tunggu sebentar lalu ambil lagi."); return; }
    const sisi = Math.min(v.videoWidth, v.videoHeight); // potong persegi di tengah
    const sx = (v.videoWidth - sisi) / 2, sy = (v.videoHeight - sisi) / 2;
    let ukuran = Math.min(SISI, sisi);
    for (let i = 0; i < 4; i++) {
      const c = document.createElement("canvas"); c.width = c.height = Math.round(ukuran);
      const g = c.getContext("2d"); if (!g) { setGalat("Foto belum bisa diproses."); return; }
      g.drawImage(v, sx, sy, sisi, sisi, 0, 0, c.width, c.height);
      if (i === 0 && terlaluGelap(c)) { setGalat("Foto terlalu gelap atau kamera tertutup. Cari tempat yang lebih terang, lalu ambil lagi."); return; }
      for (let q = 0.75; q >= 0.4; q -= 0.1) {
        const d = c.toDataURL("image/jpeg", q);
        if (d.length <= BATAS) { setGalat(""); onFoto(d); matikan(); return; }
      }
      ukuran *= 0.8;
    }
    setGalat("Foto terlalu besar. Coba lagi.");
  };

  return (
    <div className="kam" aria-label={label}>
      <span className="f">{label}</span>
      {foto ? (
        <div className="kam-hasil">
          <img src={foto} alt="Selfie Anda" className="kam-foto" />
          <button type="button" className="btn ghost sm" onClick={buka} disabled={disabled}><Icon name="camera" size={16} /> Ulangi foto</button>
        </div>
      ) : (
        <>
          <div className={`kam-layar ${status === "hidup" ? "on" : ""}`}>
            <video ref={video} playsInline muted autoPlay className="kam-video" aria-label="Pratinjau kamera depan" />
            {status !== "hidup" && <div className="kam-kosong"><Icon name="camera" size={34} /><span>{status === "minta" ? "Membuka kamera…" : "Kamera belum dibuka"}</span></div>}
          </div>
          {status === "hidup"
            ? <button type="button" className="btn green" onClick={ambil} disabled={disabled}><Icon name="camera" size={18} /> Ambil foto</button>
            : <button type="button" className="btn" onClick={buka} disabled={disabled || status === "minta"}><Icon name="camera" size={18} /> Buka kamera</button>}
        </>
      )}
      {galat && <div className="err" role="alert">{galat}</div>}
      <p className="hint" style={{ margin: 0 }}>Foto diambil langsung dari kamera depan. Unggah dari galeri tidak bisa.</p>
    </div>
  );
}
