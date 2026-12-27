import { NextResponse } from "next/server";
import { staffRpc } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Penerima antrean offline untuk pindai bongkar. Aman dikirim ulang: pencocokan barang bersifat idempoten di database. */
export async function POST(req: Request) {
  const fd = await req.formData();
  const id = String(fd.get("id") ?? "");
  const kode = String(fd.get("kode") ?? "").trim();
  if (!UUID.test(id) || !kode || kode.length > 80) return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  // Resi berisi banyak koli dikirim bersama jumlah hasil hitungan.
  const qty = String(fd.get("qty") ?? "");
  const { error } = /^\d{1,5}$/.test(qty)
    ? await staffRpc("manifest_unload_resi", { p_id: id, p_code: kode, p_qty: Number(qty) })
    : await staffRpc("manifest_scan_unload", { p_id: id, p_code: kode });
  if (error) return NextResponse.json({ error }, { status: /belum masuk|izin/i.test(error) ? 401 : 422 });
  return NextResponse.json({ ok: true });
}
