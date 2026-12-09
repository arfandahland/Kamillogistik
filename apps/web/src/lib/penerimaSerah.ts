/**
 * Penerima serah terima yang disarankan sistem, menurut status resi dan cabangnya. Petugas cukup satu ketukan;
 * pilihan petugas lain tetap ada tetapi tersembunyi. Urutan peran = urutan prioritas.
 */
export type Petugas = { id: string; name: string; role: string; branchName: string | null };
type Aturan = { peran: string[]; di: "asal" | "tujuan" };
const ATURAN: Record<string, Aturan> = {
  CREATED: { peran: ["WAREHOUSE", "HUB_MANAGER"], di: "asal" },
  PICKED_UP: { peran: ["WAREHOUSE", "HUB_MANAGER"], di: "asal" },
  AT_ORIGIN_HUB: { peran: ["HUB_MANAGER", "WAREHOUSE"], di: "asal" },
  SORTED_INVOICED: { peran: ["HUB_MANAGER", "DEPO"], di: "asal" },
  LOADED: { peran: ["DEPO", "HUB_MANAGER"], di: "asal" },
  IN_TRANSIT_SEA: { peran: ["HUB_MANAGER", "WAREHOUSE"], di: "tujuan" },
  ARRIVED_DEST_PORT: { peran: ["HUB_MANAGER", "WAREHOUSE"], di: "tujuan" },
  AT_DEST_HUB: { peran: ["DRIVER"], di: "tujuan" },
};
const cocok = (cabang: string | null, kota: string) => !!cabang && cabang.toLowerCase().includes(kota.toLowerCase());

/** Satu petugas yang paling tepat menerima barang berikutnya, atau null bila tidak ada yang pasti (maka petugas memilih sendiri). */
export function penerimaDisarankan(status: string, pegang: { id?: string }, daftar: Petugas[], kotaAsal: string, kotaTujuan: string): Petugas | null {
  const a = ATURAN[status];
  if (!a) return null;
  const kota = a.di === "asal" ? kotaAsal : kotaTujuan;
  for (const peran of a.peran) {
    const calon = daftar.filter((u) => u.role === peran && cocok(u.branchName, kota) && u.id !== pegang.id);
    if (calon.length === 1) return calon[0]!;
    if (calon.length > 1) return null; // lebih dari satu: biarkan petugas memilih (tidak menebak)
  }
  return null;
}
