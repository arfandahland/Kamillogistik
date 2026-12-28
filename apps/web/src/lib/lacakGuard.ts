import { cache } from "react";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { handleTrack } from "@kamil/core";
import { repo } from "@/lib/repo";
import { publicRpc } from "@/lib/publicRpc";

const MAKS_TIDAK_KETEMU = 40; // per 15 menit per alamat IP
const MAKS_PENCARIAN = 100; // nomor resi berurutan, jadi pencarian yang KETEMU pun dibatasi

const kunciIp = async (jenis: "t" | "a") => {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "tak-dikenal").split(",")[0]!.trim();
  return createHash("sha256").update(`${jenis}|${ip}`).digest("hex");
};

/**
 * Pelacakan resi dengan penjaga tebak-tebakan: pencarian yang TIDAK ketemu dihitung per alamat IP.
 * Setelah terlalu banyak (orang menebak nomor resi), pencarian dikunci sementara. Pengguna biasa tidak terpengaruh.
 * Gagal-aman: bila penjaga tidak tersedia, pelacakan tetap berjalan.
 * Dibungkus cache() supaya satu permintaan halaman hanya dihitung sekali.
 */
export const lacakDenganJaga = cache(async (resi: string): Promise<ReturnType<typeof handleTrack> extends Promise<infer R> ? R : never> => {
  const [key, semua] = await Promise.all([kunciIp("t"), kunciIp("a")]);
  const [lock, penuh] = await Promise.all([publicRpc<number>("login_guard_check", { p_key: key }), publicRpc<number>("login_guard_check", { p_key: semua })]);
  if (Number(lock) > 0 || Number(penuh) > 0) return { status: 429, body: { error: "Terlalu banyak pencarian dari jaringan ini. Tunggu sekitar 15 menit, atau hubungi kami lewat WhatsApp." } } as never;
  const [r] = await Promise.all([handleTrack(repo, resi), publicRpc("login_guard_fail", { p_key: semua, p_max: MAKS_PENCARIAN })]);
  if (r.status === 404) await publicRpc("login_guard_fail", { p_key: key, p_max: MAKS_TIDAK_KETEMU });
  return r;
});
