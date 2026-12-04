import "server-only";
import { staffRpc } from "@/lib/supabase/server";
import type { ManifestRingkas, ServiceResult, ShipmentManifest, StatusManifest } from "@/types/logistics";

/**
 * Layanan manifest untuk komponen dan halaman. Pemilik: Claude Code.
 * Frontend cukup memanggil fungsi ini (dari Server Component atau Server Action); tidak perlu tahu nama RPC atau Supabase.
 * Hak akses sebenarnya dijaga di database (`require_role`, `manifest_visible`), bukan di sini.
 */

const hasil = <T>(r: { data: T | null; error: string | null }): ServiceResult<T> =>
  r.error || r.data === null ? { ok: false, error: r.error ?? "Data tidak ditemukan." } : { ok: true, data: r.data };

/** Daftar manifest yang boleh dilihat peran saat ini, terbaru dulu. `status` kosong = semua. */
export async function daftarManifest(status?: StatusManifest, batas = 100): Promise<ServiceResult<ManifestRingkas[]>> {
  return hasil(await staffRpc<ManifestRingkas[]>("manifest_list", { p_status: status ?? null, p_limit: Math.min(Math.max(batas, 1), 300) }));
}

/** Rincian satu manifest berikut resi, barang, total, dan kasus selisih. */
export async function rincianManifest(id: string): Promise<ServiceResult<ShipmentManifest>> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { ok: false, error: "Nomor manifest tidak valid." };
  return hasil(await staffRpc<ShipmentManifest>("manifest_get", { p_id: id }));
}
