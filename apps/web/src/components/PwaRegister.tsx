"use client";
import { useEffect, useRef, useState } from "react";

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
const KUNCI = "kamil-pasang-ditunda";
const TERPASANG = "kamil-pasang-selesai"; // permanen: sudah dipasang atau pengguna memilih "Jangan tampilkan lagi"
const hariIni = () => Date.now();
const baca = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const tulis = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* abaikan */ } };

/** Mendaftarkan service worker, menawarkan pasang ke layar utama, dan memberi tahu bila ada versi baru. */
export default function PwaRegister() {
  const [pasang, setPasang] = useState<PromptEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [baru, setBaru] = useState<ServiceWorkerRegistration | null>(null);
  const [offline, setOffline] = useState(false);
  const muat = useRef(false);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    let batal = false;
    const daftar = async () => {
      try {
        const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
        const pantau = (w: ServiceWorker | null) => w?.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller && !batal) setBaru(reg); });
        if (reg.waiting && navigator.serviceWorker.controller) setBaru(reg);
        reg.addEventListener("updatefound", () => pantau(reg.installing));
        const cek = () => reg.update().catch(() => {});
        document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") cek(); });
        setInterval(cek, 60 * 60 * 1000);
      } catch { /* tanpa service worker aplikasi tetap berjalan */ }
    };
    if (process.env.NODE_ENV === "production") daftar();
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (muat.current) location.reload(); });
    return () => { batal = true; };
  }, []);

  useEffect(() => {
    const sudah = window.matchMedia("(display-mode: standalone)").matches || window.matchMedia("(display-mode: minimal-ui)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    if (sudah) tulis(TERPASANG, "1"); // berjalan sebagai aplikasi: ingat selamanya, jangan tawarkan lagi di tab browser
    const tunda = Number(baca(KUNCI) || 0);
    const bolehTampil = !sudah && !baca(TERPASANG) && hariIni() - tunda > 30 * 864e5;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onPrompt = (e: Event) => { e.preventDefault(); if (bolehTampil) { timer = setTimeout(() => setPasang(e as PromptEvent), 20000); } }; // tidak langsung muncul saat halaman dibuka
    const onTerpasang = () => { tulis(TERPASANG, "1"); setPasang(null); setIos(false); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onTerpasang);
    if (bolehTampil && /iphone|ipad|ipod/i.test(navigator.userAgent) && /safari/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent)) setIos(true);
    const on = () => setOffline(false), off = () => setOffline(true);
    setOffline(!navigator.onLine);
    window.addEventListener("online", on); window.addEventListener("offline", off);
    return () => { clearTimeout(timer); window.removeEventListener("appinstalled", onTerpasang); window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);

  const tunda = () => { tulis(KUNCI, String(hariIni())); setPasang(null); setIos(false); };
  const selamanya = () => { tulis(TERPASANG, "1"); setPasang(null); setIos(false); };
  const pasangSekarang = async () => {
    if (!pasang) return;
    await pasang.prompt();
    const r = await pasang.userChoice.catch(() => null);
    if (r?.outcome === "accepted") tulis(TERPASANG, "1"); else tulis(KUNCI, String(hariIni()));
    setPasang(null);
  };
  const perbarui = () => { muat.current = true; baru?.waiting?.postMessage("SKIP_WAITING"); setTimeout(() => location.reload(), 1500); };

  return (
    <>
      {offline && <div className="pwabar off" role="status">Tidak ada sambungan internet. Beberapa fitur tidak bisa dipakai sampai sinyal kembali.</div>}
      {baru && (
        <div className="pwabar" role="status"><span><b>Versi baru siap.</b> Muat ulang supaya memakai tampilan terbaru.</span>
          <button className="btn" type="button" onClick={perbarui}>Perbarui</button></div>
      )}
      {!baru && pasang && (
        <div className="pwabar" role="dialog" aria-label="Pasang aplikasi"><span><b>Pasang aplikasi Kamil.</b> Buka lebih cepat dari layar utama HP, tampil layar penuh.</span>
          <button className="btn" type="button" onClick={pasangSekarang}>Pasang</button>
          <button className="btn ghost" type="button" onClick={tunda} aria-label="Nanti saja">Nanti</button>
          <button className="btn ghost" type="button" onClick={selamanya}>Jangan tampilkan lagi</button></div>
      )}
      {!baru && !pasang && ios && (
        <div className="pwabar" role="dialog" aria-label="Pasang aplikasi di iPhone"><span><b>Pasang di iPhone:</b> ketuk tombol Bagikan di Safari, lalu pilih <b>Tambah ke Layar Utama</b>.</span>
          <button className="btn ghost" type="button" onClick={selamanya}>Mengerti, jangan tampilkan lagi</button></div>
      )}
    </>
  );
}
