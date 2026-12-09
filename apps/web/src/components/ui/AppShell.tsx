import type { ReactNode } from "react";
import { ROLE_MENUS } from "@/lib/roleMenus";

/**
 * Pembungkus halaman /app: menerapkan Tema Malam Kamil lewat kelas `theme-kamil-night` dan menandai peran.
 * Cangkang navigasi (menu bawah, bilah samping, header) sudah dipasang sekali oleh app/app/layout.tsx lewat StaffShell,
 * jadi AppShell tidak menggandakannya; ia memastikan token tema berlaku di dalam halaman.
 */
export default function AppShell({ role, children }: { role: string; children: ReactNode }) {
  return <div className="theme-kamil-night" data-role={role} data-menu={(ROLE_MENUS[role] ?? []).join(",")}>{children}</div>;
}
