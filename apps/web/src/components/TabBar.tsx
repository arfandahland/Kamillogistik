"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import BottomSheet from "./ui/BottomSheet";
import Icon from "./Icon";
import { isActive } from "@/lib/ui";

type Tab = { href: string; label: string; icon: string; badge?: number; featured?: boolean; also?: string[]; grup?: string; sec?: string; match?: (p: string) => boolean };

type Laci = { items: Tab[]; kaki?: React.ReactNode };

function IsiTab({ tabs, variant, g, laci }: { tabs: Tab[]; variant: "app" | "pub"; g: string | null; laci?: Laci }) {
  const path = usePathname();
  const active = (t: Tab) => (t.grup ? (path === "/app/pusat" && (g ?? "") === t.grup) || isActive(path, "/app/pusat?g", t.also) : isActive(path, t.href, t.also));
  const nav = useRef<HTMLElement>(null);
  // Tab bawah yang banyak digeser mendatar; pastikan tab yang sedang aktif selalu terlihat.
  useEffect(() => { nav.current?.querySelector<HTMLElement>(".tab.on")?.scrollIntoView({ inline: "center", block: "nearest" }); }, [path]);
  const [buka, setBuka] = useState(false);
  useEffect(() => { setBuka(false); }, [path, g]);
  const diLaci = !!laci && !tabs.some(active) && laci.items.some(active);
  const nLaci = laci?.items.reduce((a, t) => a + (t.badge ?? 0), 0) ?? 0;
  const kelompok = laci ? [...new Set(laci.items.map((t) => t.sec ?? "Menu"))] : [];
  return (
    <>
    <nav ref={nav} className={`tabbar ${variant} ${tabs.length > 5 ? "many" : ""} ${tabs.length > 7 ? "scroll" : ""}`} aria-label="Menu utama">
      {tabs.map((t) => (
        <Link key={t.href} href={t.href} prefetch className={`tab ${active(t) ? "on" : ""} ${t.featured ? "featured" : ""}`} aria-current={active(t) ? "page" : undefined}>
          <span className="ti"><Icon name={t.icon} size={22} /></span>
          {t.label}
          {t.badge ? <span className="dotbadge" aria-label={`${t.badge} menunggu`}>{t.badge}</span> : null}
        </Link>
      ))}
      {laci && (
        <button type="button" className={`tab ${diLaci || buka ? "on" : ""}`} aria-haspopup="dialog" aria-expanded={buka} onClick={() => setBuka(true)}>
          <span className="ti"><Icon name="grid" size={22} /></span>
          Lainnya
          {nLaci ? <span className="dotbadge" aria-label={`${nLaci} menunggu`}>{nLaci}</span> : null}
        </button>
      )}
    </nav>
    {laci && (
      <BottomSheet open={buka} onClose={() => setBuka(false)} judul="Lainnya">
        <div className="laci">
          {kelompok.map((k) => (
            <section key={k} aria-label={k}>
              <h3>{k}</h3>
              <div className="laci-kisi">
                {laci.items.filter((t) => (t.sec ?? "Menu") === k).map((t) => (
                  <Link key={t.href} href={t.href} className={active(t) ? "on" : ""} onClick={() => setBuka(false)}>
                    <span className="laci-ik"><Icon name={t.icon} size={22} /></span>
                    {t.label}
                    {t.badge ? <span className="dotbadge" aria-label={`${t.badge} menunggu`}>{t.badge}</span> : null}
                  </Link>
                ))}
              </div>
            </section>
          ))}
          {laci.kaki}
        </div>
      </BottomSheet>
    )}
    </>
  );
}

/** Kelompok aktif dibaca dari ?g=. Dipisah agar halaman publik yang dirender statis tidak ikut menunggu. */
function DenganParam({ tabs, variant, laci }: { tabs: Tab[]; variant: "app" | "pub"; laci?: Laci }) {
  return <IsiTab tabs={tabs} variant={variant} laci={laci} g={useSearchParams().get("g")} />;
}

export default function TabBar({ tabs, variant = "app", laci }: { tabs: Tab[]; variant?: "app" | "pub"; laci?: Laci }) {
  if (![...tabs, ...(laci?.items ?? [])].some((t) => t.grup)) return <IsiTab tabs={tabs} variant={variant} g={null} laci={laci} />;
  return <Suspense fallback={<IsiTab tabs={tabs} variant={variant} g={null} laci={laci} />}><DenganParam tabs={tabs} variant={variant} laci={laci} /></Suspense>;
}
