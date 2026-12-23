import { publicRpcCached } from "@/lib/publicRpc";

/** Logo unggahan untuk landing profil (PNG, JPEG, atau WebP). Hanya profil aktif. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]{3,40}$/.test(slug)) return new Response("Tidak ditemukan", { status: 404 });
  const f = await publicRpcCached<string | null>("public_landing_logo", { p_slug: slug }, 60, `landing-${slug}`);
  const m = f?.match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/);
  if (!m) return new Response("Tidak ditemukan", { status: 404 });
  return new Response(Buffer.from(m[2]!, "base64"), { headers: { "content-type": m[1]!, "cache-control": "public, max-age=300", "x-content-type-options": "nosniff" } });
}
