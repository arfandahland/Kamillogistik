import type { Metadata } from "next";
import Icon from "@/components/Icon";
import AbsenForm from "@/components/AbsenForm";

export const metadata: Metadata = { title: "Absen Lapangan", robots: { index: false, follow: false, nocache: true }, referrer: "no-referrer" };

/** Absen untuk petugas yang langsung ke depo atau lokasi lain (tanpa QR kantor). Selfie dari kamera dan lokasi GPS wajib. */
export default function AbsenLapangan() {
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 16, paddingBottom: 40 }}>
      <p className="overline">Kamil Logistik · Absensi karyawan</p>
      <h1 style={{ marginTop: -6 }}>Absen lapangan</h1>
      <p className="abs-lap"><Icon name="pin" size={16} /> Untuk Anda yang langsung bertugas di depo atau lokasi lain dan tidak singgah ke kantor cabang. Selfie langsung dari kamera dan lokasi GPS wajib. Lokasi yang tidak dikenal ditandai untuk ditinjau HRD.</p>
      <AbsenForm lapangan />
    </main>
  );
}
