"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const go = (kind: "ok" | "e", msg: string): never => redirect(`/app/pengeluaran?${kind}=${encodeURIComponent(msg)}`);

/** Admin Keuangan Cabang mencatat satu pengeluaran cabang (opsional, kapan pun). */
export async function catatPengeluaran(fd: FormData) {
  const jumlah = Number(str(fd, "jumlah").replace(/\./g, "").replace(",", "."));
  if (!Number.isFinite(jumlah) || jumlah <= 0) go("e", "Isi jumlah pengeluaran dengan angka lebih dari nol.");
  const ppnTeks = str(fd, "ppn").replace(/\./g, "").replace(",", ".");
  const ppn = ppnTeks ? Math.round(Number(ppnTeks)) : 0;
  if (!Number.isFinite(ppn) || ppn < 0) go("e", "PPN diisi angka nol atau lebih, atau kosongkan.");
  const r = await staffRpc("pengeluaran_add", { p_tanggal: str(fd, "tanggal"), p_kategori: str(fd, "kategori"), p_jumlah: Math.round(jumlah), p_ket: str(fd, "ket") || null, p_periode: str(fd, "periode") || "HARIAN", p_foto: str(fd, "foto") || null,
    p_vendor: str(fd, "vendor") || null, p_no_nota: str(fd, "noNota") || null, p_cara_bayar: str(fd, "caraBayar") || null, p_ppn: ppn, p_acuan: str(fd, "acuan") || null });
  revalidatePath("/app/pengeluaran");
  if (r.error) go("e", r.error);
  go("ok", "Pengeluaran tercatat dan langsung terlihat oleh Finance Pusat.");
}

/** Pembatalan wajib beralasan; catatan tidak dihapus. */
export async function batalPengeluaran(fd: FormData) {
  const r = await staffRpc("pengeluaran_batal", { p_id: str(fd, "id"), p_alasan: str(fd, "alasan") });
  revalidatePath("/app/pengeluaran");
  if (r.error) go("e", r.error);
  go("ok", "Catatan pengeluaran dibatalkan.");
}
