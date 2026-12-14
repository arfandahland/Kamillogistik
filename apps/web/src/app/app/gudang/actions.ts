"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

function kembali(tipe: "ok" | "e", pesan: string, tab = "placement"): never {
  revalidatePath("/app/gudang");
  redirect(`/app/gudang?tab=${tab}&${tipe}=${encodeURIComponent(pesan)}`);
}

/** Tempatkan resi terpilih ke satu gudang (G1/G2). */
export async function tempatkanResi(fd: FormData) {
  const ids = fd.getAll("ids").map(String).filter(Boolean);
  const gudang = String(fd.get("gudang") ?? "");
  if (ids.length === 0) kembali("e", "Pilih minimal satu resi.");
  const { data, error } = await staffRpc<{ jumlah: number }>("gudang_tempatkan", { p_ids: ids, p_gudang: gudang });
  if (error) kembali("e", error);
  kembali("ok", `${data?.jumlah ?? ids.length} resi ditempatkan. Lanjut periksa di tab QC tujuan.`, "qc");
}

/** Simpan hasil QC tujuan satu resi. */
export async function simpanQc(fd: FormData) {
  const { error } = await staffRpc("gudang_qc", { p_id: String(fd.get("id")), p_hasil: String(fd.get("hasil") ?? ""), p_catatan: String(fd.get("catatan") ?? "") || null });
  if (error) kembali("e", error, "qc");
  kembali("ok", "Hasil QC tersimpan. Resi siap diteruskan.", "qc");
}

/** Bypass PIC pelabuhan: lewati penempatan dengan alasan tertulis. */
export async function bypassPic(fd: FormData) {
  const { error } = await staffRpc("pic_bypass", { p_id: String(fd.get("id")), p_alasan: String(fd.get("alasan") ?? "") });
  if (error) kembali("e", error);
  kembali("ok", "Bypass dicatat. Resi langsung siap kirim.");
}

/** Terusan transit setelah QC: Armada Sendiri atau Mitra Ekspedisi (nama, resi mitra, foto serah terima). Tetap satu resi awal. */
export async function pilihTerusan(fd: FormData) {
  const mode = String(fd.get("mode") ?? "");
  const { error } = await staffRpc("terusan_pilih", {
    p_id: String(fd.get("id") ?? ""), p_mode: mode, p_mitra: String(fd.get("mitra") ?? "").trim() || null,
    p_mitra_resi: String(fd.get("mitra_resi") ?? "").trim() || null, p_foto: String(fd.get("foto") ?? "") || null,
  });
  revalidatePath("/app/gudang");
  if (error) redirect(`/app/gudang?tab=terusan&e=${encodeURIComponent(error)}`);
  redirect(`/app/gudang?tab=terusan&ok=${encodeURIComponent(mode === "MITRA" ? "Diserahkan ke mitra ekspedisi dan tercatat di resi yang sama." : "Diteruskan dengan armada Kamil Logistik.")}`);
}

/** Kirim laporan shift hari ini ke aplikasi Pemilik. Sistem juga merekam otomatis tiap malam. */
export async function kirimLaporanShift() {
  const { error } = await staffRpc("shift_kirim");
  revalidatePath("/app");
  redirect(error ? `/app?e=${encodeURIComponent(error)}` : `/app?ok=${encodeURIComponent("Laporan shift terkirim ke Pemilik.")}`);
}
