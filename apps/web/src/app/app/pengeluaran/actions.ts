"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";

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
  go("ok", (await requireRole(["MITRA_POS", "FINANCE_CABANG", "SUPER_ADMIN"])).role === "FINANCE_CABANG" ? "Pengeluaran dikirim. Menunggu persetujuan Finance Pusat." : "Pengeluaran tercatat dan langsung terlihat oleh Finance Pusat.");
}

/** Pembatalan wajib beralasan; catatan tidak dihapus. */
export async function batalPengeluaran(fd: FormData) {
  const r = await staffRpc("pengeluaran_batal", { p_id: str(fd, "id"), p_alasan: str(fd, "alasan") });
  revalidatePath("/app/pengeluaran");
  if (r.error) go("e", r.error);
  go("ok", "Catatan pengeluaran dibatalkan.");
}

/** Finance Pusat menyetujui atau menolak pengajuan cabang; tolak wajib beralasan. */
export async function putuskanPengeluaran(fd: FormData) {
  const setuju = str(fd, "putusan") === "setuju";
  const r = await staffRpc("pengeluaran_putuskan", { p_id: str(fd, "id"), p_setuju: setuju, p_alasan: str(fd, "alasan") || null });
  revalidatePath("/app/pengeluaran");
  if (r.error) go("e", r.error);
  go("ok", setuju ? "Pengeluaran disetujui dan masuk hitungan." : "Pengeluaran ditolak; cabang melihat alasannya.");
}
