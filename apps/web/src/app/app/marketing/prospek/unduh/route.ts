import { staffRpc } from "@/lib/supabase/server";
import { LABEL_STATUS, LABEL_SUMBER, type Prospek } from "@/lib/prospek";

const KOLOM = ["Tanggal dicatat", "Nama", "Nomor WhatsApp", "Kota", "Sumber", "Status", "Hubungi lagi", "Resi pertama", "Catatan"];
// Sel yang diawali = + - @ diberi petik supaya tidak dijalankan sebagai rumus.
const aman = (s: string) => (/^[=+\-@\t]/.test(s) ? "'" + s : s);

/** Unduh prospek milik Marketing yang sedang masuk (Excel atau CSV). Hak akses dicek database. */
export async function GET(req: Request) {
  const r = await staffRpc<Prospek[]>("prospek_list");
  if (r.error || !r.data) return new Response("Tidak diizinkan", { status: 403 });
  const baris = r.data.map((p) => [p.dibuat, p.nama, p.hp ?? "", p.kota ?? "", p.sumber ? LABEL_SUMBER[p.sumber] ?? p.sumber : "", LABEL_STATUS[p.status] ?? p.status, p.tindakLanjut ?? "", p.resiNo ?? "", p.catatan ?? ""].map(aman));
  const kepala = (tipe: string, ext: string) => ({ "content-type": tipe, "content-disposition": `attachment; filename="prospek.${ext}"`, "cache-control": "no-store" });
  if (new URL(req.url).searchParams.get("f") === "csv") {
    const csv = "\uFEFF" + [KOLOM, ...baris].map((b) => b.map((v) => `"${v.replace(/\r?\n/g, " ").replace(/"/g, '""')}"`).join(",")).join("\r\n");
    return new Response(csv, { headers: kepala("text/csv; charset=utf-8", "csv") });
  }
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet("Prospek");
  ws.addRow(KOLOM).font = { bold: true };
  baris.forEach((b) => ws.addRow(b));
  ws.columns.forEach((c, i) => { c.width = i === 1 || i === 8 ? 30 : 18; });
  const out = await wb.xlsx.writeBuffer();
  return new Response(out as BlobPart, { headers: kepala("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "xlsx") });
}
