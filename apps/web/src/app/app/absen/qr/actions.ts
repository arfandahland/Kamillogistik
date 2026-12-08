"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

/** Ganti QR absensi satu cabang: QR lama cabang itu langsung tidak berlaku. Dipakai bila QR tersebar ke orang yang salah. */
export async function gantiQr(fd: FormData) {
  const c = String(fd.get("cabang") ?? "");
  const r = await staffRpc("hr_qr_ganti", { p_branch: c });
  revalidatePath("/app/absen/qr");
  redirect(r.error ? `/app/absen/qr?c=${encodeURIComponent(c)}&e=${encodeURIComponent(r.error)}` : `/app/absen/qr?c=${encodeURIComponent(c)}&ok=${encodeURIComponent("QR baru dibuat. QR lama cabang ini sudah tidak berlaku, cetak dan pasang yang baru.")}`);
}
