import { handleQuote } from "@kamil/core";
import { repo } from "@/lib/repo";
import { muatDaftarHarga } from "@/lib/daftarHargaDb";
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  await muatDaftarHarga();
  const r = await handleQuote(repo, body);
  return Response.json(r.body, { status: r.status });
}
