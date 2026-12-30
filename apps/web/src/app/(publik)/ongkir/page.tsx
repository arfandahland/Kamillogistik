import { metaSeo } from "@/lib/meta";
import type { Metadata } from "next";
import Calculator from "@/components/Calculator";
import { ruteKalkulator } from "@/lib/ruteKalkulator";

export const metadata: Metadata = metaSeo(
  "Cek Ongkir Cargo: Hitung Biaya Kirim Barang",
  "Hitung perkiraan ongkos kirim dari Jakarta, Makassar, Bandung, dan Surabaya ke seluruh Indonesia. Isi berat dan ukuran barang, harga langsung muncul.",
  "/ongkir",
);

export default async function Ongkir({ searchParams }: { searchParams: Promise<{ dari?: string; ke?: string }> }) {
  const sp = await searchParams;
  const routes = await ruteKalkulator();

  return (
    <main className="wrap section">
      <div className="card" id="hitung">
        <h1>Hitung ongkir</h1>
        <p className="muted">Pilih kota, isi berat barang, lalu lihat perkiraan biayanya.</p>
        <Calculator routes={routes} initialOrigin={sp.dari?.toUpperCase()} initialDest={sp.ke?.toUpperCase()} />
      </div>
    </main>
  );
}
