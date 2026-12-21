/** Istilah standar logistik yang dipakai di form resi dan invoice. Dipisah dari tampilan supaya Kasir, gudang, dan cetak memakai kata yang sama. */
export type Skema = "DTD" | "DTP" | "PTD" | "PTP";
export type Muatan = "LCL" | "FCL" | "LTL" | "FTL";
export type Kontainer = "20" | "40" | "40HC";

export const SKEMA: { v: Skema; t: string; d: string; jemput: boolean; antar: boolean }[] = [
  { v: "DTD", t: "DTD · Door to Door", d: "Dijemput di alamat pengirim, diantar sampai alamat penerima.", jemput: true, antar: true },
  { v: "DTP", t: "DTP · Door to Port", d: "Dijemput di alamat pengirim, penerima mengambil sendiri di gudang atau pelabuhan tujuan.", jemput: true, antar: false },
  { v: "PTD", t: "PTD · Port to Door", d: "Pengirim mengantar ke gudang atau pelabuhan asal, driver mengantar sampai alamat penerima.", jemput: false, antar: true },
  { v: "PTP", t: "PTP · Port to Port", d: "Antar gudang atau pelabuhan asal ke gudang atau pelabuhan tujuan saja.", jemput: false, antar: false },
];

export const MUATAN: { v: Muatan; t: string; d: string; moda: ("LAUT" | "UDARA" | "DARAT")[]; borongan: boolean }[] = [
  { v: "LCL", t: "LCL · Eceran (gabungan)", d: "Barang eceran, digabung dengan pengirim lain dalam satu kontainer.", moda: ["LAUT", "UDARA", "DARAT"], borongan: false },
  { v: "FCL", t: "FCL · Satu kontainer penuh", d: "Menyewa satu kontainer penuh khusus untuk satu pengirim.", moda: ["LAUT"], borongan: true },
  { v: "LTL", t: "LTL · Truk gabungan", d: "Muatan truk eceran, digabung dengan pengirim lain.", moda: ["DARAT"], borongan: false },
  { v: "FTL", t: "FTL · Satu truk penuh", d: "Menyewa satu truk penuh khusus untuk satu pengirim.", moda: ["DARAT"], borongan: true },
];

export const KONTAINER: { v: Kontainer; t: string; teu: number }[] = [
  { v: "20", t: "20 feet (1 TEU)", teu: 1 },
  { v: "40", t: "40 feet (1 FEU, 2 TEU)", teu: 2 },
  { v: "40HC", t: "40 feet High Cube (1 FEU, 2 TEU)", teu: 2 },
];

export const labelSkema = (v?: string) => SKEMA.find((s) => s.v === v)?.t ?? "";
export const labelMuatan = (v?: string) => MUATAN.find((s) => s.v === v)?.t ?? "";
export const labelKontainer = (v?: string) => KONTAINER.find((s) => s.v === v)?.t ?? "";

export const skemaSah = (v: unknown): v is Skema => SKEMA.some((s) => s.v === v);
export const muatanSah = (v: unknown): v is Muatan => MUATAN.some((s) => s.v === v);
export const kontainerSah = (v: unknown): v is Kontainer => KONTAINER.some((s) => s.v === v);

/** Komponen harga yang disarankan untuk invoice dari skema dan muatan. Hanya nama baris; angkanya tetap diisi Kasir. */
export function komponenHarga(skema?: string, muatan?: string, kontainer?: string): { baris: string[]; borongan: boolean } {
  const s = SKEMA.find((x) => x.v === skema);
  const m = MUATAN.find((x) => x.v === muatan);
  const baris: string[] = [];
  if (s?.jemput) baris.push("Ongkos jemput (first-mile)");
  if (m?.v === "FCL") baris.push(`Sewa kontainer ${labelKontainer(kontainer) || ""}`.trim());
  if (m?.v === "FTL") baris.push("Sewa truk penuh");
  if (s?.antar) baris.push("Ongkir antar ke alamat (last-mile)");
  return { baris, borongan: !!m?.borongan };
}
