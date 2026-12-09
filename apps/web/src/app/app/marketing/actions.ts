"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

/** Super Admin menetapkan target omzet bulanan seorang marketing (kosong atau 0 menghapus target). */
export async function simpanTargetMarketing(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  const hasil = await staffRpc("marketing_set_target", { p_user: id, p_bulan: null, p_target: Math.round(Number(String(fd.get("target") ?? "").replace(/\D/g, "")) || 0) });
  revalidatePath("/app/marketing"); revalidatePath("/app/marketing/laporan");
  redirect(`/app/marketing?u=${encodeURIComponent(id)}&${hasil.error ? `e=${encodeURIComponent(hasil.error)}` : "ok=1"}`);
}
