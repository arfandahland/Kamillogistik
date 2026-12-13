"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "./Icon";

type Item = { href: string; label: string; icon: string };

/** Palet perintah (Ctrl+K / Cmd+K): lompat ke menu mana pun atau cari resi, nama, nomor HP. Hanya untuk layar lebar. */
export default function PaletPerintah({ items, bisaCari }: { items: Item[]; bisaCari: boolean }) {
  const r = useRouter();
  const [buka, setBuka] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const hasil = useMemo(() => {
    const k = q.trim().toLowerCase();
    const menu = items.filter((i) => !k || i.label.toLowerCase().includes(k)).slice(0, 8).map((i) => ({ ...i, cari: false }));
    const cari = bisaCari && k.length >= 2 ? [{ href: `/app/cari?q=${encodeURIComponent(q.trim())}`, label: `Cari resi, nama, atau HP: “${q.trim()}”`, icon: "search", cari: true }] : [];
    return [...cari, ...menu];
  }, [q, items, bisaCari]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setBuka((b) => !b); }
      else if (e.key === "Escape") setBuka(false);
    };
    const onBuka = () => setBuka(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("palet:buka", onBuka);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("palet:buka", onBuka); };
  }, []);
  useEffect(() => { if (buka) { setQ(""); setSel(0); setTimeout(() => input.current?.focus(), 30); } }, [buka]);
  useEffect(() => { setSel(0); }, [q]);

  const pergi = (href: string) => { setBuka(false); r.push(href); };
  if (!buka) return null;
  return (
    <div className="palet-bg" onMouseDown={(e) => { if (e.target === e.currentTarget) setBuka(false); }} role="dialog" aria-modal="true" aria-label="Palet perintah">
      <div className="palet">
        <div className="palet-in"><Icon name="search" size={20} />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ketik nama menu, nomor resi, nama, atau nomor HP…" aria-label="Cari menu atau resi"
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, hasil.length - 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
              else if (e.key === "Enter" && hasil[sel]) { e.preventDefault(); pergi(hasil[sel]!.href); }
            }} />
          <kbd>Esc</kbd>
        </div>
        <ul role="listbox">
          {hasil.length === 0 && <li className="palet-kosong">Tidak ada yang cocok. Coba kata lain.</li>}
          {hasil.map((h, i) => (
            <li key={h.href + i} role="option" aria-selected={i === sel}>
              <button type="button" className={i === sel ? "on" : ""} onMouseEnter={() => setSel(i)} onClick={() => pergi(h.href)}><Icon name={h.icon} size={18} /> <span>{h.label}</span></button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
