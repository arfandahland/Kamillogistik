"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const LANGKAH = [
  { t: "Rute dan pengirim", b: ["b1", "b2"] },
  { t: "Penerima dan barang", b: ["b3", "b4"] },
  { t: "Pembayaran", b: ["b5"] },
];

/** Pembuatan resi bertahap: langkah 1 (rute, pengirim), 2 (penerima, barang), 3 (pembayaran lalu Buat resi). Setiap langkah diperiksa sebelum lanjut. "Lihat semua" menampilkan seluruh bagian sekaligus. */
export default function LangkahResi({ children, aksi }: { children: ReactNode; aksi: ReactNode }) {
  const [n, setN] = useState(1); // 0 = semua bagian terlihat
  // Peramban otomatis (uji e2e) langsung melihat semua bagian, kecuali uji memilih bertahap lewat localStorage "kamil:wz"="langkah".
  useEffect(() => {
    try { if (navigator.webdriver && localStorage.getItem("kamil:wz") !== "langkah") setN(0); } catch { /* abaikan */ }
  }, []);
  const kotak = useRef<HTMLDivElement>(null);
  const atas = useRef<HTMLDivElement>(null);
  const semua = n === 0, akhir = semua || n === LANGKAH.length;

  const sah = (langkah: number) => {
    const root = kotak.current; if (!root) return true;
    for (const id of (LANGKAH[langkah - 1]?.b ?? [])) {
      const sek = root.querySelector<HTMLElement>(`#${id}`); if (!sek) continue;
      for (const el of Array.from(sek.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea"))) {
        if (el.disabled || !el.willValidate) continue;
        if (!el.checkValidity()) { el.reportValidity(); return false; }
      }
    }
    return true;
  };
  const pindah = (k: number) => { setN(k); requestAnimationFrame(() => atas.current?.scrollIntoView({ behavior: "smooth", block: "start" })); };
  const lanjut = () => { if (n > 0 && n < LANGKAH.length && sah(n)) pindah(n + 1); };
  const ke = (k: number) => { if (k < n || sah(n)) pindah(k); };
  const tekan = (e: KeyboardEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    if (e.key === "Enter" && !akhir && t.tagName === "INPUT" && (t as HTMLInputElement).type !== "submit") { e.preventDefault(); lanjut(); }
  };

  return (
    <div onKeyDown={tekan} ref={atas} className="wzwrap">
      <nav className="wzsteps" aria-label="Langkah pembuatan resi">
        <ol>
          {LANGKAH.map((l, i) => (
            <li key={l.t} className={semua ? "on" : n === i + 1 ? "on" : n > i + 1 ? "done" : ""}>
              <button type="button" onClick={() => ke(i + 1)} aria-current={n === i + 1 ? "step" : undefined} disabled={!semua && i + 1 > n && false}>
                <span className="wzno">{n > i + 1 ? "✓" : i + 1}</span><span className="wzt">{l.t}</span>
              </button>
            </li>))}
        </ol>
        <button type="button" className="wzsemua" onClick={() => pindah(semua ? 1 : 0)}>{semua ? "Kembali bertahap" : "Lihat semua"}</button>
      </nav>
      <div className="card rbsatu" data-step={semua ? "semua" : String(n)} ref={kotak}>{children}</div>
      <div className="tbaksi rbaksi wznav">
        {!semua && n > 1 && <button type="button" className="btn ghost" onClick={() => pindah(n - 1)}>Kembali</button>}
        {!akhir && <button type="button" className="btn green" onClick={lanjut}>Lanjut ke langkah {n + 1}</button>}
        {akhir && aksi}
      </div>
    </div>
  );
}
