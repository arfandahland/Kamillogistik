"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function simpanFaktur(fd: FormData) {
  const pph = str(fd, "pph23").replace(/[^\d]/g, "");
  const r = await staffRpc("pajak_dokumen_simpan", { p_shipment: str(fd, "id"), p_faktur: str(fd, "faktur"), p_pph23: pph === "" ? null : Number(pph) });
  revalidatePath("/app/keuangan/pajak");
  const balik = new URLSearchParams({ j: str(fd, "j"), p: str(fd, "p"), [r.error ? "e" : "ok"]: r.error ?? "Data faktur disimpan." });
  redirect(`/app/keuangan/pajak?${balik}`);
}
