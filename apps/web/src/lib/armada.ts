export type Kendaraan = { id: string; cabangId: string; cabang: string; plat: string; jenis: string; kg: number | null; cbm: number | null; status: "SIAP" | "SERVIS" | "RUSAK" | "NONAKTIF";
  stnk: string | null; kir: string | null; asuransi: string | null; servis: string | null; catatan: string | null };
export type DaftarArmada = { hariIni: string; cabang: { id: string; nama: string }[]; items: Kendaraan[] };
export const ST_ARMADA: Record<string, string> = { SIAP: "Siap", SERVIS: "Sedang servis", RUSAK: "Rusak", NONAKTIF: "Nonaktif" };
const SURAT = [["stnk", "STNK"], ["kir", "KIR"], ["asuransi", "Asuransi"], ["servis", "Servis"]] as const;
/** Surat atau servis yang sudah lewat, atau jatuh tempo dalam 30 hari. */
export function jatuhTempo(k: Kendaraan, hariIni: string) {
  if (k.status === "NONAKTIF") return [];
  return SURAT.flatMap(([f, nama]) => {
    const t = k[f];
    if (!t) return [];
    const sisa = Math.round((Date.parse(t) - Date.parse(hariIni)) / 86_400_000);
    return sisa > 30 ? [] : [{ nama, tanggal: t, sisa, teks: sisa < 0 ? `${nama} lewat ${-sisa} hari` : sisa === 0 ? `${nama} jatuh tempo hari ini` : `${nama} ${sisa} hari lagi` }];
  });
}
