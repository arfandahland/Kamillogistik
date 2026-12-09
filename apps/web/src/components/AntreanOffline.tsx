"use client";
import { useEffect, useState } from "react";
import { jumlahAntrean, mulaiSinkronOtomatis } from "@/lib/offline/queue";

/** Penanda antrean offline: "N bukti tertunda" (kuning) dan animasi "terkirim" (hijau) saat sinkron selesai. Tidak tampil bila kosong. */
export default function AntreanOffline() {
  const [sisa, setSisa] = useState(0);
  const [terkirim, setTerkirim] = useState(0);
  useEffect(() => {
    const segar = () => jumlahAntrean().then(setSisa).catch(() => {});
    segar();
    const stop = mulaiSinkronOtomatis((h) => { setSisa(h.sisa); if (h.terkirim > 0) { setTerkirim(h.terkirim); setTimeout(() => setTerkirim(0), 4000); } });
    window.addEventListener("kamil-antrean", segar);
    return () => { stop(); window.removeEventListener("kamil-antrean", segar); };
  }, []);
  if (sisa === 0 && terkirim === 0) return null;
  return (
    <div className={`antrean-offline ${terkirim > 0 && sisa === 0 ? "ok" : "tunda"}`} role="status" aria-live="polite">
      {terkirim > 0 && sisa === 0 ? `${terkirim} bukti terkirim` : `${sisa} bukti tertunda, terkirim otomatis saat online`}
    </div>
  );
}
