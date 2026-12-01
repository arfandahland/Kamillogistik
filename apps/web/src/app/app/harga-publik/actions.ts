"use server";
import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const int = (fd: FormData, k: string) => Number(str(fd, k).replace(/[^\d]/g, "")) || 0;
const back = (asal: string, kind: "e" | "ok", msg: string): never => redirect(`/app/harga-publik?asal=${encodeURIComponent(asal)}&${kind}=${encodeURIComponent(msg)}`);
const segarkan = () => { revalidateTag("daftar-harga"); revalidatePath("/ongkir"); revalidatePath("/app/harga-publik"); };

/** Ubah tarif, minimal, estimasi, atau status tampil satu baris daftar harga publik. */
export async function simpanHarga(fd: FormData) {
  const asal = str(fd, "asal") || "JKT";
  const r = await staffRpc("price_list_save", { p_id: str(fd, "id"), p_rate: int(fd, "rate"), p_min_kg: int(fd, "min"), p_eta: str(fd, "eta"), p_active: fd.get("active") === "on" });
  segarkan();
  if (r.error) back(asal, "e", r.error);
  back(asal, "ok", `${str(fd, "kota")}: harga disimpan dan langsung tampil di halaman Hitung ongkir.`);
}

/** Tambah kota tujuan baru ke daftar harga publik. */
export async function tambahHarga(fd: FormData) {
  const asal = str(fd, "asal") || "JKT";
  const r = await staffRpc("price_list_add", { p_origin: asal, p_region: str(fd, "wilayah"), p_city: str(fd, "kota"), p_rate: int(fd, "rate"), p_min_kg: int(fd, "min"), p_eta: str(fd, "eta") });
  segarkan();
  if (r.error) back(asal, "e", r.error);
  back(asal, "ok", `${str(fd, "kota")} ditambahkan ke daftar harga.`);
}
