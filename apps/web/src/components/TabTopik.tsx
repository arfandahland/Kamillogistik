"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type Topik = { slug: string; judul: string; tabs: { href: string; label: string }[] };

/** Menu ringkas di atas halaman Pemilik/Super Admin/Finance: satu tombol berisi nama halaman ini; disentuh, halaman lain satu topik terbuka. */
export default function TabTopik({ topik, pusat = true }: { topik: Topik[]; pusat?: boolean }) {
  const path = usePathname();
  const [buka, setBuka] = useState(false);
  useEffect(() => setBuka(false), [path]);
  let cocok: { t: Topik; href: string; label: string } | null = null;
  for (const t of topik) for (const x of t.tabs) {
    if (path === x.href || path.startsWith(x.href + "/")) { if (!cocok || x.href.length > cocok.href.length) cocok = { t, href: x.href, label: x.label }; }
  }
  if (!cocok) return null;
  const t = cocok.t;
  if (t.tabs.length < 2) return null;
  return (
    <nav className={`wrap tab-topik noprint ${path === cocok.href ? "induk" : ""}`} aria-label={`Halaman ${t.judul}`}>
      <button type="button" className="tt-tombol" aria-expanded={buka} onClick={() => setBuka(!buka)}>
        <span className="tt-judul">{t.judul}</span>
        <b>{cocok.label}</b>
        <span aria-hidden="true">{buka ? "▴" : "▾"}</span>
      </button>
      {buka && (
        <div className="tt-panel">
          {t.tabs.map((x) => <Link key={x.href} href={x.href} onClick={() => setBuka(false)} className={x.href === cocok!.href ? "on" : ""} aria-current={x.href === cocok!.href ? "page" : undefined}>{x.label}</Link>)}
          {pusat && <Link href={`/app/pusat?g=${t.slug}`} onClick={() => setBuka(false)} className="tt-semua">Lihat penjelasan tiap halaman</Link>}
        </div>
      )}
    </nav>
  );
}
