export const JENIS_KENDARAAN = ["Motor", "Blind van", "Pickup", "Engkel", "CDD", "Fuso", "Wingbox", "Tronton", "Lainnya"];
export type SjRingkas = { id: string; nomor: string; driver: string; plat: string; jenis: string; status: "AKTIF" | "BATAL"; dibuatAt: string; manifest: number; diterima: number; tujuan: string | null };
export type SjDetail = { id: string; nomor: string; status: "AKTIF" | "BATAL"; alasanBatal: string | null; driver: string; plat: string; jenis: string; catatan: string | null; cabang: string; dibuatOleh: string | null; dibuatAt: string;
  manifest: { id: string; kode: string; status: string; tujuan: string | null; pic: string | null; milikSaya: boolean; diterimaAt: string | null; diterima: boolean; resi: { resiNo: string; penerima: string; koli: number; kg: number }[] }[] };
/** Nomor Surat Jalan Driver dari QR atau ketikan, mis. SJD-JKT-261228-01. */
export const isSjDriver = (k: string) => /^SJD-[A-Z]{3}-\d{6}-\d{2,3}$/.test(k);
