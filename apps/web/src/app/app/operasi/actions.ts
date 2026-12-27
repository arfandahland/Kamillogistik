"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

/** Serahkan satu manifest ke PIC. PIC dipilih otomatis oleh sistem (jalur Kontainer/Curah di cabang yang sama). */
export async function serahkanManifest(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  const pic = String(fd.get("pic") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/app/operasi?e=" + encodeURIComponent("Manifest tidak valid."));
  const r = await staffRpc<{ picNama: string; kode: string }>("ops_serah_manifest", { p_manifest: id, p_pic: /^[0-9a-f-]{36}$/i.test(pic) ? pic : null });
  revalidatePath("/app/operasi");
  if (r.error || !r.data) redirect("/app/operasi?e=" + encodeURIComponent(r.error ?? "Gagal menyerahkan manifest."));
  redirect("/app/operasi?ok=" + encodeURIComponent(`Manifest ${r.data.kode} diserahkan ke ${r.data.picNama}.`));
}

/** Tugaskan (atau alihkan) manifest ke Driver tertentu. Driver kosong = cabut penugasan. */
export async function tugaskanDriver(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  const drv = String(fd.get("driver") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/app/operasi?e=" + encodeURIComponent("Manifest tidak valid."));
  const r = await staffRpc<{ driverNama: string | null; kode: string }>("ops_tugaskan_driver", { p_manifest: id, p_driver: /^[0-9a-f-]{36}$/i.test(drv) ? drv : null });
  revalidatePath("/app/operasi");
  if (r.error || !r.data) redirect("/app/operasi?e=" + encodeURIComponent(r.error ?? "Gagal menugaskan driver."));
  redirect("/app/operasi?ok=" + encodeURIComponent(r.data.driverNama ? `Manifest ${r.data.kode} ditugaskan ke ${r.data.driverNama} dan otomatis diteruskan ke PIC (bila PIC jalurnya sudah ada).` : `Penugasan manifest ${r.data.kode} dicabut.`));
}

/** Kepala Operasional menutup laporan barang di luar manifest dengan catatan tindak lanjut. */
export async function tindakAsing(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/app/operasi?e=" + encodeURIComponent("Catatan tidak valid."));
  const r = await staffRpc("ops_asing_tindak", { p_id: id, p_catatan: String(fd.get("catatan") ?? "") });
  revalidatePath("/app/operasi");
  if (r.error) redirect("/app/operasi?e=" + encodeURIComponent(r.error));
  redirect("/app/operasi?ok=" + encodeURIComponent("Tindak lanjut barang di luar manifest tercatat."));
}

/** Tugaskan (atau alihkan) satu jemputan ke Driver. Driver kosong = cabut penugasan. */
export async function tugaskanJemput(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  const drv = String(fd.get("driver") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/app/operasi?t=driver&e=" + encodeURIComponent("Resi tidak valid."));
  const r = await staffRpc<{ driverNama: string | null; resi: string }>("ops_tugaskan_jemput", { p_shipment: id, p_driver: /^[0-9a-f-]{36}$/i.test(drv) ? drv : null });
  revalidatePath("/app/operasi");
  if (r.error || !r.data) redirect("/app/operasi?t=driver&e=" + encodeURIComponent(r.error ?? "Gagal menugaskan driver."));
  redirect("/app/operasi?t=driver&ok=" + encodeURIComponent(r.data.driverNama ? `Jemput ${r.data.resi} ditugaskan ke ${r.data.driverNama}.` : `Penugasan jemput ${r.data.resi} dicabut.`));
}
