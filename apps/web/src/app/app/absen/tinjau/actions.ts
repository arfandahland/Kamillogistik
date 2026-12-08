"use server";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

export type FotoBanding = { ok: boolean; pesan?: string; nama?: string; kode?: string; masuk?: string | null; pulang?: string | null; acuan?: string | null; acuanStatus?: string };
export type HasilTinjau = { ok: boolean; pesan: string };

/** Foto absen berdampingan dengan foto acuan wajah. Diambil saat dibuka supaya daftar tetap ringan. */
export async function fotoBanding(absenId: string): Promise<FotoBanding> {
  const r = await staffRpc<FotoBanding>("hr_absen_foto_banding", { p_absen: absenId });
  return r.error || !r.data ? { ok: false, pesan: r.error ?? "Foto belum bisa dibuka." } : { ...r.data, ok: true };
}

/** HRD menyetujui atau menolak absen yang ditandai. Menyetujui boleh sekaligus menjadikan foto itu acuan wajah. */
export async function putuskanTinjau(_p: HasilTinjau | null, fd: FormData): Promise<HasilTinjau> {
  const hasil = String(fd.get("hasil") ?? "");
  const r = await staffRpc("hr_absen_tinjau", { p_absen: String(fd.get("id") ?? ""), p_hasil: hasil, p_catatan: String(fd.get("catatan") ?? "").trim() || null, p_acuan: fd.get("acuan") === "1" });
  if (r.error) return { ok: false, pesan: r.error };
  revalidatePath("/app/absen/tinjau"); revalidatePath("/app/karyawan");
  return { ok: true, pesan: hasil === "SETUJU" ? "Absen disetujui." : "Absen ditolak. Gunakan Koreksi absen bila jam perlu diperbaiki." };
}

export async function resetWajah(fd: FormData) {
  await staffRpc("hr_wajah_reset", { p_emp: String(fd.get("id") ?? "") });
  revalidatePath("/app/absen/tinjau"); revalidatePath("/app/karyawan");
}
