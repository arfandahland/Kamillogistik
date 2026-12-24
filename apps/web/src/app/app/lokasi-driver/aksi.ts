"use server";
import { staffRpc } from "@/lib/supabase/server";

/** Mengembalikan teks galat, atau null bila berhasil. */
export async function kirimLokasi(lat: number, lng: number, akurasi: number): Promise<string | null> {
  const r = await staffRpc("driver_ping", { p_lat: lat, p_lng: lng, p_akurasi: Number.isFinite(akurasi) ? akurasi : null });
  return r.error ?? null;
}
