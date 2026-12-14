"use client";
import { useRouter } from "next/navigation";

/** Saringan berbentuk dropdown: memilih opsi langsung membuka alamat baru (tanpa tombol terpisah). */
export default function SaringDropdown({ label, nilai, opsi, dasar, nama, params = {} }: {
  label: string; nilai: string; opsi: { k: string; t: string }[]; dasar: string; nama: string; params?: Record<string, string | undefined>;
}) {
  const r = useRouter();
  const ke = (v: string) => {
    const q = new URLSearchParams();
    for (const [k, x] of Object.entries({ ...params, [nama]: v })) if (x) q.set(k, x);
    const s = q.toString();
    r.push(s ? `${dasar}?${s}` : dasar);
  };
  return (
    <label className="saring-dd">
      <span>{label}</span>
      <select value={nilai} onChange={(e) => ke(e.target.value)} aria-label={label}>
        {opsi.map((o) => <option key={o.k} value={o.k}>{o.t}</option>)}
      </select>
    </label>
  );
}
