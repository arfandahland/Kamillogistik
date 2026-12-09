import type { ReactNode } from "react";

/** Kartu kaca baku Tema Malam Kamil. Warna dan sudut dari variabel CSS, bukan hex. */
export default function GlassCard({ children, as: T = "div", sempit = false, className = "" }: { children: ReactNode; as?: "div" | "section" | "article"; sempit?: boolean; className?: string }) {
  return <T className={`ui-glass${sempit ? " pad0" : ""} ${className}`.trim()}>{children}</T>;
}
