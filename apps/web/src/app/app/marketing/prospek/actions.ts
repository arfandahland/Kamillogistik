"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

const STATUS = ["BARU", "DIHUBUNGI", "PENAWARAN", "DEAL", "BATAL"];
const tgl = (v: FormDataEntryValue | null) => { const s = String(v ?? "").trim(); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null; };

export async function simpanProspek(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  const st = String(fd.get("status") ?? "BARU");
  const r = await staffRpc("prospek_simpan", {
    p_id: /^[0-9a-f-]{36}$/i.test(id) ? id : null,
    p_nama: String(fd.get("nama") ?? "").slice(0, 120), p_hp: String(fd.get("hp") ?? "").slice(0, 30),
    p_catatan: String(fd.get("catatan") ?? "").slice(0, 500), p_status: STATUS.includes(st) ? st : "BARU", p_tindak: tgl(fd.get("tindak")),
    p_sumber: String(fd.get("sumber") ?? "") || null, p_kota: String(fd.get("kota") ?? "").slice(0, 60) || null,
  });
  revalidatePath("/app/marketing/prospek");
  redirect(r.error ? "/app/marketing/prospek?e=" + encodeURIComponent(r.error) : "/app/marketing/prospek?ok=" + encodeURIComponent("Prospek tersimpan."));
}

export async function hapusProspek(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  const r = /^[0-9a-f-]{36}$/i.test(id) ? await staffRpc("prospek_hapus", { p_id: id }) : { error: "Prospek tidak valid." };
  revalidatePath("/app/marketing/prospek");
  redirect(r.error ? "/app/marketing/prospek?e=" + encodeURIComponent(r.error) : "/app/marketing/prospek?ok=" + encodeURIComponent("Prospek dihapus."));
}

export async function hubungkanResi(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  const r = /^[0-9a-f-]{36}$/i.test(id) ? await staffRpc("prospek_hubungkan", { p_id: id, p_resi: String(fd.get("resi") ?? "").slice(0, 40) }) : { error: "Prospek tidak valid." };
  revalidatePath("/app/marketing/prospek");
  redirect(r.error ? "/app/marketing/prospek?e=" + encodeURIComponent(r.error) : "/app/marketing/prospek?ok=" + encodeURIComponent("Resi dihubungkan ke prospek."));
}
