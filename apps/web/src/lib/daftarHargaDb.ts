import { gantiDaftarHarga, type AsalHarga, type HargaBaris } from "@kamil/core";
import { publicRpcCached } from "@/lib/publicRpc";

type Baris = [no: number, asal: string, wilayah: string, kota: string, rate: number, minKg: number, eta: string];
const ASAL: string[] = ["JKT", "MKS", "BDG", "SUB"];

/** Memuat daftar harga dari database (cache 2 menit) ke daftar yang dipakai kalkulator dan API. Gagal atau kosong: isi bawaan di kode tetap dipakai. */
export async function muatDaftarHarga(): Promise<void> {
  const r = await publicRpcCached<Baris[]>("public_price_list", {}, 120, "daftar-harga");
  if (!Array.isArray(r) || r.length === 0) return;
  gantiDaftarHarga(r.filter((b) => ASAL.includes(b[1])).map(([no, asal, wilayah, kota, rate, minKg, eta]): HargaBaris => ({ no, asal: asal as AsalHarga, wilayah, kota, rate, minKg, eta })));
}
