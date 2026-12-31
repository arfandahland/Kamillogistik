import { createClient } from "@supabase/supabase-js";

/** Kontrak dibuka tanpa akun: hak akses ditentukan oleh tautan rahasia, diperiksa di basis data. */
export async function rpcKontrak<T = unknown>(fn: string, args: Record<string, unknown>): Promise<{ data: T | null; error: string | null }> {
  const sb = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await sb.rpc(fn, args);
  if (!error) return { data: data as T, error: null };
  if (error.code !== "P0001") console.error("[kontrak]", fn, error.code, error.message);
  return { data: null, error: error.code === "P0001" ? error.message : "Ada gangguan koneksi. Coba lagi sebentar." };
}
