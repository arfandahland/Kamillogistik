import { NextResponse } from "next/server";
import { staffRpc } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
const num = (v: FormDataEntryValue | null) => { const n = Number(v); return v !== null && String(v) !== "" && Number.isFinite(n) ? n : null; };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Penerima antrean offline untuk bukti terima (POD). Idempotent lewat event_id: kirim ulang tidak membuat catatan ganda. */
export async function POST(req: Request) {
  const fd = await req.formData();
  const eventId = String(fd.get("event_id") ?? "");
  const id = String(fd.get("id") ?? "");
  if (!UUID.test(eventId) || !UUID.test(id)) return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  const { error } = await staffRpc("record_pod", {
    p_id: id, p_receiver: String(fd.get("penerima") ?? ""), p_photo: String(fd.get("foto") ?? ""), p_signature: String(fd.get("ttd") ?? ""),
    p_lat: num(fd.get("lat")), p_lng: num(fd.get("lng")), p_client_event_id: eventId,
    p_condition: String(fd.get("kondisi") ?? ""), p_condition_note: String(fd.get("kondisi_cat") ?? "") || null, p_paper: fd.get("kertas") === "on",
  });
  if (error) return NextResponse.json({ error }, { status: /belum masuk|izin/i.test(error) ? 401 : 422 });
  return NextResponse.json({ ok: true });
}
