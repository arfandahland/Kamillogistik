"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Item = { id: string; jenis: "BYPASS_PIC" | "TERTINGGAL"; pesan: string; at: string; shipmentId: string | null };
const JEDA = 30_000;

/** Banner peringatan prioritas: memeriksa tiap 30 detik hanya saat tab terlihat dan perangkat online, jadi ringan dan tidak mengganggu antrean offline. */
export default function PrioritasBanner({ aktif }: { aktif: boolean }) {
  const [items, setItems] = useState<Item[]>([]);
  const lama = useRef(0);
  useEffect(() => {
    if (!aktif) return;
    let mati = false;
    const ambil = async () => {
      if (document.visibilityState !== "visible" || !navigator.onLine) return;
      try {
        const r = await fetch("/api/prioritas", { cache: "no-store" });
        if (!r.ok) return;
        const j = (await r.json()) as { items: Item[] };
        if (mati) return;
        if (j.items.length > lama.current) { try { navigator.vibrate?.(120); } catch { /* tidak didukung */ } }
        lama.current = j.items.length; setItems(j.items);
      } catch { /* jaringan putus: coba lagi di putaran berikut */ }
    };
    void ambil();
    const t = setInterval(ambil, JEDA);
    const v = () => void ambil();
    document.addEventListener("visibilitychange", v);
    return () => { mati = true; clearInterval(t); document.removeEventListener("visibilitychange", v); };
  }, [aktif]);
  if (!aktif || items.length === 0) return null;
  return (
    <div className="prioritas" role="alert" aria-live="assertive">
      {items.slice(0, 3).map((i) => (
        <Link key={i.id} className={`prioritas-baris ${i.jenis === "TERTINGGAL" ? "bad" : "wait"}`} href={i.jenis === "TERTINGGAL" ? "/app/kendala" : "/app/dari-depo"}>
          <b>{i.jenis === "TERTINGGAL" ? "Barang tertinggal" : "Prioritas dari PIC"}</b><span>{i.pesan}</span>
        </Link>
      ))}
      {items.length > 3 && <small>+{items.length - 3} peringatan lain</small>}
    </div>
  );
}
