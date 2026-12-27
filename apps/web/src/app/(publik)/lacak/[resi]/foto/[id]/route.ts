import { publicRpc } from "@/lib/publicRpc";

/** Foto barang yang sudah ditandai petugas "boleh dilihat pelanggan". Tidak disimpan cache, supaya yang disembunyikan langsung hilang. */
export async function GET(_: Request, { params }: { params: Promise<{ resi: string; id: string }> }) {
  const { resi, id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Tidak ditemukan", { status: 404 });
  const data = await publicRpc<string | null>("public_foto_barang", { p_resi: decodeURIComponent(resi), p_id: id });
  const m = typeof data === "string" ? data.match(/^data:image\/jpeg;base64,(.+)$/) : null;
  if (!m) return new Response("Tidak ditemukan", { status: 404 });
  return new Response(Buffer.from(m[1]!, "base64"), { headers: { "content-type": "image/jpeg", "cache-control": "private, no-store", "x-content-type-options": "nosniff", "x-robots-tag": "noindex" } });
}
