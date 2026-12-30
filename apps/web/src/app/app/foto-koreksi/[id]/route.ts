import { staffRpc } from "@/lib/supabase/server";

/** Foto bukti pengajuan koreksi jumlah koli (hak lihat diperiksa di database). */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = /^[0-9a-f-]{36}$/i.test(id) ? (await staffRpc<string>("koli_koreksi_foto", { p_kid: id })).data : null;
  const isi = data?.split(",")[1];
  if (!isi) return new Response("Foto tidak ditemukan.", { status: 404 });
  return new Response(new Uint8Array(Buffer.from(isi, "base64")), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, no-cache" } });
}
