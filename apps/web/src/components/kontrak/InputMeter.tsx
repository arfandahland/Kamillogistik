"use client";
import { useState } from "react";

const tulis = (n: number) => String(n).replace(".", ",");

/** Ketik ukuran bebas (mis. 1,93). Nilai baru dipakai setelah selesai mengetik, supaya angka setengah jadi tidak mengubah apa pun. */
export default function InputMeter({ label, nilai, min, onUbah }: { label: string; nilai: number; min: number; onUbah: (n: number) => void }) {
  const [ketik, setKetik] = useState<string | null>(null);
  const pakai = () => {
    if (ketik === null) return;
    const n = Number(ketik.trim().replace(",", "."));
    if (ketik.trim() && Number.isFinite(n) && n >= min && n <= 200) onUbah(n);
    setKetik(null);
  };
  return (
    <label>{label}
      <input inputMode="decimal" value={ketik ?? tulis(nilai)} onFocus={(e) => e.target.select()} onChange={(e) => setKetik(e.target.value)} onBlur={pakai}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); pakai(); } }} />
    </label>
  );
}
