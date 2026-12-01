import { gantiCatatanHarga, gantiDaftarHarga, type AsalHarga, type HargaBaris, type InfoLayanan } from "@kamil/core";
import { publicRpcCached } from "@/lib/publicRpc";

type Baris = [no: number, asal: string, wilayah: string, kota: string, rate: number, minKg: number, eta: string, sheet: string];
type Catatan = [asal: string, sheet: string, layanan: string, lines: string[]];
const ASAL: string[] = ["JKT", "MKS", "BDG", "SUB"];

/** Memuat daftar harga dan catatan layanan dari database (cache 2 menit) ke daftar yang dipakai kalkulator dan API. Gagal atau kosong: isi bawaan di kode tetap dipakai. */
export async function muatDaftarHarga(): Promise<void> {
  const r = await publicRpcCached<{ rows: Baris[]; notes: Catatan[] }>("public_price_list_v2", {}, 120, "daftar-harga");
  if (!r || !Array.isArray(r.rows) || r.rows.length === 0) return;
  gantiDaftarHarga(r.rows.filter((b) => ASAL.includes(b[1])).map(([no, asal, wilayah, kota, rate, minKg, eta, sheet]): HargaBaris => ({ no, asal: asal as AsalHarga, wilayah, kota, rate, minKg, eta, sheet })));
  if (Array.isArray(r.notes)) {
    const peta: Record<string, InfoLayanan> = {};
    for (const [asal, sheet, layanan, lines] of r.notes) peta[`${asal}|${sheet}`] = { layanan, catatan: lines };
    gantiCatatanHarga(peta);
  }
}
