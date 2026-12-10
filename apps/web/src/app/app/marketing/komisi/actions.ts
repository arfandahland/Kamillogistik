"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

export async function aturKomisi(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  const persen = Number(String(fd.get("persen") ?? "").replace(",", "."));
  const r = /^[0-9a-f-]{36}$/i.test(id) && Number.isFinite(persen) ? await staffRpc("komisi_aturan_set", { p_user: id, p_persen: persen }) : { error: "Isi persen komisi 0 sampai 100." };
  revalidatePath("/app/marketing/komisi");
  redirect("/app/marketing/komisi?" + (r.error ? "e=" : "ok=") + encodeURIComponent(r.error ?? "Komisi tersimpan."));
}
