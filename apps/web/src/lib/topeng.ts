/** Privasi pelanggan: peran yang hanya memantau atau mengurus muatan tidak perlu melihat nomor HP dan alamat jalan lengkap. */
export const PERAN_TOPENG = ["OWNER", "MV", "MV_MASTER", "MARKETING", "DEPO"];
export const perluTopeng = (role: string) => PERAN_TOPENG.includes(role);

/** 081234567890 -> 0812****7890. Nomor pendek atau kosong ditutup seluruhnya. */
export function topengHp(hp: string | null | undefined): string {
  const d = String(hp ?? "").replace(/\D/g, "");
  if (d.length < 8) return "****";
  return `${d.slice(0, 4)}****${d.slice(-4)}`;
}

/** Budi Santoso -> B*** S******. Tiap kata hanya huruf pertama yang terlihat. Dipakai di semua resi cetak. */
export function topengNama(nama: string | null | undefined): string {
  const t = String(nama ?? "").trim();
  if (!t) return "****";
  return t.split(/\s+/).map((k) => (k.length <= 1 ? "*" : k[0] + "*".repeat(Math.min(k.length - 1, 8)))).join(" ");
}
