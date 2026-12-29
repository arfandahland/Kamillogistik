"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function simpanTempo(fd: FormData) {
  const r = await staffRpc("keuangan_pelanggan_simpan", { p_id: str(fd, "id"), p_tempo: str(fd, "tempo") === "" ? null : Math.round(Number(str(fd, "tempo"))), p_mulai: str(fd, "mulai"), p_npwp: str(fd, "npwp"), p_pph23: fd.get("pph23") === "on" });
  if (!r.error && fd.has("alamat")) await staffRpc("keuangan_pelanggan_alamat", { p_id: str(fd, "id"), p_alamat: str(fd, "alamat") });
  revalidatePath("/app", "layout");
  redirect(`/app/keuangan/pelanggan?${r.error ? `e=${encodeURIComponent(r.error)}` : `ok=${encodeURIComponent("Data pelanggan disimpan.")}`}`);
}
