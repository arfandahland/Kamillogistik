"use client";
import { useRef } from "react";
import Icon from "./Icon";
import { cetakBersih } from "@/lib/cetakBersih";

/** Pembungkus cetak untuk label rinci 150x100 mm. */
export default function LabelDetailCetak({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="stack" style={{ gap: 12 }}>
      <div className="ld-pratinjau"><div ref={ref} className="ld-sheet">{children}</div></div>
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="btn shine" onClick={() => cetakBersih(ref.current, "150mm 100mm", "0")}><Icon name="print" size={22} /> Cetak label 150×100 mm</button>
      </div>
      <p className="hint">Di jendela cetak pilih kertas 150 × 100 mm (mendatar), Margin “None/Tidak ada”, Skala 100%. Label ini tanpa stempel dan merek Kamil.</p>
    </div>
  );
}
