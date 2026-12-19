/** Kerangka pemuat berkilau, pengganti layar putih kosong. */
export default function Skeleton({ baris = 3, tinggi = 16 }: { baris?: number; tinggi?: number }) {
  return <div className="skel" aria-busy="true" aria-label="Memuat">{Array.from({ length: baris }, (_, i) => <span key={i} style={{ height: tinggi, width: i === baris - 1 ? "60%" : "100%" }} />)}</div>;
}
