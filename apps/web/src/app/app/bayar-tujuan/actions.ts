"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const num = (fd: FormData, k: string): number | null => { const s = str(fd, k).replace(/\./g, "").replace(",", "."); return s === "" ? null : Number(s); };
const go = (path: string, kind: "ok" | "e", msg: string): never => redirect(`${path}${path.includes("?") ? "&" : "?"}${kind}=${encodeURIComponent(msg)}`);

/** Admin Keuangan Cabang menandai resi Sudah Bayar (hanya status bayar, bukan invoice). */
export async function tandaiSudahBayar(fd: FormData) {
  const { error } = await staffRpc("bayar_tujuan_set", { p_shipment: str(fd, "id"), p_method: str(fd, "metode"), p_amount: num(fd, "jumlah"), p_reference: str(fd, "referensi") || null, p_note: str(fd, "catatan") || null });
  revalidatePath("/app", "layout");
  if (error) go("/app/bayar-tujuan", "e", error);
  go("/app/bayar-tujuan", "ok", "Resi ditandai Sudah Bayar. Barang boleh diserahkan ke penerima.");
}

/** Pintu darurat: Pemilik melepas barang belum lunas, dengan alasan yang tercatat. */
export async function lepasBarang(fd: FormData) {
  const id = str(fd, "id"), back = `/app/resi/${id}`;
  const { error } = await staffRpc("owner_lepas_barang", { p_shipment: id, p_alasan: str(fd, "alasan") });
  revalidatePath("/app", "layout");
  if (error) go(back, "e", error);
  go(back, "ok", "Barang dilepas. Tagihannya tetap belum dibayar dan harus ditagih.");
}

/** Kasir cabang asal mencatat pembayaran di loket (tanpa invoice; Finance Pusat yang menerbitkan invoicenya). */
export async function kasirCatatBayar(fd: FormData) {
  const id = str(fd, "id"), back = `/app/resi/${id}`;
  const { error } = await staffRpc("kasir_catat_bayar", { p_shipment: id, p_method: str(fd, "metode"), p_amount: num(fd, "jumlah"), p_reference: str(fd, "referensi") || null, p_note: str(fd, "catatan") || null });
  revalidatePath("/app", "layout");
  if (error) go(back, "e", error);
  go(back, "ok", "Pembayaran di loket tercatat. Masukkan ke Tutup Kas di akhir hari.");
}
