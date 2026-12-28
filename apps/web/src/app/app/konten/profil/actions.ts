"use server";
import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";

export async function simpanIsiProfil(fd: FormData) {
  await requireRole(["SUPER_ADMIN", "KONTEN"]);
  const id = String(fd.get("id") ?? "");
  const teks = (k: string) => String(fd.get(k) ?? "");
  const label = fd.getAll("label").map(String), url = fd.getAll("url").map(String);
  const foto = teks("foto");
  const r = /^[0-9a-f-]{36}$/i.test(id) ? await staffRpc<{ slug: string }>("konten_profil_simpan", {
    p_id: id, p_ringkasan: teks("ringkasan"), p_bio: teks("bio"),
    p_sosial: Object.fromEntries(["instagram", "tiktok", "facebook", "youtube"].map((k) => [k, teks(k)])),
    p_tautan: url.map((u, i) => ({ label: label[i] ?? "", url: u })), p_foto: foto || null,
  }) : { error: "Profil tidak valid.", data: null };
  if (r.data) { revalidateTag(`landing-${r.data.slug}`); revalidatePath("/app/konten/profil"); }
  redirect(`/app/konten/profil?id=${encodeURIComponent(id)}&${r.error ? "e=" + encodeURIComponent(r.error) : "ok=" + encodeURIComponent("Profil web diperbarui.")}`);
}
