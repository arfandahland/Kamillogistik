"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "./Icon";

/** Lonceng di header: jumlah tugas yang menunggu, dimuat setelah halaman tampil agar tidak memperlambat. */
export default function LoncengTugas({ varian }: { varian?: "sisi" }) {
  const [d, setD] = useState<{ n: number; mendesak?: boolean } | null>(null);
  useEffect(() => {
    let batal = false;
    fetch("/api/tugas", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (!batal && j) setD(j); }).catch(() => {});
    return () => { batal = true; };
  }, []);
  if (varian === "sisi") return (
    <Link href="/app/tugas-saya" className="sisi-tugas"><Icon name="bell" size={20} /> Tugas saya{d && d.n > 0 && <span className={`bellbadge ${d.mendesak ? "hot" : ""}`}>{d.n > 99 ? "99+" : d.n}</span>}</Link>
  );
  return (
    <Link href="/app/tugas-saya" className="hdrsearch hdrbell" aria-label={d && d.n > 0 ? `Tugas saya, ${d.n} menunggu` : "Tugas saya"}>
      <Icon name="bell" size={22} />
      {d && d.n > 0 && <span className={`bellbadge ${d.mendesak ? "hot" : ""}`}>{d.n > 99 ? "99+" : d.n}</span>}
    </Link>
  );
}
