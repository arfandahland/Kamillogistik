import { angka, luasRuang, tengahRuang, titikRuang, type Denah } from "@kamil/core";

/** Skala denah: bangunan dimuat dalam 230 × 330 satuan gambar. */
export const skala = (d: { lebar: number; panjang: number }) => Math.min(230 / (d.lebar || 1), 330 / (d.panjang || 1));
export const TEPI = 45;
// Warna ditulis langsung di elemen: pembuat PDF tidak membawa gaya CSS ke dalam gambar SVG.
export const HURUF = { fill: "#152033", fontFamily: "system-ui, sans-serif", fontWeight: 600, fontSize: 11, textAnchor: "middle" as const };

export function IsiRuang({ r, s, pilih }: { r: Denah["ruang"][number]; s: number; pilih?: boolean }) {
  const w = r.l * s, h = r.p * s, pintu = /^pintu/i.test(r.nama);
  const huruf = Math.min(11, Math.max(7, w / Math.max(5, r.nama.length) * 1.7));
  const [tx, ty] = tengahRuang(r), cx = TEPI + tx * s, cy = TEPI + ty * s;
  return (
    <>
      <polygon points={titikRuang(r).map(([x, y]) => `${TEPI + x * s},${TEPI + y * s}`).join(" ")} strokeLinejoin="round" fill={pintu ? "#c96a05" : "#e6efed"} stroke={pilih || pintu ? "#c96a05" : "#0d5246"} strokeWidth={pilih ? 3 : 1} />
      {!pintu && h >= 14 && <text x={cx} y={cy + (h >= 30 ? -2 : 4)} {...HURUF} fontSize={huruf}>{r.nama}</text>}
      {!pintu && h >= 30 && <text x={cx} y={cy + 11} {...HURUF} fontSize={9} fontWeight={400} fill="#5b667c">{r.titik ? `${angka(luasRuang(r))} m²` : `${angka(r.l)} × ${angka(r.p)}`}</text>}
    </>
  );
}

export default function DenahGambar({ denah: d }: { denah: Denah }) {
  const s = skala(d), w = d.lebar * s, h = d.panjang * s, W = w + TEPI * 2, H = h + TEPI * 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: Math.min(360, W * 1.15) }} role="img" aria-label={`Denah bangunan ${angka(d.lebar)} kali ${angka(d.panjang)} meter`}>
      <rect x={TEPI} y={TEPI} width={w} height={h} fill="none" stroke="#c96a05" strokeWidth={4} />
      {d.ruang.map((r, i) => <g key={i}><IsiRuang r={r} s={s} /></g>)}
      <text {...HURUF} x={W / 2} y={TEPI - 14}>BELAKANG · {angka(d.lebar)} m</text>
      <text {...HURUF} x={W / 2} y={H - TEPI + 24}>DEPAN · {angka(d.lebar)} m</text>
      <text {...HURUF} transform={`translate(${TEPI - 16} ${H / 2}) rotate(-90)`}>KIRI · {angka(d.panjang)} m</text>
      <text {...HURUF} transform={`translate(${W - TEPI + 16} ${H / 2}) rotate(90)`}>KANAN · {angka(d.panjang)} m</text>
    </svg>
  );
}
