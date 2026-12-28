import { staffRpc } from "@/lib/supabase/server";

// Tanpa foto: gambar tembus pandang, sehingga inisial nama di bawahnya tetap terlihat.
const KOSONG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = /^[0-9a-f-]{36}$/i.test(id) ? (await staffRpc<string>("foto_profil", { p_user: id })).data : null;
  const isi = data?.split(",")[1];
  return new Response(new Uint8Array(Buffer.from(isi ?? KOSONG, "base64")), { headers: { "Content-Type": isi ? "image/jpeg" : "image/png", "Cache-Control": "private, no-cache" } });
}
