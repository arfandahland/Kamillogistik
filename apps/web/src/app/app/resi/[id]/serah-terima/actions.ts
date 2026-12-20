"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

const kembali = (id: string, k: "ok" | "e", pesan: string): never => redirect(`/app/resi/${id}/serah-terima?${k}=${encodeURIComponent(pesan)}`);
const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/** Kasir mencatat uang yang diterima di loket (sama dengan kartu Pembayaran di detail resi), lalu kembali ke dokumen serah terima. */
export async function catatBayarSerahTerima(fd: FormData) {
  const id = s(fd, "id");
  const jumlah = Number(s(fd, "jumlah").replace(/\D/g, ""));
  const { error } = await staffRpc("kasir_catat_bayar", { p_shipment: id, p_method: s(fd, "metode"), p_amount: jumlah, p_reference: s(fd, "referensi") || null, p_note: "Dicatat dari Bukti Serah Terima" });
  revalidatePath("/app", "layout");
  if (error) kembali(id, "e", error);
  kembali(id, "ok", "Pembayaran tercatat. Status berubah menjadi LUNAS bila jumlahnya cukup.");
}

/** Ubah cara bayar resi (Transfer, Tunai, COD). Aturan COD (hanya Sulawesi Selatan) dijaga di database. */
export async function ubahMetodeSerahTerima(fd: FormData) {
  const id = s(fd, "id");
  const { error } = await staffRpc("resi_set_bayar", { p_id: id, p_cara: s(fd, "bayar") });
  revalidatePath(`/app/resi/${id}`);
  if (error) kembali(id, "e", error);
  kembali(id, "ok", "Cara bayar diperbarui.");
}

/** Simpan foto lembar yang sudah ditandatangani penerima (gambar sudah dikecilkan di peramban). */
export async function unggahLembar(fd: FormData) {
  const id = s(fd, "id");
  const foto = String(fd.get("foto") ?? "");
  if (!foto) kembali(id, "e", "Pilih atau ambil foto lembarnya dulu.");
  const { error } = await staffRpc("pod_lembar_simpan", { p_id: id, p_foto: foto });
  revalidatePath(`/app/resi/${id}`);
  if (error) kembali(id, "e", error);
  kembali(id, "ok", "Foto lembar bertanda tangan tersimpan.");
}
