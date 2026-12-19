"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { staffRpc } from "@/lib/supabase/server";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/** Sales mengirim data pelanggan ke Kasir cabangnya. Semua kolom wajib; jumlah koli menentukan jumlah label resi. */
export async function kirimPesananSales(fd: FormData) {
  const berat = str(fd, "berat") ? Number(str(fd, "berat").replace(",", ".")) : null;
  const { data, error } = await staffRpc<{ code: string }>("sales_intake_create", {
    p_sender: str(fd, "pengirim"), p_sender_phone: str(fd, "hpPengirim"), p_sender_address: str(fd, "alamatPengirim"),
    p_receiver: str(fd, "penerima"), p_receiver_phone: str(fd, "hpPenerima"), p_receiver_address: str(fd, "alamatPenerima"),
    p_destination: str(fd, "tujuan"), p_item: str(fd, "barang"), p_qty: Number(str(fd, "qty")) || 0,
    p_weight: berat != null && Number.isFinite(berat) && berat > 0 ? berat : null, p_note: str(fd, "catatan") || null,
  });
  revalidatePath("/app/sales/pesanan"); revalidatePath("/app/dari-depo"); revalidatePath("/app");
  if (error || !data) redirect(`/app/sales/pesanan?e=${encodeURIComponent(error ?? "Pesanan belum tersimpan")}`);
  redirect(`/app/sales/pesanan?ok=${encodeURIComponent(`Pesanan ${data!.code} sudah masuk ke Kasir cabang Anda.`)}`);
}
