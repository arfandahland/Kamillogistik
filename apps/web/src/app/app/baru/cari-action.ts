"use server";
import { staffRpc } from "@/lib/supabase/server";

export type Langganan = { nama: string; hp: string | null; resi: number; penerima: string | null; hpPenerima: string | null; marketingId?: string | null };

/** Pelanggan langganan cabang Kasir yang cocok dengan ketikan (nama atau nomor HP). Hanya cabang Kasir sendiri. */
export async function cariLangganan(q: string): Promise<Langganan[]> {
  const t = String(q ?? "").trim().slice(0, 40);
  if (t.length < 2) return [];
  const r = await staffRpc<Langganan[]>("kasir_pelanggan_cari", { p_q: t });
  return r.data ?? [];
}
