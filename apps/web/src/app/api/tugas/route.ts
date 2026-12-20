import { getMe } from "@/lib/supabase/server";
import { ambilTugas } from "@/lib/tugasSaya";

/** Jumlah tugas yang menunggu petugas, untuk lencana lonceng di header (dimuat setelah halaman tampil). */
export async function GET() {
  const me = (await getMe()).data;
  if (!me) return Response.json({ n: 0 }, { status: 401, headers: { "cache-control": "no-store" } });
  const t = await ambilTugas(me.role);
  return Response.json({ n: t.reduce((a, x) => a + x.n, 0), mendesak: t.some((x) => x.mendesak) }, { headers: { "cache-control": "no-store" } });
}
