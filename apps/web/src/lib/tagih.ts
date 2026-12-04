import { tanggal } from "@/lib/brand";

export type Skema = { dueDate: string | null; billingRule?: string | null; tempoDays?: number | null; hardcopyAt?: string | null };

/** Teks jatuh tempo: retail lunas sebelum barang diantar; rekanan baru punya tanggal setelah hard copy diterima customer. */
export function teksJatuhTempo(i: Skema): string {
  if (i.dueDate) return tanggal(i.dueDate);
  if (i.billingRule === "SEBELUM_DOORING") return "Lunas sebelum barang diantar";
  if (i.billingRule === "TEMPO") return `Tempo ${i.tempoDays ?? 14} hari sejak hard copy diterima`;
  return "Menunggu hard copy diterima";
}

export const SKEMA_NAMA: Record<string, string> = { SEBELUM_DOORING: "Retail: bayar sebelum barang diantar", TEMPO: "Rekanan: tempo setelah hard copy diterima" };

/** Teks pengingat pembayaran lewat WhatsApp: ramah bila belum jatuh tempo, tegas tapi sopan bila sudah lewat. */
export function teksPengingat(i: { sender: string; invoiceNo: string; resiNo: string; outstanding: number; status: string } & Skema, rupiahFn: (n: number) => string, tautan: string): string {
  const sisa = rupiahFn(i.outstanding);
  const awal = `Halo ${i.sender}, `;
  const akhir = ` Detail dan cetak invoice: ${tautan}`;
  if (i.status === "OVERDUE") return `${awal}kami mengingatkan invoice ${i.invoiceNo} (resi ${i.resiNo}) sudah lewat jatuh tempo ${i.dueDate ? `(${tanggal(i.dueDate)})` : ""}, sisa tagihan ${sisa}. Mohon dibantu pembayarannya. Jika sudah transfer, kirim bukti bayarnya ke sini ya.${akhir}`;
  return `${awal}kami mengingatkan invoice ${i.invoiceNo} (resi ${i.resiNo}) sebesar ${sisa} belum kami terima pembayarannya. ${teksJatuhTempo(i)}.${akhir}`;
}
