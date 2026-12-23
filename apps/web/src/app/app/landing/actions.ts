"use server";
import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/** Simpan (buat baru atau ubah) landing profil. Tautan tambahan dikirim sebagai baris "Judul | https://alamat". */
export async function simpanLanding(fd: FormData) {
  const id = s(fd, "id") || null;
  const tautan = s(fd, "tautan").split("\n").map((b) => b.trim()).filter(Boolean).map((b) => { const [label, ...u] = b.split("|"); return u.length ? { label: label!.trim(), url: u.join("|").trim() } : { label: "Tautan", url: label!.trim() }; });
  const sosial = Object.fromEntries(["instagram", "tiktok", "facebook", "youtube"].map((k) => [k, s(fd, `sos_${k}`)]));
  const foto = String(fd.get("foto") ?? "") || null;
  const r = await staffRpc<{ id: string; slug: string }>("landing_simpan", {
    p_id: id, p_slug: s(fd, "slug"), p_nama: s(fd, "nama"), p_jabatan: s(fd, "jabatan"), p_ringkasan: s(fd, "ringkasan"), p_bio: s(fd, "bio"),
    p_foto: foto, p_hapus_foto: fd.get("hapus_foto") === "on", p_sosial: sosial, p_tautan: tautan, p_aktif: fd.get("aktif") === "on",
  });
  if (r.error || !r.data) redirect(`/app/landing?${id ? `id=${id}&` : "baru=1&"}e=${encodeURIComponent(r.error ?? "Gagal menyimpan")}`);
  revalidatePath("/app/landing"); revalidateTag(`landing-${r.data!.slug}`);
  redirect(`/app/landing?id=${r.data!.id}&ok=${encodeURIComponent("Landing profil tersimpan. Tautan siap dibagikan.")}`);
}

export async function hapusLanding(fd: FormData) {
  const r = await staffRpc("landing_hapus", { p_id: s(fd, "id") });
  if (r.error) redirect(`/app/landing?e=${encodeURIComponent(r.error)}`);
  revalidatePath("/app/landing");
  redirect(`/app/landing?ok=${encodeURIComponent("Landing profil dihapus.")}`);
}
