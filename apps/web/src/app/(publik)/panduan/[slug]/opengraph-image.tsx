import { ImageResponse } from "next/og";
import { ARTIKEL } from "@/lib/panduan";

export const alt = "Panduan Kamil Logistik";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 86400;

/** Gambar pratinjau tiap artikel panduan (WhatsApp, Facebook, Google Discover): judul artikel di atas latar teal merek. */
export default async function Og({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = ARTIKEL.find((x) => x.slug === slug);
  const judul = a?.title ?? "Panduan kirim barang cargo";
  const ukuran = judul.length > 70 ? 54 : judul.length > 45 ? 64 : 76;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, color: "#fff", background: "linear-gradient(135deg,#06352d,#0f6b5a 60%,#1d8a76)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, background: "#ffb347", color: "#3a2400", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 900 }}>K</div>
          <div style={{ fontSize: 38, fontWeight: 800 }}>Kamil Logistik</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 30, opacity: 0.85 }}>Panduan ekspedisi dan cargo</div>
          <div style={{ fontSize: ukuran, fontWeight: 900, lineHeight: 1.1 }}>{judul}</div>
        </div>
        <div style={{ fontSize: 28, opacity: 0.85 }}>Best Price, Best Service · Hitung ongkir dan lacak resi tanpa login</div>
      </div>
    ),
    size,
  );
}
