"use client";
import { useEffect, useRef, useState } from "react";
import { jumlahAntreanJenis, sinkronkan } from "@/lib/offline/queue";

/** Taruh di dalam formulir "Selesai membongkar". Menahan pengiriman bila masih ada pindaian di HP yang belum terkirim, supaya barang tidak salah terhitung tertinggal. */
export default function JagaAntreanBongkar() {
  const ref = useRef<HTMLDivElement>(null);
  const lolos = useRef(false);
  const [sisa, setSisa] = useState(0);
  const [kirim, setKirim] = useState(false);
  const [info, setInfo] = useState("");
  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    const h = (e: Event) => {
      if (lolos.current) { lolos.current = false; return; }
      e.preventDefault(); e.stopPropagation();
      const pengirim = (e as SubmitEvent).submitter as HTMLElement | null;
      jumlahAntreanJenis("scan_bongkar").catch(() => 0).then((n) => {
        if (n > 0) { setSisa(n); setInfo(""); return; }
        lolos.current = true;
        form.requestSubmit(pengirim as HTMLButtonElement | null);
      });
    };
    form.addEventListener("submit", h, true);
    return () => form.removeEventListener("submit", h, true);
  }, []);
  const kirimSekarang = async () => {
    setKirim(true);
    try { await sinkronkan(); } catch { /* tetap di antrean */ }
    const n = await jumlahAntreanJenis("scan_bongkar").catch(() => 0);
    setSisa(n); setKirim(false);
    setInfo(n === 0 ? "Semua pindaian sudah terkirim. Tekan tombol selesai sekali lagi." : "Belum bisa terkirim. Ketuk tanda data di bagian bawah layar untuk melihat alasannya.");
    window.dispatchEvent(new Event("kamil-antrean"));
  };
  return (
    <div ref={ref} aria-live="polite">
      {sisa > 0 && (
        <div className="err" role="alert" style={{ marginTop: 12 }}>
          {sisa} pindaian masih tersimpan di HP dan belum terkirim. Kirim dulu sebelum menyelesaikan bongkar, agar barang tidak terhitung tertinggal.
          <div style={{ marginTop: 8 }}><button type="button" className="btn" onClick={kirimSekarang} disabled={kirim}>{kirim ? "Mengirim…" : "Kirim sekarang"}</button></div>
        </div>)}
      {sisa === 0 && info && <p className="hint" style={{ marginTop: 12 }}>{info}</p>}
    </div>
  );
}
