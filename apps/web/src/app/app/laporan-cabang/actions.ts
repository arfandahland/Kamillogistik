"use server";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";

export async function kirimLaporan(fd: FormData) {
  await requireRole(["KEPALA_CABANG"]);
  const jenis = fd.get("jenis") === "BULANAN" ? "BULANAN" : "HARIAN";
  const tgl = String(fd.get("tanggal") ?? "");
  const r = await staffRpc("kacab_laporan_kirim", { p_jenis: jenis, p_tanggal: tgl || null, p_catatan: String(fd.get("catatan") ?? "") });
  redirect(`/app/laporan-cabang?j=${jenis}&t=${encodeURIComponent(tgl)}&${r.error ? "e=" + encodeURIComponent(r.error) : "ok=" + encodeURIComponent("Laporan dikirim ke pusat.")}`);
}
