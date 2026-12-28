"use server";
import { revalidatePath } from "next/cache";
import { publicRpcResult } from "@/lib/publicRpc";

export type NilaiHasil = { ok: boolean; error?: string };
/** Penilaian setelah barang diterima. Harus menyebut 4 angka terakhir nomor HP di resi. */
export async function kirimNilai(fd: FormData): Promise<NilaiHasil> {
  const resi = String(fd.get("resi") ?? "").slice(0, 80);
  const r = await publicRpcResult<{ ok: boolean; pesan?: string }>("public_rate", { p_resi: resi, p_phone_tail: String(fd.get("hp") ?? "").slice(0, 12), p_stars: Number(fd.get("bintang")), p_comment: String(fd.get("komentar") ?? "").slice(0, 300) || null });
  if (r.error) return { ok: false, error: r.error };
  if (r.data && r.data.ok === false) return { ok: false, error: r.data.pesan ?? "Nomor HP tidak cocok dengan data resi." };
  revalidatePath(`/lacak/${resi}`);
  return { ok: true };
}

export type BuktiHasil = { foto?: string; error?: string };

/** Foto serah terima hanya dibuka setelah 4 angka terakhir nomor HP di resi cocok (dibatasi di database). */
export async function lihatBukti(_: BuktiHasil, fd: FormData): Promise<BuktiHasil> {
  const r = await publicRpcResult<{ ok: boolean; foto?: string | null; pesan?: string }>("public_bukti_terima", { p_resi: String(fd.get("resi") ?? "").slice(0, 80), p_phone_tail: String(fd.get("hp") ?? "").slice(0, 12) });
  if (r.error || !r.data?.ok) return { error: r.data?.pesan ?? r.error ?? "Belum bisa dibuka. Coba lagi." };
  return r.data.foto?.startsWith("data:image/") ? { foto: r.data.foto } : { error: "Foto serah terima tidak tersedia untuk resi ini." };
}
