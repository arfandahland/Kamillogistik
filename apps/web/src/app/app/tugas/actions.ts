"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

const UUID = /^[0-9a-f-]{36}$/i;
/** Driver mengambil tugas jemput (ambil=1) atau melepasnya kembali ke antrean cabang (ambil=0). */
export async function ambilJemputResi(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  const ambil = fd.get("ambil") !== "0";
  if (!UUID.test(id)) redirect("/app?e=" + encodeURIComponent("Tugas tidak valid."));
  const { error } = await staffRpc("driver_ambil_jemput", { p_id: id, p_ambil: ambil });
  revalidatePath("/app");
  if (error) redirect("/app?e=" + encodeURIComponent(error));
  redirect("/app?ok=" + encodeURIComponent(ambil ? "Tugas diambil. Silakan jemput barangnya." : "Tugas dilepas kembali ke antrean cabang."));
}
