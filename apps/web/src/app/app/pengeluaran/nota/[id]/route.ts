import { staffRpc } from "@/lib/supabase/server";

/** Foto nota pengeluaran; hak lihat diperiksa di database. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = /^[0-9a-f-]{36}$/i.test(id) ? await staffRpc<string | null>("pengeluaran_foto", { p_id: id }) : null;
  const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(r?.data ?? "");
  if (!m) return new Response("Foto nota tidak tersedia.", { status: 404 });
  return new Response(Buffer.from(m[2]!, "base64"), { headers: { "Content-Type": m[1]!, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
