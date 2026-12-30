import type { Metadata } from "next";
import StaffShell from "@/components/StaffShell";
import AntreanOffline from "@/components/AntreanOffline";
import PrioritasBanner from "@/components/PrioritasBanner";
import { getMe, getPending, staffRpc } from "@/lib/supabase/server";
import { ToastProvider } from "@/components/Toast";
import FlashToast from "@/components/FlashToast";
import Sambutan from "@/components/Sambutan";
import { ROLE_LABEL } from "@kamil/core";
import { Suspense } from "react";
import PerluSelesai, { type Tertunda } from "@/components/PerluSelesai";
import SandiWajib from "@/components/SandiWajib";

export const metadata: Metadata = { title: "Aplikasi Petugas", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // Dijalankan serentak (bukan antre) supaya halaman petugas lebih cepat terbuka.
  const [wajib, me, pend, tt] = await Promise.all([staffRpc<boolean>("perlu_ganti_sandi"), getMe(), getPending(), staffRpc<Tertunda[]>("menu_tertunda")]);
  if (wajib.data === true) return <SandiWajib nama={me.data?.name ?? ""} />;
  const tertunda = Array.isArray(tt.data) ? [...tt.data] : [];
  if (me.data?.role === "MITRA_POS") {
    const dr = await staffRpc<{ counts: Record<string, number> }>("driver_intake_list", { p_status: "BARU" });
    const n = Number(dr.data?.counts?.BARU ?? 0);
    if (n > 0) tertunda.push({ href: "/app/dari-driver", n } as Tertunda);
  }
  // Gagal mengambil data petugas (gangguan) berbeda dengan akun yang belum didaftarkan.
  if (me.error) {
    return (
      <main className="wrap section"><div className="card">
        <h2>Data belum bisa dimuat</h2>
        <p className="muted">{me.error}</p>
        <a className="btn" href="">Muat ulang</a>
      </div></main>
    );
  }
  if (!me.data) {
    return (
      <main className="wrap section"><div className="card">
        <h2>Akun belum terdaftar</h2>
        <p className="muted">Email Anda berhasil masuk, tetapi belum didaftarkan sebagai petugas. Hubungi pemilik untuk didaftarkan.</p>
      </div></main>
    );
  }
  return <ToastProvider><Suspense fallback={null}><FlashToast /><Sambutan nama={me.data.name} peran={ROLE_LABEL[me.data.role] ?? me.data.role} /></Suspense><StaffShell me={me.data} pending={(pend.data ?? []).length} tertunda={tertunda}><PerluSelesai items={tertunda} /><PrioritasBanner aktif={["MITRA_POS", "HUB_MANAGER", "FINANCE", "OWNER", "SUPER_ADMIN", "KEPALA_CABANG"].includes(me.data.role)} />{children}<AntreanOffline /></StaffShell></ToastProvider>;
}
