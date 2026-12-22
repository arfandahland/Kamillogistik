/** Tagihan perkiraan di resi (diisi Kasir saat membuat resi). Final tetap mengikuti timbang gudang tujuan dan invoice. */
export type Dasar = "TERBESAR" | "AKTUAL" | "VOLUME" | "KUBIKASI";
export type Tagihan = { dasar: Dasar; satuan: "KG" | "M3"; qty: number; tarif: number; ongkos: number; beratKg?: number; volumeKg?: number; m3?: number };

export const DASAR_LABEL: Record<string, string> = { TERBESAR: "Terbesar otomatis", AKTUAL: "Berat aktual", VOLUME: "Berat volume", KUBIKASI: "Kubikasi (m³)" };
export const TIPE_LABEL: Record<string, string> = { BIASA: "Retail (pelanggan biasa)", KORPORAT: "Korporat", MITRA: "Mitra" };
export const TIPE_SAH = ["BIASA", "KORPORAT", "MITRA"];

/** Pembagi berat volume standar kurir: udara 6000, darat dan laut 4000 (1 m³ = 250 kg). */
export const pembagi = (moda: string) => (moda === "UDARA" ? 6000 : 4000);
/** Kubikasi satu koli dalam m³: P × L × T (cm) / 1.000.000. */
export const kubikM3 = (p: number, l: number, t: number) => (p * l * t) / 1_000_000;

/** Hitung tagihan dari isian Kasir. Dipakai di layar (pratinjau) dan di server (angka resmi yang disimpan). */
export function hitungTagihan(i: { dasar: string; moda: string; beratKg: number; p: number; l: number; t: number; koli: number; tarif: number; minKg?: number; m3Total?: number }): Tagihan | null {
  const koli = Math.max(1, Math.floor(i.koli) || 1);
  const m3 = (i.m3Total ?? 0) > 0 ? i.m3Total! : i.p > 0 && i.l > 0 && i.t > 0 ? kubikM3(i.p, i.l, i.t) * koli : 0;
  const volumeKg = m3 > 0 ? (m3 * 1_000_000) / pembagi(i.moda) : 0;
  const dasar: Dasar = (["TERBESAR", "AKTUAL", "VOLUME", "KUBIKASI"] as const).find((d) => d === i.dasar) ?? "TERBESAR";
  const tarif = Math.max(0, Math.round(i.tarif) || 0);
  const minKg = i.minKg ?? 50;
  let satuan: "KG" | "M3" = "KG", qty = 0;
  if (dasar === "KUBIKASI") { satuan = "M3"; qty = Math.round(m3 * 1000) / 1000; }
  else if (dasar === "AKTUAL") qty = i.beratKg;
  else if (dasar === "VOLUME") qty = volumeKg;
  else qty = Math.max(i.beratKg, volumeKg);
  if (!(qty > 0) || !(tarif > 0)) return null;
  if (satuan === "KG") qty = Math.max(Math.ceil(qty), minKg);
  return { dasar, satuan, qty, tarif, ongkos: Math.round(qty * tarif), beratKg: i.beratKg || undefined, volumeKg: volumeKg ? Math.round(volumeKg * 10) / 10 : undefined, m3: m3 ? Math.round(m3 * 1000) / 1000 : undefined };
}
