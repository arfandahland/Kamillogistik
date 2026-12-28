"use client";
import { useEffect, useRef, useState } from "react";
import type { LatLngTuple, LayerGroup, Map as PetaLeaflet } from "leaflet";
import "leaflet/dist/leaflet.css";

export type TitikKota = { code: string; city: string; lat: number; lng: number; active: number; stuck: number };
export type Jalur = { id: string; code: string; from: string; to: string; status: string; late: boolean };
export type TitikDriver = { nama: string; lat: number; lng: number; menit: number; akurasi: number | null };

const lalu = (m: number) => (m < 1 ? "baru saja" : m < 60 ? `${m} menit lalu` : `${Math.round(m / 60)} jam lalu`);
/** Isi balon dibuat sebagai teks biasa (nama tidak pernah dibaca sebagai HTML). */
const balon = (judul: string, ...baris: string[]) => {
  const d = document.createElement("div");
  const b = document.createElement("b"); b.textContent = judul; d.appendChild(b);
  for (const t of baris) { const p = document.createElement("div"); p.textContent = t; d.appendChild(p); }
  return d;
};
/** Garis melengkung supaya rute antar pulau tidak menumpuk. */
const lengkung = (a: LatLngTuple, b: LatLngTuple): LatLngTuple[] => {
  const t: LatLngTuple = [(a[0] + b[0]) / 2 + Math.abs(b[1] - a[1]) * 0.14, (a[1] + b[1]) / 2];
  return Array.from({ length: 33 }, (_, i) => { const s = i / 32, r = 1 - s; return [r * r * a[0] + 2 * r * s * t[0] + s * s * b[0], r * r * a[1] + 2 * r * s * t[1] + s * s * b[1]] as LatLngTuple; });
};

export default function PetaNyata({ kota, jalur, driver }: { kota: TitikKota[]; jalur: Jalur[]; driver: TitikDriver[] }) {
  const wadah = useRef<HTMLDivElement>(null);
  const peta = useRef<PetaLeaflet | null>(null);
  const lapis = useRef<LayerGroup | null>(null);
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    let batal = false;
    import("leaflet").then((L) => {
      if (batal || !wadah.current || peta.current) return;
      const m = L.map(wadah.current, { worldCopyJump: true }).setView([-2.5, 118], 5);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>' }).addTo(m);
      lapis.current = L.layerGroup().addTo(m);
      const semua: LatLngTuple[] = [...kota, ...driver].map((p) => [p.lat, p.lng]);
      if (semua.length) m.fitBounds(semua, { padding: [36, 36], maxZoom: 12 });
      peta.current = m;
      setSiap(true);
    });
    return () => { batal = true; peta.current?.remove(); peta.current = null; lapis.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Data disegarkan berkala: hanya penandanya yang digambar ulang, geseran dan perbesaran pengguna tetap.
  useEffect(() => {
    if (!siap) return;
    import("leaflet").then((L) => {
      const g = lapis.current; if (!g) return;
      g.clearLayers();
      const by = new Map(kota.map((k) => [k.code, k]));
      for (const j of jalur) {
        const a = by.get(j.from), b = by.get(j.to); if (!a || !b) continue;
        L.polyline(lengkung([a.lat, a.lng], [b.lat, b.lng]), { className: `pjalur ${j.status === "IN_TRANSIT" ? "go" : ""} ${j.late ? "late" : ""}` })
          .bindPopup(balon(`${a.city} → ${b.city}`, j.code, j.late ? "Lewat perkiraan tiba" : "")).addTo(g);
      }
      for (const k of kota) {
        L.marker([k.lat, k.lng], { icon: L.divIcon({ className: "", iconSize: [30, 30], html: `<span class="pkota${k.active ? " on" : ""}${k.stuck ? " tahan" : ""}">${Number(k.active) || 0}</span>` }), title: k.city, alt: `Kota ${k.city}` })
          .bindTooltip(k.city, { permanent: true, direction: "bottom", offset: [0, 14], className: "pnama" })
          .bindPopup(balon(k.city, `${k.active} resi aktif`, k.stuck ? `${k.stuck} resi tertahan 24 jam lebih` : "Tidak ada yang tertahan")).addTo(g);
      }
      for (const d of driver) {
        L.marker([d.lat, d.lng], { icon: L.divIcon({ className: "", iconSize: [22, 22], html: `<span class="pdriver${d.menit > 10 ? " lama" : ""}"></span>` }), zIndexOffset: 1000, title: d.nama, alt: `Driver ${d.nama}` })
          .bindPopup(balon(d.nama, lalu(d.menit), d.akurasi ? `Ketelitian sekitar ${d.akurasi} m` : "")).addTo(g);
      }
    });
  }, [siap, kota, jalur, driver]);

  const fokus = (titik: { lat: number; lng: number }[]) => { if (titik.length) peta.current?.fitBounds(titik.map((p) => [p.lat, p.lng] as LatLngTuple), { padding: [36, 36], maxZoom: 15 }); };
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div ref={wadah} className="petanyata" role="region" aria-label="Peta posisi kota, muatan, dan driver" />
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="btn ghost sm" onClick={() => fokus([...kota, ...driver])}>Lihat semua</button>
        <button type="button" className="btn ghost sm" onClick={() => fokus(driver)} disabled={!driver.length}>Ke posisi driver</button>
      </div>
    </div>
  );
}
