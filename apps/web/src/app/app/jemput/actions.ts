"use server";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";



const UUID = /^[0-9a-f-]{36}$/i;
/** Driver melapor hasil tugas jemputnya: DIJEMPUT atau GAGAL (alasan wajib). */
export async function laporTugasJemput(id: string, aksi: "DIJEMPUT" | "GAGAL", catatan: string): Promise<{ ok: boolean; error?: string }> {
  if (!UUID.test(id) || !["DIJEMPUT", "GAGAL"].includes(aksi)) return { ok: false, error: "Data tidak valid." };
  const { error } = await staffRpc("staff_pickup_progress", { p_id: id, p_action: aksi, p_note: catatan.slice(0, 300) || null });
  if (error) return { ok: false, error };
  revalidatePath("/app/tugas"); revalidatePath("/app");
  return { ok: true };
}
