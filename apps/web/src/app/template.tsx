"use client";
import { usePathname } from "next/navigation";

/** Dipasang ulang tiap pindah halaman. Aplikasi petugas muncul dengan gerak halus; halaman publik tampil langsung agar isi cepat terlihat. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className={usePathname().startsWith("/app") ? "page" : "page publik"}>{children}</div>;
}
