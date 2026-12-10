"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

/** Serahkan satu manifest ke PIC. PIC dipilih otomatis oleh sistem (jalur Kontainer/Curah di cabang yang sama). */
export async function serahkanManifest(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  const pic = String(fd.get("pic") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/app/operasi?e=" + encodeURIComponent("Manifest tidak valid."));
  const r = await staffRpc<{ picNama: string; kode: string }>("ops_serah_manifest", { p_manifest: id, p_pic: /^[0-9a-f-]{36}$/i.test(pic) ? pic : null });
  revalidatePath("/app/operasi");
  if (r.error || !r.data) redirect("/app/operasi?e=" + encodeURIComponent(r.error ?? "Gagal menyerahkan manifest."));
  redirect("/app/operasi?ok=" + encodeURIComponent(`Manifest ${r.data.kode} diserahkan ke ${r.data.picNama}.`));
}
