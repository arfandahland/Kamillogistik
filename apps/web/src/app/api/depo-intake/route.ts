import { NextResponse } from "next/server";
import { staffRpc } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/** Penerima antrean offline untuk catatan barang langsung ke depo (bypass PIC). Validasi sebenarnya tetap di database. */
export async function POST(req: Request) {
  const fd = await req.formData();
  const berat = s(fd, "berat") ? Number(s(fd, "berat").replace(",", ".")) : null;
  const { error } = await staffRpc("depo_intake_create", {
    p_sender: s(fd, "pengirim"), p_sender_phone: s(fd, "hpPengirim") || null, p_receiver: s(fd, "penerima") || null, p_receiver_phone: s(fd, "hpPenerima") || null,
    p_destination: s(fd, "tujuan") || null, p_item: s(fd, "barang"), p_qty: Number(s(fd, "qty")) || 1, p_weight: berat != null && Number.isFinite(berat) ? berat : null,
    p_container: s(fd, "kontainer") || null, p_note: s(fd, "catatan") || null, p_photo: s(fd, "foto") || null,
    p_batches: (() => { try { const a = JSON.parse(s(fd, "gelombang")); return Array.isArray(a) && a.length ? a : null; } catch { return null; } })(), p_company_code: s(fd, "kodePt") || null, p_hazmat: fd.get("berbahaya") === "true",
    p_volume: Number(s(fd, "volume").replace(",", ".")) || null, p_container_weight: Number(s(fd, "beratKontainer").replace(",", ".")) || null,
  });
  if (error) return NextResponse.json({ error }, { status: /belum masuk|izin/i.test(error) ? 401 : 422 });
  return NextResponse.json({ ok: true });
}
