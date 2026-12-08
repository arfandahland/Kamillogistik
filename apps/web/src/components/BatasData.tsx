/** Peringatan kecil bila hasil dari server mencapai batas jumlah baris: data lama mungkin tidak ikut tampil. */
export default function BatasData({ n, batas, satuan = "data" }: { n: number; batas: number; satuan?: string }) {
  if (n < batas) return null;
  return <p className="hint batas-data" role="status" style={{ margin: 0 }}>Menampilkan {batas} {satuan} terbaru. Yang lebih lama tidak ikut tampil; persempit dengan kolom cari agar ketemu.</p>;
}
