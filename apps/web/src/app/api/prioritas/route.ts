import { NextResponse } from "next/server";
import { staffRpc } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
type Item = { id: string; jenis: "BYPASS_PIC" | "TERTINGGAL" | "TEMPO_HABIS" | "TEMPO_DEKAT" | "KENDALA"; pesan: string; at: string; shipmentId: string | null };

/** Peringatan prioritas cabang saya (bypass PIC untuk Kasir, barang tertinggal untuk Kasir dan Kepala gudang, kendala untuk Kepala Cabang). Satu panggilan ringan; peran lain mendapat daftar kosong. */
export async function GET() {
  const r = await staffRpc<{ items: Item[] }>("prioritas_saya");
  return NextResponse.json({ items: r.data?.items ?? [] }, { headers: { "Cache-Control": "no-store" } });
}
