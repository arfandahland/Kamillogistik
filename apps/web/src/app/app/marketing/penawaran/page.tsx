import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import PenawaranWA from "@/components/PenawaranWA";
import { requireRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Kalkulator dan Penawaran" };

/** Marketing: hitung ongkir di kalkulator, lalu kirim penawaran ke calon pelanggan lewat WhatsApp. */
export default async function Penawaran() {
  await requireRole(["MARKETING"]);
  const situs = process.env.SITE_URL ?? "https://kamillogistik.com";
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <div className="pghead"><div><h1>Kalkulator dan penawaran</h1><p className="muted">Hitung perkiraan ongkos, lalu kirim penawaran ke pelanggan lewat WhatsApp.</p></div></div>
      <Link href="/ongkir" className="btn" target="_blank" rel="noopener noreferrer"><Icon name="calc" size={18} /> Buka kalkulator ongkir</Link>
      <PenawaranWA situs={situs.replace(/\/$/, "")} />
    </main>
  );
}
