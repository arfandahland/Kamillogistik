"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const go = (kind: "ok" | "e", msg: string): never => redirect(`/app/inventaris?${kind}=${encodeURIComponent(msg)}`);
const angka = (s: string) => (s ? Math.round(Number(s.replace(/\./g, "").replace(",", "."))) : null);

export async function tambahInventaris(fd: FormData) {
  const harga = angka(str(fd, "harga")), jumlah = angka(str(fd, "jumlah")) ?? 1;
  if ((harga !== null && (!Number.isFinite(harga) || harga < 0)) || !Number.isFinite(jumlah) || jumlah < 1) go("e", "Jumlah dan harga diisi dengan angka yang benar.");
  const r = await staffRpc<{ kode: string }>("inventaris_add", { p_nama: str(fd, "nama"), p_kategori: str(fd, "kategori"), p_jumlah: jumlah, p_kondisi: str(fd, "kondisi") || "BAIK", p_lokasi: str(fd, "lokasi") || null,
    p_pj: str(fd, "pj") || null, p_no_seri: str(fd, "noSeri") || null, p_tgl_beli: str(fd, "tglBeli") || null, p_harga: harga, p_catatan: str(fd, "catatan") || null });
  revalidatePath("/app/inventaris");
  if (r.error) go("e", r.error);
  go("ok", `Barang tercatat dengan kode ${r.data?.kode ?? ""}.`);
}

export async function ubahInventaris(fd: FormData) {
  const jumlah = angka(str(fd, "jumlah")) ?? 1;
  const r = await staffRpc("inventaris_ubah", { p_id: str(fd, "id"), p_kondisi: str(fd, "kondisi"), p_lokasi: str(fd, "lokasi") || null, p_pj: str(fd, "pj") || null, p_jumlah: jumlah, p_catatan: str(fd, "catatan") || null });
  revalidatePath("/app/inventaris");
  if (r.error) go("e", r.error);
  go("ok", "Data barang diperbarui.");
}

export async function lepasInventaris(fd: FormData) {
  const r = await staffRpc("inventaris_lepas", { p_id: str(fd, "id"), p_jenis: str(fd, "jenis"), p_alasan: str(fd, "alasan") });
  revalidatePath("/app/inventaris");
  if (r.error) go("e", r.error);
  go("ok", "Barang dilepas dari inventaris aktif. Catatannya tetap tersimpan.");
}
