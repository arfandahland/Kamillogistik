"use client";
import { useEffect, useRef, useState } from "react";
import { angka, arahPutar, luasRuang, sisiRuang, sudutBilik, tengahRuang, titikRuang, type Denah, type Ruang, type Titik } from "@kamil/core";
import { HURUF } from "./DenahGambar";

const DINDING = 1.2; // tinggi dinding maket (meter), hanya untuk gambar
const MIRING = 0.55, TEGAK = 0.8;

/** Putar titik denah terhadap pusat lalu jatuhkan ke layar (pandangan miring). z = tinggi. */
const proyeksi = (derajat: number, cx: number, cy: number) => {
  const a = (derajat * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return (x: number, y: number, z = 0) => {
    const dx = x - cx, dy = y - cy, X = dx * c - dy * s, Y = dx * s + dy * c;
    return { x: X, y: Y * MIRING - z * TEGAK, dalam: Y };
  };
};
const pintu = (r: Ruang) => /^pintu/i.test(r.nama);

function gambar(ruang: Ruang[], putar: number, alas: Ruang, skala: number) {
  const P = proyeksi(putar, alas.x + alas.l / 2, alas.y + alas.p / 2);
  const str = (t: { x: number; y: number }[]) => t.map((q) => `${(q.x * skala).toFixed(1)},${(q.y * skala).toFixed(1)}`).join(" ");
  const dinding = ruang.flatMap((r, i) => {
    const s = titikRuang(r), h = pintu(r) ? DINDING * 0.8 : DINDING;
    return s.map((a, j) => {
      const b = s[(j + 1) % s.length]!;
      const t = [P(a[0], a[1]), P(b[0], b[1]), P(b[0], b[1], h), P(a[0], a[1], h)];
      return { i, sisi: j, dalam: (t[0]!.dalam + t[1]!.dalam) / 2, titik: str(t) };
    });
  }).sort((a, b) => a.dalam - b.dalam);
  return { P, str, dinding };
}

const jepit = (n: number) => Math.min(1, Math.max(0, n));
const halus = (n: number) => { const t = jepit(n); return t * t * (3 - 2 * t); };
const campur = (a: number, b: number, t: number) => a + (b - a) * t;
// Urutan animasi (detik): garis batas, lalu bilik dibangun satu per satu, lalu tur ukuran tiap bilik.
const GARIS = 1.2, BANGUN = 3.4, TUR = 1.5;

const LAYAR = { latar: "#062c26", latar2: "#0d5246", kisi: "#3f8f7d", alas: "#0b3d34", batas: "#f59e0b", lantai: "#bfeee2", sorot: "#fbbf24", teks: "#ffffff", terang: [111, 211, 189], gelap: [20, 110, 92] };
const CETAK = { latar: "#ffffff", latar2: "#ffffff", kisi: "#d8e3e0", alas: "#f6f1e8", batas: "#c96a05", lantai: "#dcebe8", sorot: "#fbd9a5", teks: "#152033", terang: [200, 225, 219], gelap: [110, 160, 148] };

/** Maket 3D beranimasi seluruh bangunan, bisa diputar dengan jari. Warna ditulis langsung supaya ikut masuk ke PDF. */
export default function Denah3D({ denah: d, pilih, onPilih, otomatis = true }: { denah: Denah; pilih?: number | null; onPilih?: (i: number) => void; otomatis?: boolean }) {
  const bilik = d.ruang.map((r, i) => ({ r, i })).filter((x) => !pintu(x.r));
  const selesai = BANGUN + GARIS + bilik.length * TUR;
  const [waktu, setWaktu] = useState<number | null>(null); // null = diam pada tampilan akhir
  const [putar, setPutar] = useState(-30);
  const [aktif, setAktif] = useState<number | null>(null);
  const [cetak, setCetak] = useState(false);
  const kotak = useRef<HTMLDivElement>(null), seret = useRef<{ x: number; putar: number } | null>(null);

  // Mulai sendiri sekali saat maket terlihat. Pengguna yang mematikan animasi langsung melihat hasil akhir.
  useEffect(() => {
    const el = kotak.current;
    if (!el || !otomatis || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver((e) => { if (e[0]?.isIntersecting) { setWaktu(0); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [otomatis]);
  const main = waktu !== null;
  useEffect(() => {
    if (!main) return;
    let raf = 0, lalu = performance.now();
    const langkah = (kini: number) => {
      const dt = Math.min(0.1, (kini - lalu) / 1000); lalu = kini;
      setWaktu((w) => (w === null ? null : w + dt >= selesai ? null : w + dt));
      raf = requestAnimationFrame(langkah);
    };
    raf = requestAnimationFrame(langkah);
    return () => cancelAnimationFrame(raf);
  }, [main, selesai]);
  // Saat PDF dibuat: hentikan animasi dan pakai warna terang.
  useEffect(() => {
    const dengar = (e: Event) => { setWaktu(null); setCetak(Boolean((e as CustomEvent<boolean>).detail)); };
    window.addEventListener("kk-cetak", dengar);
    return () => window.removeEventListener("kk-cetak", dengar);
  }, []);

  const t = waktu ?? selesai;
  const urutTur = waktu === null || t < GARIS + BANGUN ? -1 : Math.floor((t - GARIS - BANGUN) / TUR);
  const sorot = urutTur >= 0 ? bilik[urutTur]?.i ?? null : waktu === null ? pilih ?? aktif : null;
  const miring = halus((t - GARIS) / BANGUN); // 0 = dilihat tegak dari atas (denah), 1 = maket miring
  const sudutPandang = waktu === null ? putar : campur(0, putar, miring);
  const tinggi = (urut: number) => halus((t - GARIS - (urut * (BANGUN * 0.65)) / Math.max(1, bilik.length)) / (BANGUN * 0.35));
  const w = cetak ? CETAK : LAYAR;

  const alas: Ruang = { nama: "", kondisi: "", x: 0, y: 0, l: d.lebar, p: d.panjang };
  const r0 = Math.hypot(d.lebar, d.panjang) / 2, skala = 140 / (r0 || 1);
  const W = 360, H = Math.ceil(2 * r0 * skala + 64);
  const a = (sudutPandang * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a), cx = d.lebar / 2, cy = d.panjang / 2;
  const ky = campur(1, MIRING, miring), kz = TEGAK * miring;
  const P = (x: number, y: number, z = 0) => { const dx = x - cx, dy = y - cy, Y = dx * sn + dy * c; return { x: (dx * c - dy * sn) * skala, y: (Y * ky - z * kz) * skala, dalam: Y }; };
  const str = (q: { x: number; y: number }[]) => q.map((k) => `${k.x.toFixed(1)},${k.y.toFixed(1)}`).join(" ");
  const datar = (b: Ruang, z = 0) => str(titikRuang(b).map((k) => P(k[0], k[1], z)));

  const dinding = d.ruang.flatMap((r, i) => {
    const urut = bilik.findIndex((x) => x.i === i), h = DINDING * (urut < 0 ? 0.8 * miring : tinggi(urut));
    if (h <= 0.01) return [];
    const s = titikRuang(r), arah = arahPutar(r);
    return s.map((u, j) => {
      const v = s[(j + 1) % s.length]!, jarak = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, q = [P(u[0], u[1]), P(v[0], v[1]), P(v[0], v[1], h), P(u[0], u[1], h)];
      // Cahaya dari kiri depan: sisi yang menghadap cahaya lebih terang.
      const n: Titik = [(arah * (v[1] - u[1])) / jarak, (-arah * (v[0] - u[0])) / jarak], nx = n[0] * c - n[1] * sn, ny = n[0] * sn + n[1] * c;
      const m = jepit(0.5 - nx * 0.4 + ny * 0.3);
      const warna = `rgb(${w.gelap.map((g, k) => Math.round(campur(g, w.terang[k]!, m))).join(",")})`;
      return { i, j, dalam: (q[0]!.dalam + q[1]!.dalam) / 2, titik: str(q), atas: [q[3]!, q[2]!] as const, warna };
    });
  }).sort((x, y) => x.dalam - y.dalam);

  /** Garis ukur di luar satu sisi, dengan angkanya. */
  const ukur = (x1: number, y1: number, x2: number, y2: number, teks: string, z: number, warna: string, kunci: string) => {
    const q = P(x1, y1, z), s2 = P(x2, y2, z), mx = (q.x + s2.x) / 2, my = (q.y + s2.y) / 2, lebar = teks.length * 5.6 + 8;
    return (
      <g key={kunci} pointerEvents="none">
        <line x1={q.x} y1={q.y} x2={s2.x} y2={s2.y} stroke={warna} strokeWidth={1.4} />
        {[q, s2].map((k, n) => <circle key={n} cx={k.x} cy={k.y} r={2.2} fill={warna} />)}
        <rect x={mx - lebar / 2} y={my - 8} width={lebar} height={15} rx={4} fill={cetak ? "#ffffff" : "#04211c"} stroke={warna} strokeWidth={0.8} />
        <text x={mx} y={my + 3} {...HURUF} fontSize={10} fill={w.teks}>{teks}</text>
      </g>
    );
  };
  const r = sorot === null ? null : d.ruang[sorot] ?? null;
  const klik = (i: number) => { setWaktu(null); setAktif(i); onPilih?.(i); };
  const muncul = halus(t / GARIS), keliling = 2 * (d.lebar + d.panjang) * skala * 1.5;
  const depan = P(cx, d.panjang + 0.9);

  return (
    <div className="kk-3d" ref={kotak}>
      <svg viewBox={`${-W / 2} ${-H / 2} ${W} ${H}`} role="img" aria-label={`Maket 3D denah ${angka(d.lebar)} kali ${angka(d.panjang)} meter`}
        onPointerDown={(e) => { seret.current = { x: e.clientX, putar }; }}
        onPointerMove={(e) => { if (seret.current && Math.abs(e.clientX - seret.current.x) > 6) { setWaktu(null); setPutar(Math.round(((seret.current.putar + (e.clientX - seret.current.x) * 0.6 + 540) % 360) - 180)); } }}
        onPointerUp={() => { seret.current = null; }} onPointerLeave={() => { seret.current = null; }} onPointerCancel={() => { seret.current = null; }}>
        <defs><radialGradient id="kk-langit" cx="50%" cy="45%" r="70%"><stop offset="0" stopColor={w.latar2} /><stop offset="1" stopColor={w.latar} /></radialGradient></defs>
        <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={14} fill="url(#kk-langit)" />
        <g stroke={w.kisi} strokeWidth={0.5} opacity={0.45 * muncul}>
          {Array.from({ length: Math.floor(d.lebar) + 1 }, (_, i) => { const q = P(i, 0), s2 = P(i, d.panjang); return <line key={`v${i}`} x1={q.x} y1={q.y} x2={s2.x} y2={s2.y} />; })}
          {Array.from({ length: Math.floor(d.panjang) + 1 }, (_, i) => { const q = P(0, i), s2 = P(d.lebar, i); return <line key={`h${i}`} x1={q.x} y1={q.y} x2={s2.x} y2={s2.y} />; })}
        </g>
        <polygon points={datar(alas)} fill={w.alas} fillOpacity={0.55} stroke={w.batas} strokeWidth={2.5} strokeDasharray={keliling} strokeDashoffset={keliling * (1 - muncul)} />
        {d.ruang.map((x, i) => <polygon key={i} points={datar(x)} fill={i === sorot ? w.sorot : pintu(x) ? w.batas : w.lantai} fillOpacity={muncul * (i === sorot ? 0.85 : 0.3)} stroke={w.lantai} strokeOpacity={muncul} strokeWidth={0.8} onClick={() => klik(i)} />)}
        {dinding.map((f) => (
          <g key={`${f.i}-${f.j}`} onClick={() => klik(f.i)}>
            <polygon points={f.titik} fill={f.i === sorot ? w.sorot : f.warna} fillOpacity={f.i === sorot ? 0.7 : 0.55} stroke={f.i === sorot ? w.sorot : f.warna} strokeWidth={0.6} />
            <line x1={f.atas[0].x} y1={f.atas[0].y} x2={f.atas[1].x} y2={f.atas[1].y} stroke={f.i === sorot ? "#fff7e0" : w.lantai} strokeWidth={f.i === sorot ? 2 : 1.3} />
          </g>
        ))}
        {bilik.map((x, urut) => {
          const h = tinggi(urut);
          if (h < 0.4 || x.i === sorot) return null; // bilik tersorot sudah punya garis ukur
          const [tx, ty] = tengahRuang(x.r), q = P(tx, ty, DINDING * h * 0.5);
          return <g key={x.i} opacity={h} onClick={() => klik(x.i)}><circle cx={q.x} cy={q.y} r={8} fill="#ffffff" stroke="#0d5246" /><text x={q.x} y={q.y + 3.5} {...HURUF} fontSize={9.5} fill="#152033">{x.i + 1}</text></g>;
        })}
        {r && !pintu(r) ? r.titik && r.titik.length <= 8 ? titikRuang(r).map((u, j, s) => { const v = s[(j + 1) % s.length]!; return ukur(u[0], u[1], v[0], v[1], `${angka(sisiRuang(r)[j]!)} m`, DINDING, w.sorot, `s${j}`); }) : <>
          {ukur(r.x, r.y + r.p, r.x + r.l, r.y + r.p, `${angka(r.l)} m`, DINDING, w.sorot, "l")}
          {ukur(r.x, r.y, r.x, r.y + r.p, `${angka(r.p)} m`, DINDING, w.sorot, "p")}
        </> : miring > 0.9 && <>
          {ukur(0, d.panjang + 0.35, d.lebar, d.panjang + 0.35, `${angka(d.lebar)} m`, 0, w.batas, "L")}
          {ukur(-0.35, 0, -0.35, d.panjang, `${angka(d.panjang)} m`, 0, w.batas, "P")}
        </>}
        <text x={depan.x} y={depan.y + 14} {...HURUF} fill={w.teks} opacity={muncul}>DEPAN</text>
      </svg>
      <div className="kk-kendali">
        <button type="button" onClick={() => { setAktif(null); setWaktu(main ? null : 0); }}>{main ? "■ Berhenti" : "▶ Putar animasi"}</button>
        <label className="kk-putar">Putar maket<input type="range" min={-180} max={180} step={5} value={putar} onChange={(e) => { setWaktu(null); setPutar(+e.target.value); }} /></label>
      </div>
      <p className="kk-kecil">{r ? <><b>{sorot! + 1}. {r.nama}</b>: {r.titik ? "bentuk bebas, muat dalam " : ""}lebar {angka(r.l)} m × panjang {angka(r.p)} m{r.titik ? ", luas" : " ="} {angka(luasRuang(r))} m²</> : "Ketuk bilik untuk melihat ukurannya, geser maket untuk memutar. Tinggi dinding hanya ilustrasi."}</p>
    </div>
  );
}

/** Sketsa 3D kecil tiap bilik dengan ukurannya sendiri. */
export function BilikSatuan({ denah: d }: { denah: Denah }) {
  return (
    <ul className="kk-bilik">
      {d.ruang.map((r, i) => {
        if (pintu(r)) return null;
        const satu = { ...r, x: 0, y: 0 }, skala = 74 / (Math.hypot(r.l, r.p) || 1), titik = sudutBilik(r), sisi = sisiRuang(r);
        const { P, str, dinding } = gambar([satu], -30, satu, skala);
        const bawah = titik.map((t) => P(t[0], t[1]));
        // Angka ditaruh di luar sisi depan (lebar) dan sisi kiri (panjang).
        const depan = P(r.l / 2, r.p), kiri = P(0, r.p / 2);
        // Angka sisi yang akan menimpa angka lain dilewati; semua sisi tetap tercantum di tabel ruang.
        const label: { x: number; y: number; teks: string }[] = [];
        if (r.titik && titik.length <= 8) titik.forEach((u, j) => {
          const v = titik[(j + 1) % titik.length]!, m = P((u[0] + v[0]) / 2, (u[1] + v[1]) / 2), q = { x: m.x * skala, y: m.y * skala + 3, teks: angka(sisi[j]!) };
          if (!label.some((k) => Math.abs(k.x - q.x) < 17 && Math.abs(k.y - q.y) < 9)) label.push(q);
        });
        return (
          <li key={i}>
            <svg viewBox="-80 -55 160 110" role="img" aria-label={`${r.nama}: ${angka(r.l)} kali ${angka(r.p)} meter`}>
              <polygon points={str(bawah)} fill="#dcebe8" stroke="#0d5246" strokeWidth={0.8} />
              {dinding.map((f) => <polygon key={f.sisi} points={f.titik} fill={f.sisi % 2 ? "#0d5246" : "#17705f"} fillOpacity={0.25} stroke="#0d5246" strokeWidth={0.7} />)}
              {label.length ? label.map((q, j) => <text key={j} {...HURUF} x={q.x} y={q.y} fontSize={8} stroke="#ffffff" strokeWidth={2.5} paintOrder="stroke">{q.teks}</text>) : <>
                <text {...HURUF} x={depan.x * skala + 6} y={depan.y * skala + 13} fontSize={10}>{angka(r.l)} m</text>
                <text {...HURUF} x={kiri.x * skala - 18} y={kiri.y * skala + 8} fontSize={10}>{angka(r.p)} m</text>
              </>}
            </svg>
            <b>{i + 1}. {r.nama}</b>
            <small>{angka(luasRuang(r))} m²</small>
          </li>
        );
      })}
    </ul>
  );
}
