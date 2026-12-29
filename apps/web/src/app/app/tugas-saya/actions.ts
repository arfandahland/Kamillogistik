"use server";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

export async function tandaiKabarDibaca() {
  await staffRpc("notif_tandai_dibaca");
  revalidatePath("/app/tugas-saya");
}
