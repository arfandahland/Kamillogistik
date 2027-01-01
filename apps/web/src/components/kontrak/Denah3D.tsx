"use client";
import { useState } from "react";
import { angka, type Denah, type Ruang } from "@kamil/core";
import { HURUF } from "./DenahGambar";

const DINDING = 1.2; // tinggi dinding maket (meter), hanya untuk gambar
const MIRING = 0.55, TEGAK = 0.8;

type Titik = [number, number];
/** Putar titik denah terhadap pusat lalu jatuhkan ke layar (pandangan miring). z = tinggi. */
const proyeksi = (derajat: number, cx: number, cy: number) => {
  const a = (derajat * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return (x: number, y: number, z = 0) => {
    const dx = x - cx, dy = y - cy, X = dx * c - dy * s, Y = dx * s + dy * c;
    return { x: X, y: Y * MIRING - z * TEGAK, dalam: Y };
  };
};
const sudut = (r: Pick<Ruang, "x" | "y" | "l" | "p">): Titik[] => [[r.x, r.y], [r.x + r.l, r.y], [r.x + r.l, r.y + r.p], [r.x, r.y + r.p]];
const pintu = (r: Ruang) => /^pintu/i.test(r.nama);

function gambar(ruang: Ruang[], putar: number, alas: Pick<Ruang, "x" | "y" | "l" | "p">, skala: number) {
  const P = proyeksi(putar, alas.x + alas.l / 2, alas.y + alas.p / 2);
  const str = (t: { x: number; y: number }[]) => t.map((q) => `${(q.x * skala).toFixed(1)},${(q.y * skala).toFixed(1)}`).join(" ");
  const dinding = ruang.flatMap((r, i) => {
    const s = sudut(r), h = pintu(r) ? DINDING * 0.8 : DINDING;
    return s.map((a, j) => {
      const b = s[(j + 1) % 4]!;
      const t = [P(a[0], a[1]), P(b[0], b[1]), P(b[0], b[1], h), P(a[0], a[1], h)];
      return { i, sisi: j, dalam: (t[0]!.dalam + t[1]!.dalam) / 2, titik: str(t) };
    });
  }).sort((a, b) => a.dalam - b.dalam);
  return { P, str, dinding };
}

/** Maket 3D seluruh bangunan, bisa diputar. Warna ditulis langsung supaya ikut masuk ke PDF. */
export default function Denah3D({ denah: d, pilih, onPilih }: { denah: Denah; pilih?: number | null; onPilih?: (i: number) => void }) {
  const [putar, setPutar] = useState(-30);
  const [aktif, setAktif] = useState<number | null>(null);
  const sorot = pilih ?? aktif;
  const alas = { x: 0, y: 0, l: d.lebar, p: d.panjang };
  // Skala tetap untuk semua sudut putar, supaya gambar tidak membesar mengecil saat diputar.
  const r0 = Math.hypot(d.lebar, d.panjang) / 2, skala = 160 / (r0 || 1);
  const W = 360, H = Math.ceil((2 * r0 * MIRING + DINDING * TEGAK) * skala + 40);
  const { P, str, dinding } = gambar(d.ruang, putar, alas, skala);
  const muka = (["DEPAN", d.lebar / 2, d.panjang] as const);
  const depan = P(muka[1], muka[2] + 0.9);
  const klik = (i: number) => { setAktif(i); onPilih?.(i); };
  const r = sorot === null ? null : d.ruang[sorot] ?? null;
  return (
    <div className="kk-3d">
      <svg viewBox={`${-W / 2} ${-H / 2} ${W} ${H}`} role="img" aria-label={`Maket 3D denah ${angka(d.lebar)} kali ${angka(d.panjang)} meter`}>
        <polygon points={str(sudut(alas).map((t) => P(t[0], t[1])))} fill="#f6f1e8" stroke="#c96a05" strokeWidth={2.5} />
        {d.ruang.map((x, i) => <polygon key={i} points={str(sudut(x).map((t) => P(t[0], t[1])))} fill={i === sorot ? "#fbd9a5" : pintu(x) ? "#c96a05" : "#dcebe8"} stroke="#0d5246" strokeWidth={0.6} onClick={() => klik(i)} />)}
        {dinding.map((f) => <polygon key={`${f.i}-${f.sisi}`} points={f.titik} fill={f.i === sorot ? "#c96a05" : f.sisi % 2 ? "#0d5246" : "#17705f"} fillOpacity={f.i === sorot ? 0.55 : 0.28} stroke="#0d5246" strokeWidth={0.7} onClick={() => klik(f.i)} />)}
        {d.ruang.map((x, i) => {
          if (pintu(x)) return null;
          const t = P(x.x + x.l / 2, x.y + x.p / 2, 0.2);
          return <g key={i} onClick={() => klik(i)}><circle cx={t.x * skala} cy={t.y * skala} r={8} fill={i === sorot ? "#c96a05" : "#ffffff"} stroke="#0d5246" /><text x={t.x * skala} y={t.y * skala + 3.5} {...HURUF} fontSize={9.5} fill={i === sorot ? "#ffffff" : "#152033"}>{i + 1}</text></g>;
        })}
        <text {...HURUF} x={depan.x * skala} y={depan.y * skala + 4}>{muka[0]}</text>
      </svg>
      <label className="kk-putar">Putar maket<input type="range" min={-180} max={180} step={5} value={putar} onChange={(e) => setPutar(+e.target.value)} /></label>
      <p className="kk-kecil" aria-live="polite">{r ? <><b>{sorot! + 1}. {r.nama}</b>: lebar {angka(r.l)} m × panjang {angka(r.p)} m = {angka(r.l * r.p)} m²</> : "Ketuk bilik untuk melihat ukurannya. Tinggi dinding hanya ilustrasi."}</p>
    </div>
  );
}

/** Sketsa 3D kecil tiap bilik dengan ukurannya sendiri. */
export function BilikSatuan({ denah: d }: { denah: Denah }) {
  return (
    <ul className="kk-bilik">
      {d.ruang.map((r, i) => {
        if (pintu(r)) return null;
        const satu = { ...r, x: 0, y: 0 }, skala = 74 / (Math.hypot(r.l, r.p) || 1);
        const { P, str, dinding } = gambar([satu], -30, satu, skala);
        const bawah = sudut(satu).map((t) => P(t[0], t[1]));
        // Angka ditaruh di luar sisi depan (lebar) dan sisi kiri (panjang).
        const depan = P(r.l / 2, r.p), kiri = P(0, r.p / 2);
        return (
          <li key={i}>
            <svg viewBox="-80 -55 160 110" role="img" aria-label={`${r.nama}: ${angka(r.l)} kali ${angka(r.p)} meter`}>
              <polygon points={str(bawah)} fill="#dcebe8" stroke="#0d5246" strokeWidth={0.8} />
              {dinding.map((f) => <polygon key={f.sisi} points={f.titik} fill={f.sisi % 2 ? "#0d5246" : "#17705f"} fillOpacity={0.25} stroke="#0d5246" strokeWidth={0.7} />)}
              <text {...HURUF} x={depan.x * skala + 6} y={depan.y * skala + 13} fontSize={10}>{angka(r.l)} m</text>
              <text {...HURUF} x={kiri.x * skala - 18} y={kiri.y * skala + 8} fontSize={10}>{angka(r.p)} m</text>
            </svg>
            <b>{i + 1}. {r.nama}</b>
            <small>{angka(r.l * r.p)} m²</small>
          </li>
        );
      })}
    </ul>
  );
}
