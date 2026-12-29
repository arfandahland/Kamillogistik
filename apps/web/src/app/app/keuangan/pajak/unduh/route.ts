import { staffRpc } from "@/lib/supabase/server";
import type { BarisJual } from "../jenis";
import { kurang, xmlCoretax } from "@/lib/coretax";

const KOLOM = ["Tanggal", "No invoice", "No resi", "No faktur pajak", "Nama pelanggan", "NPWP", "DPP", "PPN", "PPh 23", "Total", "Diterima setelah PPh 23", "Status"];
const tglOk = (v: string | null) => (/^\d{4}-\d{2}-\d{2}$/.test(v ?? "") ? v! : null);
// Sel yang diawali = + - @ diberi petik supaya tidak dijalankan sebagai rumus.
const aman = (s: string) => (/^[=+\-@\t]/.test(s) ? "'" + s : s);

/** Rekap penjualan untuk akuntan: Excel (angka sebagai angka) atau CSV. Hak akses dicek database. */
export async function GET(req: Request) {
  const u = new URL(req.url), dari = tglOk(u.searchParams.get("dari")), sampai = tglOk(u.searchParams.get("sampai"));
  if (!dari || !sampai) return new Response("Rentang tanggal tidak benar", { status: 400 });
  const r = await staffRpc<BarisJual[]>("pajak_penjualan", { p_dari: dari, p_sampai: sampai });
  if (r.error || !r.data) return new Response("Tidak diizinkan", { status: 403 });
  if (u.searchParams.get("f") === "xml") {
    const p = await staffRpc<{ npwp: string | null }>("pajak_penjual");
    if (!p.data?.npwp) return new Response("Isi dulu NPWP perusahaan di halaman Laporan pajak.", { status: 400 });
    if (!r.data.some((x) => !kurang(x))) return new Response("Tidak ada baris yang lengkap untuk dijadikan faktur pada periode ini.", { status: 400 });
    return new Response(xmlCoretax(p.data.npwp, r.data), { headers: { "content-type": "application/xml; charset=utf-8", "content-disposition": `attachment; filename="faktur-coretax-${dari}-sd-${sampai}.xml"`, "cache-control": "no-store" } });
  }
  const baris = r.data.map((x) => [x.tgl, x.invoiceNo ?? "", x.resiNo, x.faktur ?? "", x.pelanggan, x.npwp ?? "", x.dpp, x.ppn, x.pph23, x.total, x.total - x.pph23, x.lunas ? "Lunas" : "Belum lunas"]);
  const nama = `rekap-penjualan-${dari}-sd-${sampai}`;
  const kepala = (tipe: string, ext: string) => ({ "content-type": tipe, "content-disposition": `attachment; filename="${nama}.${ext}"`, "cache-control": "no-store" });
  if (u.searchParams.get("f") === "csv") {
    const csv = "\uFEFF" + [KOLOM, ...baris].map((b) => b.map((v) => `"${(typeof v === "string" ? aman(v) : String(v)).replace(/\r?\n/g, " ").replace(/"/g, '""')}"`).join(",")).join("\r\n");
    return new Response(csv, { headers: kepala("text/csv; charset=utf-8", "csv") });
  }
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet("Rekap penjualan");
  ws.addRow(KOLOM).font = { bold: true };
  baris.forEach((b) => ws.addRow(b.map((v) => (typeof v === "string" ? aman(v) : v))));
  ws.columns.forEach((c, i) => { c.width = i === 4 ? 28 : 18; if (i >= 6 && i <= 10) c.numFmt = "#,##0"; });
  const out = await wb.xlsx.writeBuffer();
  return new Response(out as BlobPart, { headers: kepala("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "xlsx") });
}
