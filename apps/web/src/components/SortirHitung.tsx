"use client";
import { useState } from "react";
import HitungKoli from "./HitungKoli";
import SubmitButton from "./SubmitButton";
import { sortirPicHitung } from "@/app/app/manifest/actions";

/** Sortir PIC: resi berisi banyak koli dihitung dulu sebelum dicatat. */
export default function SortirHitung({ manifestId, resi, koli, sudah }: { manifestId: string; resi: string; koli: number; sudah: number }) {
  const [jumlah, setJumlah] = useState(Math.min(koli, sudah));
  return (
    <form action={sortirPicHitung} className="card stack" onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }}>
      <b>Hitung koli resi {resi}</b>
      <input type="hidden" name="id" value={manifestId} /><input type="hidden" name="resi" value={resi} /><input type="hidden" name="jumlah" value={jumlah} />
      <HitungKoli koli={koli} jumlah={jumlah} onUbah={setJumlah} />
      <SubmitButton steps={["Mencatat hitungan…"]}>Catat {jumlah} dari {koli} koli</SubmitButton>
    </form>
  );
}
