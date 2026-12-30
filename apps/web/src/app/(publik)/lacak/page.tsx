import { metaSeo } from "@/lib/meta";
import type { Metadata } from "next";
import ResiForm from "@/components/ResiForm";
export const metadata: Metadata = metaSeo(
  "Cek Resi Pengiriman, Lacak Barang Online",
  "Lacak posisi barang Anda lewat nomor resi Kamil Logistik. Tanpa daftar dan tanpa login, lihat tahap pengiriman dan perkiraan tiba kapan saja.",
  "/lacak",
);
export default function Lacak() {
  return (
    <main className="wrap section">
      <div className="card">
        <h1>Cek posisi barang</h1>
        <p className="muted">Masukkan nomor resi, tidak perlu daftar atau masuk akun.</p>
        <ResiForm autoFocus />
      </div>
    </main>
  );
}
