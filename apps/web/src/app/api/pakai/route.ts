import { staffRpc } from "@/lib/supabase/server";

/** Catat satu kali halaman dibuka (hanya bentuk alamat, tanpa identitas). Gagal diam-diam: tidak boleh mengganggu pemakaian. */
export async function POST(req: Request) {
  const { path } = (await req.json().catch(() => ({}))) as { path?: string };
  if (typeof path === "string") await staffRpc("page_usage_hit", { p_path: path }).catch(() => null);
  return new Response(null, { status: 204 });
}
