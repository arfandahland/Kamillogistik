"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { staffRpc } from "@/lib/supabase/server";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/** Driver mencatat data sekilas saat jemput (pengirim + foto). Kasir melengkapi berat, ukuran, tarif, dan rute. */
export async function catatDariDriver(fd: FormData) {
  const { error } = await staffRpc("driver_intake_create", { p_sender: str(fd, "pengirim"), p_phone: str(fd, "hp") || null, p_address: str(fd, "alamat") || null, p_note: str(fd, "catatan") || null, p_photo: str(fd, "foto") || null, p_receiver: str(fd, "penerima") || null, p_receiver_phone: str(fd, "hp_penerima") || null, p_receiver_address: str(fd, "alamat_penerima") || null, p_signature: str(fd, "ttd") || null });
  if (error) redirect(`/app/catat?e=${encodeURIComponent(error)}`);
  revalidatePath("/app/dari-driver"); revalidatePath("/app/catat");
  redirect(`/app/catat?ok=${encodeURIComponent("Terkirim ke Kasir. Kasir akan melengkapi data resinya.")}`);
}

export async function batalCatatanDriver(fd: FormData) {
  const id = str(fd, "id");
  if (/^[0-9a-f-]{36}$/i.test(id)) await staffRpc("driver_intake_set", { p_id: id, p_action: "BATAL" });
  revalidatePath("/app/dari-driver"); revalidatePath("/app");
  redirect("/app/dari-driver");
}
