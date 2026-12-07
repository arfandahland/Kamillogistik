"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Topik = { slug: string; judul: string; tabs: { href: string; label: string }[] };

/** Strip tab di atas halaman Pemilik/Super Admin: satu topik (Operasi, Uang, Orang, Mitra, Harga, Sistem) berisi tab halaman di dalamnya. Hanya navigasi; halaman tujuan tidak berubah. */
export default function TabTopik({ topik, pusat = true }: { topik: Topik[]; pusat?: boolean }) {
  const path = usePathname();
  let cocok: { t: Topik; href: string } | null = null;
  for (const t of topik) for (const x of t.tabs) {
    if (path === x.href || path.startsWith(x.href + "/")) { if (!cocok || x.href.length > cocok.href.length) cocok = { t, href: x.href }; }
  }
  if (!cocok) return null;
  const t = cocok.t;
  if (t.tabs.length < 2) return null;
  return (
    <nav className={`wrap tab-topik ${path === cocok.href ? "induk" : ""}`} aria-label={`Halaman ${t.judul}`}>
      {pusat ? <Link href={`/app/pusat?g=${t.slug}`} className="tt-judul">{t.judul}</Link> : <span className="tt-judul">{t.judul}</span>}
      <div className="dp-chips">
        {t.tabs.map((x) => <Link key={x.href} href={x.href} className={`dp-chip ${x.href === cocok!.href ? "on" : ""}`} aria-current={x.href === cocok!.href ? "page" : undefined}>{x.label}</Link>)}
      </div>
    </nav>
  );
}
