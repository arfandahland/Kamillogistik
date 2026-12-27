"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

function kembali(tipe: "ok" | "e", pesan: string): never {
  revalidatePath("/app", "layout");
  redirect(`/app/sortir?${tipe}=${encodeURIComponent(pesan)}`);
}

/** Kirim resi terpilih dari hub: armada Kamil (driver) atau divisi MV. */
export async function kirimSortir(fd: FormData) {
  const ids = fd.getAll("ids").map(String).filter(Boolean);
  const jalur = String(fd.get("jalur") ?? "");
  const driver = String(fd.get("driver") ?? "") || null;
  if (ids.length === 0) kembali("e", "Centang minimal satu resi.");
  if (jalur === "ARMADA" && !driver) kembali("e", "Pilih driver dulu.");
  const { data, error } = await staffRpc<{ jumlah: number; driver: string | null }>("sortir_kirim", { p_ids: ids, p_jalur: jalur, p_driver: jalur === "ARMADA" ? driver : null });
  if (error) kembali("e", error);
  kembali("ok", jalur === "ARMADA" ? `${data?.jumlah ?? ids.length} resi diantar armada Kamil (${data?.driver ?? "driver"}).` : `${data?.jumlah ?? ids.length} resi diserahkan ke divisi MV.`);
}

export async function batalSortir(fd: FormData) {
  const { error } = await staffRpc("sortir_batal", { p_id: String(fd.get("id") ?? "") });
  if (error) kembali("e", error);
  kembali("ok", "Sortir dibatalkan. Resi kembali menunggu di gudang.");
}
