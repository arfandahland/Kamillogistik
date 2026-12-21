import { staffRpc } from "@/lib/supabase/server";

/** Foto barang dari gudang (hanya petugas yang berhak melihat resinya). Tidak pernah publik. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Tidak ditemukan", { status: 404 });
  const r = await staffRpc<string | null>("foto_barang_ambil", { p_id: id });
  const m = r.data?.match(/^data:image\/jpeg;base64,(.+)$/);
  if (!m) return new Response("Tidak ditemukan", { status: 404 });
  return new Response(Buffer.from(m[1]!, "base64"), { headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=300", "x-content-type-options": "nosniff" } });
}
