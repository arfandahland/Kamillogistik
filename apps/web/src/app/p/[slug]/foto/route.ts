import { publicRpcCached } from "@/lib/publicRpc";

/** Foto profil (JPEG) untuk landing profil. Hanya profil aktif. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]{3,40}$/.test(slug)) return new Response("Tidak ditemukan", { status: 404 });
  const f = await publicRpcCached<string | null>("public_landing_foto", { p_slug: slug }, 60, `landing-${slug}`);
  const m = f?.match(/^data:image\/jpeg;base64,(.+)$/);
  if (!m) return new Response("Tidak ditemukan", { status: 404 });
  return new Response(Buffer.from(m[1]!, "base64"), { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=300", "x-content-type-options": "nosniff" } });
}
