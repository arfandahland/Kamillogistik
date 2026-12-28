"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const num = (fd: FormData, k: string): number | null => { const s = str(fd, k).replace(/\./g, "").replace(",", "."); return s === "" ? null : Number(s); };
const go = (kind: "ok" | "e", msg: string): never => redirect(`/app/kas?${kind}=${encodeURIComponent(msg)}`);

const kembali = (fd: FormData, error: string | null, ok: string): never => redirect(`/app/kas/${encodeURIComponent(str(fd, "id"))}?${error ? `e=${encodeURIComponent(error)}` : `ok=${encodeURIComponent(ok)}`}`);

/** Kasir atau Admin Keuangan Cabang menutup kas: pembayaran yang tercatat dikunci dan menunggu dicocokkan Finance Pusat. */
export async function tutupKas(fd: FormData) {
  const { data, error } = await staffRpc<{ selisih: number }>("kas_tutup", { p_tunai_hitung: num(fd, "dihitung"), p_note: str(fd, "catatan") || null });
  revalidatePath("/app", "layout");
  if (error) go("e", error);
  go("ok", data && data.selisih !== 0 ? "Kas ditutup dengan selisih dan dikirim ke Finance Pusat." : "Kas ditutup dan dikirim ke Finance Pusat.");
}

/** Finance Pusat mencocokkan penutupan kas cabang dengan mutasi dan setoran. */
async function cocokkan(fd: FormData, status: "DICOCOKKAN" | "SELISIH") {
  const { error } = await staffRpc("kas_cocokkan", { p_id: str(fd, "id"), p_status: status, p_note: str(fd, "catatan") || null });
  revalidatePath("/app", "layout");
  if (str(fd, "dari") === "rincian") kembali(fd, error, "Selisih diselesaikan.");
  if (error) go("e", error);
  go("ok", "Penutupan kas dicatat.");
}
export async function cocokkanKas(fd: FormData) { return cocokkan(fd, "DICOCOKKAN"); }
export async function selisihKas(fd: FormData) { return cocokkan(fd, "SELISIH"); }

export async function kirimPesanKas(fd: FormData) {
  const { error } = await staffRpc("kas_pesan", { p_id: str(fd, "id"), p_isi: str(fd, "isi") });
  revalidatePath("/app/kas");
  kembali(fd, error, "Pesan terkirim.");
}
export async function ajukanBA(fd: FormData) {
  const { error } = await staffRpc("kas_ba_ajukan", { p_id: str(fd, "id"), p_tindakan: str(fd, "tindakan"), p_jumlah: num(fd, "jumlah"), p_uraian: str(fd, "uraian") });
  revalidatePath("/app", "layout");
  kembali(fd, error, "Berita acara diajukan. Menunggu persetujuan Super Admin atau Pemilik.");
}
export async function putuskanBA(fd: FormData) {
  const setuju = str(fd, "putusan") === "setuju";
  const { error } = await staffRpc("kas_ba_putuskan", { p_ba: str(fd, "ba"), p_setuju: setuju, p_catatan: str(fd, "catatan") || null });
  revalidatePath("/app", "layout");
  kembali(fd, error, setuju ? "Berita acara disetujui." : "Berita acara ditolak.");
}
