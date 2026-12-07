"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const go = (kind: "ok" | "e", msg: string): never => redirect(`/app/serah?${kind}=${encodeURIComponent(msg)}`);

/** Kasir mencatat dokumen fisik yang diserahkan kepadanya (termasuk Surat Jalan Kembali). */
export async function terimaDokumen(fd: FormData) {
  const resi = str(fd, "resi");
  const { error } = await staffRpc("kasir_terima_dokumen", { p_shipment: resi || null, p_kind: str(fd, "jenis"), p_from: str(fd, "dari"), p_note: str(fd, "catatan") || null });
  revalidatePath("/app", "layout");
  if (error) go("e", error);
  go("ok", str(fd, "jenis") === "SJ_KEMBALI" ? "Surat jalan kembali tercatat diterima. Finance Pusat bisa menerbitkan invoice mitra PKS." : "Dokumen tercatat diterima.");
}
