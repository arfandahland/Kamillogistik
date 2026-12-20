import { staffRpc } from "@/lib/supabase/server";

/** Foto lembar serah terima yang sudah ditandatangani (hanya petugas yang berhak). Tidak pernah publik. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Tidak ditemukan", { status: 404 });
  const r = await staffRpc<string | null>("pod_lembar_foto", { p_id: id });
  const m = r.data?.match(/^data:image\/jpeg;base64,(.+)$/);
  if (!m) return new Response("Tidak ditemukan", { status: 404 });
  return new Response(Buffer.from(m[1]!, "base64"), { headers: { "content-type": "image/jpeg", "cache-control": "private, no-store", "x-content-type-options": "nosniff" } });
}
