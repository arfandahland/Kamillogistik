/** Rincian barang di resi: tidak wajib. Jumlah koli tetap angka yang dipegang sistem; rincian hanya menjelaskan isinya. */
export type BarisRincian = { nama: string; qty: number };

export const SISA_RINCIAN = "Belum dirinci";
/** Database menerima 30 baris; satu disisakan untuk baris sisa. */
export const MAKS_BARIS_RINCIAN = 29;

export function rapikanRincian(baris: BarisRincian[], koli: number): { rincian: BarisRincian[]; error?: undefined } | { rincian?: undefined; error: string } {
  const isi = baris.map((b) => ({ nama: b.nama.trim(), qty: b.qty || 0 })).filter((b) => b.nama || b.qty);
  if (isi.length === 0) return { rincian: [] };
  if (isi.length > MAKS_BARIS_RINCIAN) return { error: `Rincian barang paling banyak ${MAKS_BARIS_RINCIAN} baris.` };
  if (isi.some((b) => !Number.isInteger(b.qty) || b.qty < 0)) return { error: "Jumlah pada rincian barang harus angka bulat." };
  if (isi.some((b) => !b.nama)) return { error: "Isi nama barang pada tiap baris rincian yang ada jumlahnya." };
  const kosong = isi.filter((b) => b.qty === 0);
  const terisi = isi.reduce((a, b) => a + b.qty, 0);
  if (terisi > koli) return { error: `Jumlah rincian ${terisi}, lebih banyak dari jumlah barang ${koli}.` };
  if (kosong.length > 1) return { error: "Isi jumlah tiap baris rincian, atau sisakan hanya satu baris tanpa jumlah." };
  const sisa = koli - terisi;
  if (kosong.length === 1) {
    if (sisa < 1) return { error: `Jumlah rincian sudah ${koli} barang. Hapus nama di baris yang tanpa jumlah.` };
    kosong[0]!.qty = sisa;
  } else if (sisa > 0) isi.push({ nama: SISA_RINCIAN, qty: sisa });
  return { rincian: isi };
}
