"use server";
import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { beritahuMesinCari } from "@/lib/indexnow";
import { faqDari } from "@/lib/seoArtikel";

const UUID = /^[0-9a-f-]{36}$/i;
function segarkan() { revalidateTag("berita"); revalidatePath("/berita"); revalidatePath("/berita/rss.xml"); revalidatePath("/app/konten/artikel"); }

export type HasilArtikel = { error?: string };
/** Galat dikembalikan (bukan redirect) supaya tulisan yang sudah diketik tidak hilang. */
export async function simpanArtikel(_: HasilArtikel, fd: FormData): Promise<HasilArtikel> {
  await requireRole(["SUPER_ADMIN", "KONTEN"]);
  const id = String(fd.get("id") ?? ""), terbit = fd.get("aksi") === "terbit";
  const r = await staffRpc<{ slug: string }>("berita_simpan", { p_id: UUID.test(id) ? id : null, p_judul: String(fd.get("judul") ?? ""), p_ringkasan: String(fd.get("ringkasan") ?? ""),
    p_isi: String(fd.get("isi") ?? ""), p_foto: String(fd.get("foto") ?? "") || null, p_terbit: terbit,
    p_kata_kunci: String(fd.get("kata") ?? ""), p_judul_seo: String(fd.get("judulSeo") ?? ""), p_faq: faqDari(String(fd.get("faq") ?? "")) });
  if (r.error) return { error: r.error };
  segarkan();
  if (terbit && r.data) await beritahuMesinCari([`/berita/${r.data.slug}`, "/berita"]);
  redirect(`/app/konten/artikel?ok=${encodeURIComponent(terbit ? "Artikel sudah tayang." : "Artikel disimpan sebagai draf.")}`);
}

export async function hapusArtikel(fd: FormData) {
  await requireRole(["SUPER_ADMIN", "KONTEN"]);
  const id = String(fd.get("id") ?? "");
  const r = UUID.test(id) ? await staffRpc("berita_hapus", { p_id: id }) : { error: "Artikel tidak valid." };
  if (!r.error) segarkan();
  redirect(`/app/konten/artikel?${r.error ? "e=" + encodeURIComponent(r.error) : "ok=" + encodeURIComponent("Artikel dihapus.")}`);
}
