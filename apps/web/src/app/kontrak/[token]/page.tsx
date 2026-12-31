import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Kontrak, { type DataKontrak } from "@/components/kontrak/Kontrak";
import { rpcKontrak } from "./db";
import "./kontrak.css";

export const dynamic = "force-dynamic";
// Judul sengaja umum: pratinjau tautan di aplikasi pesan tidak boleh memuat nama atau nilai sewa.
export const metadata: Metadata = {
  title: { absolute: "Perjanjian Sewa" }, description: "Dokumen perjanjian pribadi.", robots: { index: false, follow: false }, referrer: "no-referrer",
  alternates: {}, openGraph: { title: "Perjanjian Sewa", description: "Dokumen perjanjian pribadi." }, twitter: { card: "summary" },
};

export default async function Halaman({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{32,80}$/.test(token)) notFound();
  const { data, error } = await rpcKontrak<DataKontrak>("public_kontrak_buka", { p_token: token });
  if (error) return <main className="kk kk-pesan"><h1>Dokumen belum bisa dimuat</h1><p>{error}</p><a className="kk-btn" href="">Coba lagi</a></main>;
  if (!data) notFound();
  return <Kontrak token={token} data={data} />;
}
