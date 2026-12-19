import type { Metadata } from "next";
import UjiKamera from "@/components/UjiKamera";
import BackLink from "@/components/BackLink";
import { requireRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Uji ukur kamera" };
export const dynamic = "force-dynamic";

/** Prototipe uji: mengukur panjang, lebar, tinggi dari foto. Tidak menulis ke basis data. */
export default async function Page() {
  await requireRole(["HUB_MANAGER", "DEPO"]);
  return (
    <main className="wrap narrow section stack">
      <BackLink />
      <header className="pghead"><div><h1>Uji ukur kamera</h1><p className="muted">Prototipe untuk menguji seberapa tepat ukuran dari foto. Belum dipakai untuk menagih.</p></div></header>
      <UjiKamera />
    </main>
  );
}
