import { getMe, staffRpc } from "@/lib/supabase/server";
import { ambilTugas } from "@/lib/tugasSaya";

/** Jumlah tugas yang menunggu petugas, untuk lencana lonceng di header (dimuat setelah halaman tampil). */
export async function GET() {
  const me = (await getMe()).data;
  if (!me) return Response.json({ n: 0 }, { status: 401, headers: { "cache-control": "no-store" } });
  const [t, k] = await Promise.all([ambilTugas(me.role), staffRpc<{ belum: number }>("notif_saya")]);
  return Response.json({ n: t.reduce((a, x) => a + x.n, 0) + Number(k.data?.belum ?? 0), mendesak: t.some((x) => x.mendesak) }, { headers: { "cache-control": "no-store" } });
}
