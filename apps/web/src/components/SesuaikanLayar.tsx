"use client";
import { useCallback, useEffect, useState } from "react";
import Icon from "./Icon";

/**
 * Tombol "Sesuaikan layar": setiap HP punya lebar dan ukuran tulisan berbeda, jadi kadang isi halaman melebar ke samping.
 * Tombol ini mengecilkan skala tampilan sedikit demi sedikit sampai tidak ada yang terpotong; pilihannya diingat di perangkat.
 * Deteksi otomatis juga berjalan sekali saat halaman dibuka: bila ada yang terpotong, skala disesuaikan sendiri.
 */
const KUNCI = "kamil_skala_layar";
const MIN = 0.62;

function skalaAwal(): number {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--z"));
  return Number.isFinite(v) && v > 0 ? v : 1;
}
function pasang(z: number | null) {
  const r = document.documentElement;
  if (z === null) { r.style.removeProperty("zoom"); r.style.removeProperty("--z"); return; }
  r.style.setProperty("zoom", String(z)); r.style.setProperty("--z", String(z));
}
/** Ada isi yang keluar dari batas kanan area kerja (di luar daftar yang memang boleh digeser)? */
function melebar(): boolean {
  const akar = document.querySelector<HTMLElement>(".appmain") ?? document.body;
  const batas = akar.getBoundingClientRect().right + 2;
  const nodes = akar.querySelectorAll<HTMLElement>("main *");
  for (const e of Array.from(nodes)) {
    const r = e.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || r.right <= batas) continue;
    if (e.matches(".cp-src, .sr-only, [aria-hidden=true], [hidden]") || e.closest("[hidden], .cp-src")) continue;
    const cs = getComputedStyle(e);
    if (cs.visibility === "hidden" || cs.opacity === "0" || cs.position === "fixed") continue;
    let p: HTMLElement | null = e.parentElement, boleh = false;
    while (p && p !== akar) { const o = getComputedStyle(p).overflowX; if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") { boleh = true; break; } p = p.parentElement; }
    if (!boleh) return true;
  }
  return false;
}

export default function SesuaikanLayar({ label }: { label?: string }) {
  const [info, setInfo] = useState("");
  const sesuaikan = useCallback((otomatis: boolean) => {
    let z = skalaAwal();
    let n = 0;
    while (melebar() && z > MIN && n < 14) { z = Math.max(MIN, Math.round((z - 0.03) * 100) / 100); pasang(z); n++; }
    if (n > 0) {
      try { localStorage.setItem(KUNCI, String(z)); } catch {}
      setInfo(otomatis ? "Layar disesuaikan otomatis" : "Layar sudah disesuaikan");
    } else if (!otomatis) {
      // Sudah pas: ketuk lagi mengembalikan ke ukuran bawaan.
      try { localStorage.removeItem(KUNCI); } catch {}
      pasang(null);
      setInfo("Ukuran layar dikembalikan ke bawaan");
    }
    if (n > 0 || !otomatis) setTimeout(() => setInfo(""), 2600);
  }, []);

  useEffect(() => {
    let simpan: number | null = null;
    try { const v = parseFloat(localStorage.getItem(KUNCI) ?? ""); if (v >= MIN && v <= 1) simpan = v; } catch {}
    if (simpan !== null) pasang(simpan);
    // Tunggu animasi masuk halaman selesai, lalu pastikan terukur melebar dua kali berturut-turut sebelum menyesuaikan sendiri.
    const t = setTimeout(() => { if (melebar()) setTimeout(() => { if (melebar()) sesuaikan(true); }, 500); }, 2500);
    return () => clearTimeout(t);
  }, [sesuaikan]);

  return (
    <>
      {label
        ? <button type="button" className="btn ghost" onClick={() => sesuaikan(false)}><Icon name="fit" size={20} /> {label}</button>
        : <button type="button" className="hdrsearch hdrfit" onClick={() => sesuaikan(false)} aria-label="Sesuaikan layar otomatis" title="Sesuaikan layar"><Icon name="fit" size={22} /></button>}
      {info && <div className="fit-toast" role="status">{info}</div>}
    </>
  );
}
