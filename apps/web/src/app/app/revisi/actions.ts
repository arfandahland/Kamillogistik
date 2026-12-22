"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const back = (id: string, kind: "e" | "ok", msg: string): never => redirect(`/app/resi/${id}?${kind}=${encodeURIComponent(msg)}`);
const FIELD = ["sender_name", "sender_phone", "receiver_name", "receiver_phone", "receiver_address", "pickup_address"] as const;

/** Kasir mengubah data resi yang masih boleh diubah. Hanya kolom yang benar-benar berbeda yang dikirim. */
export async function ubahResi(fd: FormData) {
  const id = str(fd, "id");
  const perubahan: Record<string, unknown> = {};
  for (const k of FIELD) { if (fd.has(k) && str(fd, k) !== str(fd, `awal_${k}`)) perubahan[k] = str(fd, k); }
  const areaBaru = str(fd, "area");
  if (fd.has("area") && areaBaru !== str(fd, "awal_area")) {
    try { const a = JSON.parse(areaBaru); if (a && typeof a === "object") perubahan.area = a; } catch { /* wilayah belum lengkap */ }
    if (!perubahan.area) back(id, "e", "Alamat tujuan harus dipilih lengkap sampai kelurahan atau desa.");
  }
  const kd = Object.fromEntries(["kategori", "jenis", "merek", "nopol", "rangka", "mesin", "stnk", "bpkb", "catatan"].map((k) => [k, str(fd, `kd_${k}`)]).filter(([, v]) => v));
  if (fd.has("kd_jenis") && JSON.stringify(kd) !== str(fd, "awal_kd")) perubahan.vehicle = kd;
  const r = await staffRpc("shipment_revise", { p_id: id, p_changes: perubahan, p_reason: str(fd, "alasan") || null });
  revalidatePath(`/app/resi/${id}`); revalidatePath("/app");
  if (r.error) back(id, "e", r.error);
  back(id, "ok", "Data resi diperbarui dan tercatat di riwayat perubahan. Cetak ulang label bila ada yang perlu diganti.");
}
export async function batalkanResi(fd: FormData) {
  const id = str(fd, "id");
  const r = await staffRpc("shipment_cancel", { p_id: id, p_reason: str(fd, "alasan") });
  revalidatePath(`/app/resi/${id}`); revalidatePath("/app");
  if (r.error) back(id, "e", r.error);
  back(id, "ok", "Resi dibatalkan. Untuk perubahan rute, jumlah, atau berat, buat resi baru.");
}

/** Kasir mengubah sumber pelanggan resi yang sudah dibuat (Owner, Marketing, atau Langsung). */
export async function ubahSumber(fd: FormData) {
  const id = str(fd, "id"), sumber = str(fd, "sumber"), mk = str(fd, "marketing");
  const r = await staffRpc("resi_set_sumber", { p_id: id, p_sumber: sumber, p_marketing: sumber === "MARKETING" ? mk || null : null });
  revalidatePath(`/app/resi/${id}`); revalidatePath("/app");
  if (r.error) back(id, "e", r.error);
  back(id, "ok", "Sumber pelanggan diperbarui.");
}
/** Kasir mengubah cara bayar resi (Transfer, COD, atau Tunai). */
export async function ubahBayar(fd: FormData) {
  const id = str(fd, "id");
  const r = await staffRpc("resi_set_bayar", { p_id: id, p_cara: str(fd, "bayar") });
  revalidatePath(`/app/resi/${id}`); revalidatePath("/app");
  if (r.error) back(id, "e", r.error);
  back(id, "ok", "Cara bayar diperbarui.");
}

export async function ubahKoli(fd: FormData) {
  const id = str(fd, "id");
  const jumlah = Number(str(fd, "jumlah"));
  const r = await staffRpc("shipment_koli_ubah", { p_id: id, p_jumlah: Number.isFinite(jumlah) ? Math.trunc(jumlah) : 0, p_reason: str(fd, "alasan") });
  revalidatePath(`/app/resi/${id}`); revalidatePath("/app");
  if (r.error) back(id, "e", r.error);
  back(id, "ok", "Jumlah koli diubah dan tercatat di riwayat. Cetak ulang label koli yang baru.");
}

export async function ubahTimbangKoli(fd: FormData) {
  const id = str(fd, "id");
  const n = Number(str(fd, "n")) || 0;
  const num = (k: string) => { const v = str(fd, k).replace(",", "."); return v === "" ? null : Number(v); };
  const items = Array.from({ length: n }, (_, i) => ({ barcode: str(fd, `bc_${i}`), kg: num(`kg_${i}`), l: num(`l_${i}`), w: num(`w_${i}`), h: num(`h_${i}`) })).filter((x) => x.barcode);
  const r = await staffRpc("kasir_ubah_timbang_koli", { p_id: id, p_items: items, p_reason: str(fd, "alasan") });
  revalidatePath(`/app/resi/${id}`); revalidatePath("/app");
  if (r.error) back(id, "e", r.error);
  back(id, "ok", "Berat dan ukuran koli diperbarui dan tercatat di riwayat. Cek ulang tagihan bila perlu.");
}
