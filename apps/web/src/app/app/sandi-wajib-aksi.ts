"use server";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

/** Mengembalikan teks galat; bila berhasil, pindah ke beranda. */
export async function simpanSandiWajib(_: string, fd: FormData): Promise<string> {
  const a = String(fd.get("baru") ?? ""), b = String(fd.get("ulang") ?? "");
  if (a.length < 8 || !/[A-Za-z]/.test(a) || !/[0-9]/.test(a)) return "Minimal 8 karakter dan harus ada huruf serta angka.";
  if (a !== b) return "Kedua isian tidak sama. Ketik ulang dengan teliti.";
  const sb = await supabaseServer();
  const { error } = await sb.auth.updateUser({ password: a });
  if (error) return "Belum bisa diganti. Pakai kata sandi lain yang berbeda dari yang sekarang dan lebih sulit ditebak.";
  redirect("/app");
}
