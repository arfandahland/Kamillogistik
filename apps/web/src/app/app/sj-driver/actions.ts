"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/** Kepala Operasional menggabungkan beberapa manifest ke satu kendaraan. */
export async function buatSuratJalan(fd: FormData) {
  const [plat, jenis] = str(fd, "kendaraan") ? str(fd, "kendaraan").split("|") : [str(fd, "plat"), str(fd, "jenis")];
  const r = await staffRpc<{ id: string; nomor: string }>("sj_buat", { p_manifest: fd.getAll("manifest").map(String), p_driver: str(fd, "driver") || null, p_plat: plat, p_jenis: jenis, p_catatan: str(fd, "catatan") || null });
  if (r.error || !r.data) redirect(`/app/sj-driver?e=${encodeURIComponent(r.error ?? "Surat jalan tidak bisa dibuat.")}`);
  revalidatePath("/app/sj-driver"); revalidatePath("/app/operasi");
  redirect(`/app/sj-driver/${r.data!.id}?ok=${encodeURIComponent(`${r.data!.nomor} dibuat dan terkirim ke HP Driver.`)}`);
}

export async function batalSuratJalan(fd: FormData) {
  const id = str(fd, "id");
  const r = await staffRpc("sj_batal", { p_id: id, p_alasan: str(fd, "alasan") });
  revalidatePath("/app/sj-driver"); revalidatePath("/app/operasi");
  redirect(`/app/sj-driver/${encodeURIComponent(id)}?${r.error ? `e=${encodeURIComponent(r.error)}` : `ok=${encodeURIComponent("Surat jalan dibatalkan. Manifestnya bisa dipilih lagi.")}`}`);
}
