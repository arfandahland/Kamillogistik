"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
/** Kembali ke halaman asal (hanya jalur di dalam /app) dengan pesan. */
function kembali(ke: string, k: "ok" | "e", pesan: string): never {
  const aman = /^\/app\/[\w\-/?=&%.]*$/.test(ke) ? ke : "/app";
  const [jalur, q] = aman.split("?");
  const p = new URLSearchParams(q ?? ""); p.delete("ok"); p.delete("e"); p.set(k, pesan);
  redirect(`${jalur}?${p.toString()}#foto-barang`);
}

/** Petugas gudang, Depo, atau Kasir menyimpan foto barang (opsional) untuk resi. */
export async function simpanFotoBarang(fd: FormData) {
  const resi = s(fd, "resi"), ke = s(fd, "kembali") || `/app/resi/${resi}`;
  const foto = String(fd.get("foto") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(resi)) kembali(ke, "e", "Resi tidak dikenal.");
  if (!foto) kembali(ke, "e", "Ambil atau pilih foto barangnya dulu.");
  const { error } = await staffRpc("foto_barang_simpan", { p_shipment: resi, p_foto: foto, p_item: null, p_catatan: s(fd, "catatan") || null });
  revalidatePath(`/app/resi/${resi}`);
  if (error) kembali(ke, "e", error);
  kembali(ke, "ok", "Foto barang tersimpan. Kasir dan petugas lain bisa melihatnya di halaman resi.");
}

export async function hapusFotoBarang(fd: FormData) {
  const id = s(fd, "id"), resi = s(fd, "resi"), ke = s(fd, "kembali") || `/app/resi/${resi}`;
  const { error } = await staffRpc("foto_barang_hapus", { p_id: id });
  revalidatePath(`/app/resi/${resi}`);
  if (error) kembali(ke, "e", error);
  kembali(ke, "ok", "Foto barang dihapus.");
}

export async function tampilFotoBarang(fd: FormData) {
  const id = s(fd, "id"), resi = s(fd, "resi"), ke = s(fd, "kembali") || `/app/resi/${resi}`;
  const tampil = s(fd, "tampil") === "1";
  const { error } = await staffRpc("foto_barang_publik", { p_id: id, p_publik: tampil });
  revalidatePath(`/app/resi/${resi}`);
  if (error) kembali(ke, "e", error);
  kembali(ke, "ok", tampil ? "Foto sekarang bisa dilihat pelanggan di Lacak Resi." : "Foto disembunyikan dari pelanggan.");
}
