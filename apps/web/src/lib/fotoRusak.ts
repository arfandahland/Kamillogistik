import { staffRpc } from "@/lib/supabase/server";

/**
 * Simpan foto kerusakan lalu jalankan simpan QC. Bila QC ditolak, foto itu dihapus lagi supaya tidak menumpuk.
 * `tahap` menjadi awalan keterangan foto; database menolak QC "rusak" tanpa foto berawalan ini.
 */
export async function denganFotoRusak<T>(fd: FormData, resi: string, tahap: "asal" | "tujuan", hasil: string, jalankan: () => Promise<{ data: T | null; error: string | null }>): Promise<{ data: T | null; error: string | null }> {
  const foto = String(fd.get("foto") ?? "");
  let idFoto: string | null = null;
  if (hasil === "RUSAK" && foto) {
    const catatan = `Kerusakan (${tahap}): ${String(fd.get("catatan") ?? "").trim()}`.slice(0, 200);
    const s = await staffRpc<{ id: string }>("foto_barang_simpan", { p_shipment: resi, p_foto: foto, p_item: null, p_catatan: catatan });
    if (s.error) return { data: null, error: s.error };
    idFoto = s.data?.id ?? null;
  }
  const r = await jalankan();
  if (r.error && idFoto) await staffRpc("foto_barang_hapus", { p_id: idFoto });
  return r;
}
