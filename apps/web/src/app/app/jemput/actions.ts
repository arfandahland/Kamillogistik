"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

const ST = ["BARU", "DIHUBUNGI", "DIJADWALKAN", "SELESAI", "BATAL"]; // DITUGASKAN dan DIJEMPUT hanya lewat penugasan dan laporan kurir
export async function ubahJemput(id: string, status: string, catatan: string): Promise<{ ok: boolean; error?: string }> {
  if (!/^[0-9a-f-]{36}$/i.test(id) || !ST.includes(status)) return { ok: false, error: "Data tidak valid." };
  const { error } = await staffRpc("staff_pickup_set", { p_id: id, p_status: status, p_note: catatan.slice(0, 500) || null });
  if (error) return { ok: false, error };
  revalidatePath("/app/jemput");
  return { ok: true };
}

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
/** CS, Kasir, atau Super Admin mencatat pesanan jemput dari telepon atau WhatsApp pelanggan. */
export async function catatJemput(fd: FormData) {
  const { data, error } = await staffRpc<{ code: string }>("staff_pickup_create", {
    p_name: str(fd, "nama"), p_phone: str(fd, "hp"), p_city: str(fd, "kota"), p_address: str(fd, "alamat"), p_destination: str(fd, "tujuan"),
    p_service: str(fd, "layanan") || "LAUT", p_item: str(fd, "barang"), p_weight: str(fd, "berat") ? Number(str(fd, "berat").replace(",", ".")) : null,
    p_date: str(fd, "tanggal") || null, p_note: str(fd, "catatan") || null, p_intake: str(fd, "cara") === "ANTAR" ? "ANTAR" : "JEMPUT",
  });
  revalidatePath("/app/jemput");
  if (error || !data) redirect(`/app/jemput?e=${encodeURIComponent(error ?? "Pesanan belum tersimpan")}`);
  redirect(`/app/jemput?ok=${encodeURIComponent(`Pesanan ${data.code} tercatat. Tampil di antrean di bawah.`)}`);
}

const UUID = /^[0-9a-f-]{36}$/i;
/** Kasir atau Dispatcher menugaskan kurir (dan boleh memindahkan ke kurir lain). Tercatat di jejak penugasan. */
export async function tugaskanJemput(id: string, kurir: string, tanggal: string, zona: string, catatan: string): Promise<{ ok: boolean; error?: string }> {
  if (!UUID.test(id) || !UUID.test(kurir)) return { ok: false, error: "Pilih kurir terlebih dahulu." };
  const { error } = await staffRpc("staff_pickup_assign", { p_id: id, p_courier: kurir, p_date: /^\d{4}-\d{2}-\d{2}$/.test(tanggal) ? tanggal : null, p_zone: zona.slice(0, 60) || null, p_note: catatan.slice(0, 300) || null });
  if (error) return { ok: false, error };
  revalidatePath("/app/jemput"); revalidatePath("/app/armada");
  return { ok: true };
}
export async function batalTugasJemput(id: string, catatan: string): Promise<{ ok: boolean; error?: string }> {
  if (!UUID.test(id)) return { ok: false, error: "Data tidak valid." };
  const { error } = await staffRpc("staff_pickup_unassign", { p_id: id, p_note: catatan.slice(0, 300) || null });
  if (error) return { ok: false, error };
  revalidatePath("/app/jemput"); revalidatePath("/app/armada");
  return { ok: true };
}
/** Kurir melapor hasil tugas jemputnya: DIJEMPUT atau GAGAL (alasan wajib). */
export async function laporTugasJemput(id: string, aksi: "DIJEMPUT" | "GAGAL", catatan: string): Promise<{ ok: boolean; error?: string }> {
  if (!UUID.test(id) || !["DIJEMPUT", "GAGAL"].includes(aksi)) return { ok: false, error: "Data tidak valid." };
  const { error } = await staffRpc("staff_pickup_progress", { p_id: id, p_action: aksi, p_note: catatan.slice(0, 300) || null });
  if (error) return { ok: false, error };
  revalidatePath("/app/tugas"); revalidatePath("/app");
  return { ok: true };
}
export async function jejakJemput(id: string): Promise<{ at: string; oleh: string | null; peran: string | null; jenis: string; kurir: string | null; catatan: string | null }[]> {
  if (!UUID.test(id)) return [];
  const { data } = await staffRpc<{ at: string; oleh: string | null; peran: string | null; jenis: string; kurir: string | null; catatan: string | null }[]>("staff_pickup_events", { p_id: id });
  return data ?? [];
}
