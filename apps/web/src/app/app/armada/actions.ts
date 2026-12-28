"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim() || null;
const num = (fd: FormData, k: string) => { const s = str(fd, k); return s === null ? null : Number(s.replace(",", ".")); };

export async function simpanKendaraan(fd: FormData) {
  const kg = num(fd, "kg");
  const r = await staffRpc("armada_simpan", { p_id: str(fd, "id"), p_cabang: str(fd, "cabang"), p_plat: str(fd, "plat"), p_jenis: str(fd, "jenis"),
    p_kg: kg === null ? null : Math.round(kg), p_cbm: num(fd, "cbm"), p_status: str(fd, "status"),
    p_stnk: str(fd, "stnk"), p_kir: str(fd, "kir"), p_asuransi: str(fd, "asuransi"), p_servis: str(fd, "servis"), p_catatan: str(fd, "catatan") });
  revalidatePath("/app", "layout");
  redirect(`/app/armada?${r.error ? `e=${encodeURIComponent(r.error)}` : `ok=${encodeURIComponent("Data kendaraan disimpan.")}`}`);
}
