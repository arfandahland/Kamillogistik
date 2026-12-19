"use client";
import { useEffect, useId, useRef } from "react";

/** Kotak centang "Rincian lengkap + PPN 1,1%". Mengatur data-rinci pada dokumen terdekat (.rinci-root); pilihan diingat di peramban. Tidak ikut tercetak. */
export default function RincianToggle({ label = "Tampilkan rincian lengkap + PPN 1,1%" }: { label?: string }) {
  const id = useId();
  const ref = useRef<HTMLInputElement>(null);
  const terapkan = (on: boolean) => { document.querySelectorAll<HTMLElement>(".rinci-root").forEach((e) => { e.dataset.rinci = on ? "1" : "0"; }); };
  useEffect(() => {
    let on = true; try { on = localStorage.getItem("rinciPpn") !== "0"; } catch { /* abaikan */ }
    if (ref.current) ref.current.checked = on; terapkan(on);
  }, []);
  return (
    <label className="rinci-toggle noprint" htmlFor={id}>
      <input id={id} ref={ref} type="checkbox" defaultChecked onChange={(e) => { terapkan(e.target.checked); try { localStorage.setItem("rinciPpn", e.target.checked ? "1" : "0"); } catch { /* abaikan */ } }} />
      <span>{label}</span>
    </label>
  );
}
