import { handleQuote } from "@kamil/core";
import { repo } from "@/lib/repo";
import { muatDaftarHarga } from "@/lib/daftarHargaDb";
export async function POST(req: Request) {
  // Permintaan kalkulator selalu kecil; tolak badan besar sebelum diurai (menutup celah kehabisan memori di pemeriksa masukan).
  const teks = await req.text().catch(() => "");
  if (teks.length > 20_000) return Response.json({ error: "Permintaan terlalu besar." }, { status: 413 });
  let body: unknown = null;
  try { body = JSON.parse(teks); } catch { /* ditolak pemeriksa masukan di bawah */ }
  await muatDaftarHarga();
  const r = await handleQuote(repo, body);
  return Response.json(r.body, { status: r.status });
}
