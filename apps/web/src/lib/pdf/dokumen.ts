import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

/** Kerangka PDF: dokumen A4 dengan kop, baris isi, dan tabel sederhana. Logika isi tiap dokumen menyusul. */
type Baris = [label: string, nilai: string];
async function mulai(judul: string, subjudul?: string) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const f = await pdf.embedFont(StandardFonts.Helvetica), fb = await pdf.embedFont(StandardFonts.HelveticaBold);
  page.drawText("Kamil Logistik Express", { x: 40, y: 800, size: 11, font: fb, color: rgb(0.05, 0.32, 0.27) });
  page.drawText(judul, { x: 40, y: 774, size: 18, font: fb });
  if (subjudul) page.drawText(subjudul, { x: 40, y: 756, size: 10, font: f, color: rgb(0.35, 0.35, 0.35) });
  return { pdf, page, f, fb, y: 726 };
}
async function isi(judul: string, subjudul: string | undefined, baris: Baris[], catatan?: string): Promise<Uint8Array> {
  const c = await mulai(judul, subjudul);
  let y = c.y;
  for (const [l, v] of baris) {
    c.page.drawText(l, { x: 40, y, size: 10, font: c.f, color: rgb(0.35, 0.35, 0.35) });
    c.page.drawText(v.slice(0, 80), { x: 190, y, size: 11, font: c.fb });
    y -= 20;
  }
  if (catatan) c.page.drawText(catatan.slice(0, 110), { x: 40, y: y - 10, size: 10, font: c.f });
  return c.pdf.save();
}

export type DataInvoice = { noInvoice: string; pelanggan: string; tanggal: string; jatuhTempo: string; total: string; resi: string[] };
export const pdfInvoiceCorporate = (d: DataInvoice) => isi("Invoice Corporate", d.noInvoice, [
  ["Pelanggan", d.pelanggan], ["Tanggal", d.tanggal], ["Jatuh tempo", d.jatuhTempo], ["Jumlah resi", String(d.resi.length)], ["Total tagihan", d.total],
], d.resi.slice(0, 6).join(", "));

export type DataBeritaAcara = { noResi: string; manifest: string; tanggal: string; petugas: string; uraian: string };
export const pdfBeritaAcaraTertinggal = (d: DataBeritaAcara) => isi("Berita Acara Barang Tertinggal", d.noResi, [
  ["Manifest", d.manifest], ["Tanggal", d.tanggal], ["Petugas", d.petugas], ["Uraian", d.uraian],
]);

export type DataSuratJalan = { noResi: string; pengirim: string; penerima: string; alamat: string; koli: number; beratKg: number };
export const pdfSuratJalanCadangan = (d: DataSuratJalan) => isi("Surat Jalan Cadangan", d.noResi, [
  ["Pengirim", d.pengirim], ["Penerima", d.penerima], ["Alamat", d.alamat], ["Jumlah koli", String(d.koli)], ["Berat (kg)", String(d.beratKg)],
]);
