"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

export async function simpanTarifKendaraan(fd: FormData) {
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  const angka = s("harga").replace(/\D/g, "");
  const ke = (k: "ok" | "e", v: string) => redirect(`/app/tarif-kendaraan?${k}=${encodeURIComponent(v)}`);
  if (!angka) ke("e", "Isi harga dalam angka (0 untuk menghentikan).");
  const { error } = await staffRpc("tarif_kendaraan_simpan", { p_kategori: s("kategori"), p_tipe: s("tipe"), p_asal: s("asal") || null, p_tujuan: s("tujuan") || null, p_harga: Number(angka), p_mulai: s("mulai") || null });
  if (error) ke("e", error);
  revalidatePath("/app/tarif-kendaraan");
  ke("ok", Number(angka) === 0 ? "Tarif dihentikan." : "Tarif disimpan.");
}
