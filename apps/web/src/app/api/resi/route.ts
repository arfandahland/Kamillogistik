import { NextResponse } from "next/server";
import { getMe } from "@/lib/supabase/server";
import { simpanResi } from "@/lib/simpanResi";

export const dynamic = "force-dynamic";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Penerima resi yang disimpan di HP saat sinyal mati. Kiriman ulang dengan `ref` sama tidak membuat resi ganda. */
export async function POST(req: Request) {
  const fd = await req.formData();
  const me = (await getMe()).data;
  if (!me) return NextResponse.json({ error: "Sesi berakhir." }, { status: 401 });
  if (me.role !== "MITRA_POS" && me.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Hanya Kasir yang membuat resi." }, { status: 403 });
  if (String(fd.get("pembuat") ?? "") !== me.userId) return NextResponse.json({ error: "Resi ini dicatat akun lain. Masuk dengan akun tersebut lalu kirim ulang." }, { status: 422 });
  if (!UUID.test(String(fd.get("ref") ?? ""))) return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  const h = await simpanResi(fd);
  if (h.error !== undefined) return NextResponse.json({ error: h.error }, { status: 422 });
  return NextResponse.json({ ok: true });
}
