"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";
import type { Config } from "@/lib/landing";

export type Muatan = {
  id: string | null; slug: string; nama: string; jabatan: string; ringkasan: string; bio: string;
  foto: string | null; hapusFoto: boolean; logo: string | null; hapusLogo: boolean;
  sosial: Record<string, string>; tautan: { label: string; url: string }[]; config: Config; aktif: boolean;
};
export type Hasil = { ok: boolean; error?: string; id?: string; slug?: string };

/** Simpan profil (konfigurasi). Dikembalikan sebagai objek supaya editor menampilkan toast tanpa memuat ulang halaman. */
export async function simpanProfil(m: Muatan): Promise<Hasil> {
  const r = await staffRpc<{ id: string; slug: string }>("landing_simpan", {
    p_id: m.id, p_slug: m.slug, p_nama: m.nama, p_jabatan: m.jabatan, p_ringkasan: m.ringkasan, p_bio: m.bio,
    p_foto: m.foto, p_hapus_foto: m.hapusFoto, p_logo: m.logo, p_hapus_logo: m.hapusLogo,
    p_sosial: m.sosial, p_tautan: m.tautan, p_config: m.config, p_aktif: m.aktif,
  });
  if (r.error || !r.data) return { ok: false, error: r.error ?? "Gagal menyimpan" };
  revalidatePath("/app/branding"); revalidateTag(`landing-${r.data.slug}`);
  if (m.slug !== r.data.slug) revalidateTag(`landing-${m.slug}`);
  return { ok: true, id: r.data.id, slug: r.data.slug };
}

export async function hapusProfil(id: string): Promise<Hasil> {
  const r = await staffRpc("landing_hapus", { p_id: id });
  if (r.error) return { ok: false, error: r.error };
  revalidatePath("/app/branding");
  return { ok: true };
}
