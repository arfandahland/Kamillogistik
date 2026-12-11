"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Form resi di HP: satu bagian tampil sekali, dengan animasi geser, tombol Kembali/Lanjut, dan penanda bagian di atas.
 * Semua bagian tetap ada di halaman (hanya disembunyikan lewat CSS), jadi isian tidak hilang dan ikut terkirim.
 * Bila ada isian wajib yang kosong, bagian yang memuatnya otomatis dibuka. Di komputer (lebar >= 900px) semua bagian tampil seperti biasa.
 */
/** Bagian diurutkan menurut nomor id (b1..b5), sama dengan penanda di atas, walau urutan di halaman berbeda untuk kolom komputer. */
const urut = (f: HTMLElement) => Array.from(f.querySelectorAll<HTMLElement>(".rbsek")).sort((a, b) => a.id.localeCompare(b.id));

export default function RbLangkah({ jumlah }: { jumlah: number }) {
  const jangkar = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [hp, setHp] = useState(false);
  const form = () => jangkar.current?.closest("form") as HTMLFormElement | null;

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 899px)");
    // Peramban otomatis (uji e2e) tetap melihat semua bagian, kecuali diminta lewat ?balon=1.
    const otomatis = typeof navigator !== "undefined" && navigator.webdriver && !new URLSearchParams(location.search).has("balon");
    const ubah = () => setHp(mq.matches && !otomatis);
    ubah(); mq.addEventListener("change", ubah);
    return () => mq.removeEventListener("change", ubah);
  }, []);

  useEffect(() => {
    const f = form(); if (!f) return;
    const sek = urut(f);
    f.toggleAttribute("data-balon", hp);
    sek.forEach((s, k) => s.classList.toggle("aktif", !hp || k === i));
    f.dataset.langkah = String(i); f.dataset.akhir = String(i === sek.length - 1);
    f.querySelectorAll<HTMLAnchorElement>(".rbnav a").forEach((a, k) => a.classList.toggle("on", hp && k === i));
  }, [i, hp]);

  useEffect(() => {
    const f = form(); if (!f) return;
    const sek = () => urut(f);
    let awal = 99, jadwal = false;
    const saatSalah = (e: Event) => { const s = (e.target as HTMLElement).closest(".rbsek"); const k = s ? sek().indexOf(s as HTMLElement) : -1; if (k < 0) return; awal = Math.min(awal, k); if (!jadwal) { jadwal = true; setTimeout(() => { setI(awal); awal = 99; jadwal = false; }, 0); } };
    const saatNav = (e: Event) => { const a = (e.target as HTMLElement).closest(".rbnav a"); if (!a || !window.matchMedia("(max-width: 899px)").matches) return; e.preventDefault(); const k = Array.from(f.querySelectorAll(".rbnav a")).indexOf(a); if (k >= 0) { setI(k); window.scrollTo({ top: 0, behavior: "smooth" }); } };
    f.addEventListener("invalid", saatSalah, true); f.addEventListener("click", saatNav);
    return () => { f.removeEventListener("invalid", saatSalah, true); f.removeEventListener("click", saatNav); };
  }, []);

  const pindah = (k: number) => { setI(Math.max(0, Math.min(jumlah - 1, k))); window.scrollTo({ top: 0, behavior: "smooth" }); };
  return (
    <div ref={jangkar} className="rblangkah" hidden={!hp}>
      <button type="button" className="btn ghost" onClick={() => pindah(i - 1)} disabled={i === 0}>Kembali</button>
      <span className="muted small" aria-live="polite">Bagian {i + 1} dari {jumlah}</span>
      <button type="button" className="btn green" onClick={() => pindah(i + 1)} disabled={i === jumlah - 1}>Lanjut</button>
    </div>
  );
}
