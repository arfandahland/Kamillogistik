"use client";
import { useRef, useState } from "react";
import { bulatCm, rapikanRuang, type Denah, type Ruang } from "@kamil/core";
import { HURUF, IsiRuang, TEPI, skala } from "./DenahGambar";
import Denah3D from "./Denah3D";
import InputMeter from "./InputMeter";

const CEPAT = ["Bilik", "Ruang depan", "Gudang", "WC", "Dapur", "Tangga", "Teras", "Pintu"];

/** Kecilkan foto di perangkat sebelum dikirim. */
async function kecilkan(f: File) {
  const g = await createImageBitmap(f);
  for (const [sisi, mutu] of [[1200, 0.7], [900, 0.6], [700, 0.5]] as const) {
    const s = Math.min(1, sisi / Math.max(g.width, g.height));
    const c = document.createElement("canvas"); c.width = Math.round(g.width * s); c.height = Math.round(g.height * s);
    c.getContext("2d")!.drawImage(g, 0, 0, c.width, c.height);
    const hasil = c.toDataURL("image/jpeg", mutu);
    if (hasil.length < 300_000) return hasil;
  }
  throw new Error("Foto terlalu besar");
}

/** Atur denah dengan jari: ketuk ruang untuk memilih, geser untuk memindah, tarik titik sudut untuk mengubah ukuran. */
export default function DenahEditor({ awal, jumlahTtd, simpan }: { awal: Denah; jumlahTtd: number; simpan: (d: Denah) => Promise<string | null> }) {
  const [d, setD] = useState<Denah>(awal);
  const [pilih, setPilih] = useState<number | null>(null);
  const [sibuk, setSibuk] = useState(false), [galat, setGalat] = useState<string | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const seret = useRef<{ i: number; ubah: boolean; x: number; y: number; r: Ruang } | null>(null);
  const s = skala(d), W = d.lebar * s + TEPI * 2, H = d.panjang * s + TEPI * 2;

  const ganti = (i: number, r: Partial<Ruang>, rapikan = true) => setD((v) => ({ ...v, ruang: v.ruang.map((x, j) => (j === i ? (rapikan ? rapikanRuang({ ...x, ...r }, v.lebar, v.panjang) : { ...x, ...r }) : x)) }));
  const titik = (e: React.PointerEvent) => { const r = svg.current!.getBoundingClientRect(); return { x: ((e.clientX - r.left) * W) / r.width / s, y: ((e.clientY - r.top) * H) / r.height / s }; };
  const mulai = (e: React.PointerEvent, i: number, ubah: boolean) => {
    e.preventDefault(); e.stopPropagation(); svg.current!.setPointerCapture(e.pointerId);
    seret.current = { i, ubah, ...titik(e), r: d.ruang[i]! }; setPilih(i);
  };
  const gerak = (e: React.PointerEvent) => {
    const a = seret.current; if (!a) return;
    const t = titik(e), dx = t.x - a.x, dy = t.y - a.y;
    const g5 = (n: number) => Math.round(n * 20) / 20; // geseran jari melompat per 5 cm; angka persis diketik di bawah
    ganti(a.i, a.ubah ? { l: Math.min(g5(a.r.l + dx), d.lebar - a.r.x), p: Math.min(g5(a.r.p + dy), d.panjang - a.r.y) } : { x: g5(a.r.x + dx), y: g5(a.r.y + dy) });
  };
  const tambah = (nama: string) => {
    const no = nama === "Bilik" ? ` ${d.ruang.filter((r) => /^bilik/i.test(r.nama)).length + 1}` : "";
    const pintu = nama === "Pintu";
    const baru = rapikanRuang({ nama: nama + no, kondisi: "", x: (d.lebar - (pintu ? 1 : 3)) / 2, y: pintu ? d.panjang : (d.panjang - 3) / 2, l: pintu ? 1 : 3, p: pintu ? 0.25 : 3 }, d.lebar, d.panjang);
    setD({ ...d, ruang: [...d.ruang, baru] }); setPilih(d.ruang.length);
  };
  // Bangunan tidak pernah mengecilkan bilik: bila lebih kecil dari isinya, ukurannya mengikuti bilik terluar.
  const ubahBangunan = (kunci: "lebar" | "panjang", n: number) => setD((v) => {
    const isi = Math.max(0, ...v.ruang.map((r) => (kunci === "lebar" ? r.x + r.l : r.y + r.p)));
    return { ...v, [kunci]: bulatCm(Math.max(n, isi)) };
  });
  /** Ukuran yang diketik dipakai apa adanya; bangunan melebar bila bilik tidak muat. */
  const ketik = (i: number, kunci: "l" | "p" | "x" | "y", n: number) => setD((v) => {
    const ruang = v.ruang.map((r, j) => (j === i ? { ...r, [kunci]: bulatCm(n) } : r)), a = ruang[i]!;
    return { ...v, ruang, lebar: bulatCm(Math.max(v.lebar, a.x + a.l)), panjang: bulatCm(Math.max(v.panjang, a.y + a.p)) };
  });
  const r = pilih === null ? null : d.ruang[pilih] ?? null;
  const meter = (kunci: "l" | "p" | "x" | "y", label: string) => r && (
    <InputMeter key={`${pilih}-${kunci}`} label={label} nilai={r[kunci]} min={kunci === "l" || kunci === "p" ? 0.1 : 0} onUbah={(n) => ketik(pilih!, kunci, n)} />
  );

  return (
    <form className="kk-form" onSubmit={async (e) => {
      e.preventDefault(); setSibuk(true); setGalat(null);
      const g = await simpan(d).catch(() => "Koneksi terputus. Coba lagi.");
      if (g) { setGalat(g); setSibuk(false); }
    }}>
      <div className="kk-dua">
        <InputMeter label="Lebar bangunan (m)" nilai={d.lebar} min={1} onUbah={(n) => ubahBangunan("lebar", n)} />
        <InputMeter label="Panjang ke belakang (m)" nilai={d.panjang} min={1} onUbah={(n) => ubahBangunan("panjang", n)} />
      </div>
      <p className="kk-kecil">Ketuk ruang untuk memilih, geser untuk memindah, tarik titik jingga untuk mengubah ukuran, atau ketik angka persisnya (mis. 1,93). Atas = belakang, bawah = depan.</p>
      <div className="kk-papan kk-denah">
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} onPointerMove={gerak} onPointerUp={() => { seret.current = null; }} onPointerCancel={() => { seret.current = null; }} onPointerDown={() => setPilih(null)}>
          <rect x={TEPI} y={TEPI} width={d.lebar * s} height={d.panjang * s} fill="none" stroke="#c96a05" strokeWidth={4} />
          {d.ruang.map((x, i) => <g key={i} className="geser" onPointerDown={(e) => mulai(e, i, false)}><IsiRuang r={x} s={s} pilih={i === pilih} /></g>)}
          {r && <circle cx={TEPI + (r.x + r.l) * s} cy={TEPI + (r.y + r.p) * s} r="11" className="pegang" onPointerDown={(e) => mulai(e, pilih!, true)} />}
          <text {...HURUF} x={W / 2} y={TEPI - 14}>BELAKANG</text><text {...HURUF} x={W / 2} y={H - TEPI + 24}>DEPAN</text>
        </svg>
      </div>
      <div className="kk-cepat"><span>Tambah:</span>{CEPAT.map((n) => <button type="button" key={n} onClick={() => tambah(n)}>{n}</button>)}</div>
      {r && (
        <fieldset className="kk-pilihan">
          <label>Nama ruang<input value={r.nama} onChange={(e) => ganti(pilih!, { nama: e.target.value }, false)} maxLength={30} /></label>
          <div className="kk-dua">{meter("l", "Lebar (m)")}{meter("p", "Panjang (m)")}</div>
          <div className="kk-dua">{meter("x", "Jarak dari kiri (m)")}{meter("y", "Jarak dari belakang (m)")}</div>
          <label>Kondisi (tampil di tabel)<input value={r.kondisi} onChange={(e) => ganti(pilih!, { kondisi: e.target.value }, false)} maxLength={120} /></label>
          <button type="button" className="kk-btn bahaya" onClick={() => { setD({ ...d, ruang: d.ruang.filter((_, j) => j !== pilih) }); setPilih(null); }}>Hapus ruang ini</button>
        </fieldset>
      )}
      <Denah3D denah={d} pilih={pilih} onPilih={setPilih} otomatis={false} />
      {(["depan", "belakang", "kiri", "kanan"] as const).map((k) => (
        <label key={k}>Batas {k} berbatasan dengan<input value={d[k]} onChange={(e) => setD({ ...d, [k]: e.target.value })} /></label>
      ))}
      <label>Foto atau sketsa denah asli (opsional)
        <input type="file" accept="image/*" onChange={async (e) => {
          const f = e.target.files?.[0]; if (!f) return;
          try { const foto = await kecilkan(f); setD((v) => ({ ...v, foto })); setGalat(null); } catch { setGalat("Foto tidak bisa dipakai. Coba foto lain."); }
        }} />
      </label>
      {d.foto && <div className="kk-foto"><img src={d.foto} alt="Denah asli" /><button type="button" className="kk-btn bahaya" onClick={() => setD({ ...d, foto: undefined })}>Buang foto</button></div>}
      {jumlahTtd > 0 && <p className="kk-peringatan">Menyimpan akan membatalkan {jumlahTtd} tanda tangan yang sudah ada. Semua harus tanda tangan ulang.</p>}
      {galat && <p className="kk-galat" role="alert">{galat}</p>}
      <button className="kk-btn utama" disabled={sibuk}>{sibuk ? "Menyimpan…" : "Simpan denah"}</button>
    </form>
  );
}
