/** Lama barang menunggu di gudang hub: kuning mulai hari ke-3, merah mulai hari ke-5. */
export default function UmurHub({ hari }: { hari: number }) {
  return <span className={`pill ${hari >= 5 ? "bad" : hari >= 3 ? "warn" : ""}`}>{hari >= 3 ? "Tertahan " : ""}{hari <= 0 ? "Tiba hari ini" : `${hari} hari`}</span>;
}
