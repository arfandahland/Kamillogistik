"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { staffRpc } from "@/lib/supabase/server";

export async function siapkanWa() {
  const r = await staffRpc<{ status: number; tagih: number }>("wa_siapkan");
  if (r.error) redirect(`/app/wa?e=${encodeURIComponent(r.error)}`);
  revalidatePath("/app/wa");
  redirect(`/app/wa?ok=${encodeURIComponent(`Disiapkan ${r.data!.status} kabar status dan ${r.data!.tagih} pengingat bayar.`)}`);
}
export async function tandaiWa(fd: FormData) {
  const id = String(fd.get("id") ?? ""), status = String(fd.get("status") ?? "");
  const r = await staffRpc("wa_tandai", { p_id: id, p_status: status });
  if (r.error) redirect(`/app/wa?e=${encodeURIComponent(r.error)}`);
  revalidatePath("/app/wa");
  redirect("/app/wa");
}
