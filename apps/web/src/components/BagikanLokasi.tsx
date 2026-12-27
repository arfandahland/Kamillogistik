"use client";
import { useEffect, useRef, useState } from "react";
import { kirimLokasi } from "@/app/app/lokasi-driver/aksi";

/** Mengirim posisi driver tiap 60 detik selama halaman terbuka. Hanya berjalan setelah driver menekan Bagikan dan mengizinkan lokasi. */
export default function BagikanLokasi() {
  const [aktif, setAktif] = useState(false);
  const [info, setInfo] = useState("");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [diApp, setDiApp] = useState(false);
  useEffect(() => setDiApp(navigator.userAgent.includes("KamilDriver")), []);
  const kirim = () => {
    if (!("geolocation" in navigator)) { setInfo("Perangkat ini tidak mendukung lokasi."); return; }
    navigator.geolocation.getCurrentPosition(
      async (p) => { const e = await kirimLokasi(p.coords.latitude, p.coords.longitude, Math.round(p.coords.accuracy)); setInfo(e ? e : "Lokasi terkirim " + new Date().toLocaleTimeString("id-ID")); },
      () => { setInfo("Izin lokasi ditolak. Aktifkan lokasi untuk aplikasi ini di pengaturan HP."); setAktif(false); },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
  };
  useEffect(() => {
    if (!aktif) return;
    kirim();
    timer.current = setInterval(kirim, 60000);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [aktif]); // eslint-disable-line react-hooks/exhaustive-deps
  if (diApp) return (
    <div className="card stack"><b>Lokasi otomatis</b>
      <p className="muted" style={{ margin: 0 }}>Aplikasi mengirim posisi Anda ke kantor selama ada tugas, juga saat layar mati. Tidak perlu menekan apa pun.</p></div>
  );
  return (
    <div className="card stack">
      <b>Bagikan lokasi ke kantor</b>
      <p className="muted" style={{ margin: 0 }}>Kantor bisa melihat posisi Anda selama halaman ini terbuka. Matikan kapan saja.</p>
      <button className={aktif ? "btn ghost" : "btn"} onClick={() => { setAktif(!aktif); if (aktif) setInfo("Berhenti membagikan lokasi."); }}>{aktif ? "Berhenti bagikan lokasi" : "Bagikan lokasi saya"}</button>
      {info && <small className="muted" role="status">{info}</small>}
    </div>
  );
}
