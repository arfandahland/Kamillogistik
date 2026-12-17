"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { staffRpc } from "@/lib/supabase/server";

const UUID = /^[0-9a-f-]{36}$/i;
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/** Kondisi C: Admin depo mencatat barang yang datang langsung. Catatan langsung tampil di antrean Kasir. */
export async function catatBarangLangsung(fd: FormData) {
  const qty = Number(str(fd, "qty")) || 1;
  const berat = str(fd, "berat") ? Number(str(fd, "berat").replace(",", ".")) : null;
  const vol = str(fd, "volume").replace(",", "."), bk = str(fd, "beratKontainer").replace(",", ".");
  const ukuran = [Number.isFinite(Number(vol)) && vol ? `Volume ${vol} m³` : "", Number.isFinite(Number(bk)) && bk ? `Berat kontainer ${bk} kg` : ""].filter(Boolean).join(" · ");
  const catatan = [ukuran, str(fd, "catatan")].filter(Boolean).join(" | ").slice(0, 300);
  const { data, error } = await staffRpc<{ code: string }>("depo_intake_create", {
    p_sender: str(fd, "pengirim"), p_sender_phone: str(fd, "hpPengirim") || null, p_receiver: str(fd, "penerima") || null, p_receiver_phone: str(fd, "hpPenerima") || null,
    p_destination: str(fd, "tujuan") || null, p_item: str(fd, "barang"), p_qty: qty, p_weight: berat != null && Number.isFinite(berat) ? berat : null,
    p_container: str(fd, "kontainer") || null, p_note: catatan || null, p_photo: str(fd, "foto") || null,
    p_batches: parseGel(str(fd, "gelombang")), p_company_code: str(fd, "kodePt") || null, p_hazmat: fd.get("berbahaya") === "true", p_volume: Number.isFinite(Number(vol)) && vol ? Number(vol) : null, p_container_weight: Number.isFinite(Number(bk)) && bk ? Number(bk) : null,
  });
  revalidatePath("/app/depo/langsung"); revalidatePath("/app/dari-depo");
  if (error || !data) redirect(`/app/depo/langsung?e=${encodeURIComponent(error ?? "Catatan belum tersimpan")}`);
  redirect(`/app/depo/langsung?ok=${encodeURIComponent(`Catatan ${data.code} tersimpan dan sudah diteruskan ke Kasir.`)}`);
}

/** Aksi pada catatan: AMBIL (Kasir mengambil alih), RESI (Kasir menautkan resi), BATAL. */
export async function aksiCatatanDepo(id: string, aksi: "AMBIL" | "RESI" | "BATAL", shipmentId: string | null, catatan: string): Promise<{ ok: boolean; error?: string }> {
  if (!UUID.test(id) || !["AMBIL", "RESI", "BATAL"].includes(aksi) || (shipmentId && !UUID.test(shipmentId))) return { ok: false, error: "Data tidak valid." };
  const { error } = await staffRpc("depo_intake_set", { p_id: id, p_action: aksi, p_shipment: shipmentId, p_note: catatan.slice(0, 300) || null });
  if (error) return { ok: false, error };
  revalidatePath("/app/dari-depo"); revalidatePath("/app/depo/langsung"); revalidatePath("/app");
  return { ok: true };
}

/** Rekonsiliasi manifest: KURANG (barang kurang, catatan detail wajib) atau LEBIH (barang fisik belum terdata, masuk ke manifest aktif tanpa resi baru). */
export async function catatSelisih(manifestId: string, jenis: "KURANG" | "LEBIH", resiId: string | null, barang: string, qty: number, berat: string, catatan: string): Promise<{ ok: boolean; error?: string }> {
  if (!UUID.test(manifestId) || !["KURANG", "LEBIH"].includes(jenis) || (resiId && !UUID.test(resiId))) return { ok: false, error: "Data tidak valid." };
  const w = berat ? Number(berat.replace(",", ".")) : null;
  const { error } = await staffRpc("manifest_recon_add", { p_manifest: manifestId, p_kind: jenis, p_shipment: resiId, p_desc: barang.slice(0, 200) || null, p_qty: Math.max(1, Math.floor(qty) || 1), p_weight: w != null && Number.isFinite(w) ? w : null, p_note: catatan.slice(0, 400) || null });
  if (error) return { ok: false, error };
  revalidatePath(`/app/manifest/${manifestId}`); revalidatePath("/app/depo/masuk"); revalidatePath("/app/depo/muat");
  return { ok: true };
}
export async function tutupSelisih(id: string, manifestId: string, catatan: string, resiId: string | null): Promise<{ ok: boolean; error?: string }> {
  if (!UUID.test(id) || !UUID.test(manifestId) || (resiId && !UUID.test(resiId))) return { ok: false, error: "Data tidak valid." };
  const { error } = await staffRpc("manifest_recon_resolve", { p_id: id, p_note: catatan.slice(0, 300), p_shipment: resiId });
  if (error) return { ok: false, error };
  revalidatePath(`/app/manifest/${manifestId}`);
  return { ok: true };
}

function parseGel(v: string): unknown[] | null { try { const a = JSON.parse(v); return Array.isArray(a) && a.length ? a : null; } catch { return null; } }
