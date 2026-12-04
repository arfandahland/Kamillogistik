import Icon from "./Icon";

/** Jalur kiriman: kota asal ke kota tujuan, dengan armada (kapal/pesawat/truk) di titik perjalanan barang sekarang. */
export default function JalurKiriman({ asal, tujuan, pct, mode, selesai }: { asal: string; tujuan: string; pct: number; mode: "LAUT" | "DARAT" | "UDARA"; selesai: boolean }) {
  const p = Math.min(100, Math.max(0, pct));
  const ikon = mode === "UDARA" ? "plane" : mode === "DARAT" ? "truck" : "ship";
  return (
    <div className={`jalur${selesai ? " tiba" : ""}`} style={{ ["--p" as string]: `${p}%` }} role="img" aria-label={`Barang dari ${asal} ke ${tujuan}, sudah ${p}% perjalanan`}>
      <div className="jalur-rel">
        <i className="jalur-isi" />
        <span className="jalur-armada"><Icon name={ikon} size={18} /></span>
      </div>
      <div className="jalur-kota">
        <span><small>Dari</small><b>{asal}</b></span>
        <span><small>Ke</small><b>{tujuan}</b></span>
      </div>
    </div>
  );
}
