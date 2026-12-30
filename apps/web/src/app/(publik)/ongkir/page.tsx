import { metaSeo } from "@/lib/meta";
import type { Metadata } from "next";
import Calculator from "@/components/Calculator";
import { muatDaftarHarga } from "@/lib/daftarHargaDb";
import { getPublicRoutes } from "@/lib/routes";
import { ASAL_HARGA, DAFTAR_HARGA, etaTengah, infoLayanan, kodeHarga } from "@kamil/core";

export const metadata: Metadata = metaSeo(
  "Cek Ongkir Cargo: Hitung Biaya Kirim Barang",
  "Hitung perkiraan ongkos kirim dari Jakarta, Makassar, Bandung, dan Surabaya ke seluruh Indonesia. Isi berat dan ukuran barang, harga langsung muncul.",
  "/ongkir",
);

export default async function Ongkir({ searchParams }: { searchParams: Promise<{ dari?: string; ke?: string }> }) {
  const sp = await searchParams;
  await muatDaftarHarga();
  const dariMaster = (await getPublicRoutes()) as any[];
  const kunci = (asal: string, kota: string) => `${asal}|${kota.toLowerCase()}`;
  // Daftar harga resmi (berkas PRICE LIST) menjadi acuan harga per kg yang tampil ke pelanggan. Tarif master per kg untuk kota yang sama digantikan;
  // pilihan master lain (misalnya per m3) tetap ada. Daftar ini tidak mengubah harga resi yang diisi Kasir.
  const ada = new Set<string>(DAFTAR_HARGA.map((h) => kunci(h.asal, h.kota)));
  // Beberapa kota muncul dua kali di berkas harga dengan tarif berbeda (misalnya Kota Depok di Jabodetabek dan di Jawa Barat). Semuanya ditampilkan;
  // di kalkulator nama wilayah ditambahkan supaya pilihannya jelas.
  const hitungKota = new Map<string, number>();
  for (const h of DAFTAR_HARGA) hitungKota.set(kunci(h.asal, h.kota), (hitungKota.get(kunci(h.asal, h.kota)) ?? 0) + 1);
  const unik = DAFTAR_HARGA;
  const namaKota = (h: (typeof DAFTAR_HARGA)[number]) => ((hitungKota.get(kunci(h.asal, h.kota)) ?? 0) > 1 ? `${h.kota} (${h.wilayah})` : h.kota);
  const master = dariMaster.filter((r) => !(r.basis === "PER_KG" && ada.has(kunci(r.origin.code, String(r.dest.city)))));
  const tambahan = unik.map((h) => ({
    slug: `daftar-${kodeHarga(h).toLowerCase()}`, origin: { code: h.asal, city: ASAL_HARGA[h.asal].kota }, dest: { code: kodeHarga(h), city: namaKota(h) },
    service: "DOOR_TO_DOOR", serviceTitle: infoLayanan(h).layanan, serviceHint: "", basis: "PER_KG", unitPrice: h.rate, minChargeable: h.minKg, etaDays: etaTengah(h.eta),
  }));
  // Arah sebaliknya (kota tujuan ke kota asal): sementara memakai tarif yang sama, dengan catatan konfirmasi di hasil hitung.
  const balik = [...unik].sort((a, b) => a.kota.localeCompare(b.kota, "id")).map((h) => ({
    slug: `daftar-balik-${kodeHarga(h).toLowerCase()}`, origin: { code: kodeHarga(h), city: namaKota(h) }, dest: { code: h.asal, city: ASAL_HARGA[h.asal].kota },
    service: "DOOR_TO_DOOR", serviceTitle: infoLayanan(h).layanan, serviceHint: "", basis: "PER_KG", unitPrice: h.rate, minChargeable: h.minKg, etaDays: etaTengah(h.eta),
  }));
  const routes = [...master, ...tambahan, ...balik];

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
