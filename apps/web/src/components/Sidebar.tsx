"use client";
import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";
import { isActive } from "@/lib/ui";

type Tab = { href: string; label: string; icon: string; badge?: number; also?: string[]; sec?: string };

/** Menu samping untuk layar lebar (komputer/tablet). Di HP diganti menu bawah. */
export default function Sidebar({ tabs, footer }: { tabs: Tab[]; footer: React.ReactNode }) {
  const path = usePathname();
  const [ringkas, setRingkas] = useState(false);
  useEffect(() => { try { if (localStorage.getItem("kml-side") === "1") setRingkas(true); } catch {} }, []);
  useEffect(() => {
    const el = document.querySelector(".appshell") as HTMLElement | null;
    if (el) { if (ringkas) el.setAttribute("data-ringkas", "1"); else el.removeAttribute("data-ringkas"); }
    try { localStorage.setItem("kml-side", ringkas ? "1" : "0"); } catch {}
  }, [ringkas]);
  return (
    <aside className="sidebar" aria-label="Menu utama">
      <Link href="/app" aria-label="Beranda aplikasi"><img className="logo" src="/logo-sm.webp" width="220" height="175" alt="Kamil Logistik" /></Link>
      <nav>
        {tabs.map((t, i) => (
          <Fragment key={t.href}>
          {t.sec && t.sec !== tabs[i - 1]?.sec && <p className="sn-sec">{t.sec}</p>}
          <Link href={t.href} title={t.label} className={`sn ${isActive(path, t.href, t.also) ? "on" : ""}`} aria-current={isActive(path, t.href, t.also) ? "page" : undefined}>
            <Icon name={t.icon} size={22} /> <span className="sn-t">{t.label}</span>
            {t.badge ? <span className="sbadge">{t.badge}</span> : null}
          </Link>
          </Fragment>
        ))}
      </nav>
      <button type="button" className="sn-ciut" onClick={() => setRingkas((v) => !v)} aria-pressed={ringkas} aria-label={ringkas ? "Lebarkan menu samping" : "Ciutkan menu samping"} title={ringkas ? "Lebarkan menu" : "Ciutkan menu"}>
        <Icon name={ringkas ? "right" : "left"} size={18} /> <span className="sn-t">Ciutkan menu</span>
      </button>
      {footer}
    </aside>
  );
}
