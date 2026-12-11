"use client";
import { useRouter } from "next/navigation";

/** Satu pemilih jenis (menggantikan deretan kapsul): memilih langsung membuka daftar jenis itu. */
export default function PilihJenis({ path, nilai, pilihan, label }: { path: string; nilai: string; pilihan: { k: string; t: string; n?: number }[]; label: string }) {
  const r = useRouter();
  return (
    <div className="pilihjenis">
      <label className="f" htmlFor="pj">{label}</label>
      <select id="pj" value={nilai} onChange={(e) => r.push(e.target.value ? `${path}?k=${encodeURIComponent(e.target.value)}` : path)}>
        {pilihan.map((p) => <option key={p.k} value={p.k}>{p.t}{p.n ? ` (${p.n})` : ""}</option>)}
      </select>
    </div>
  );
}
