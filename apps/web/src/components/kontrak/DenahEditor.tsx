"use client";
import { useRef, useState } from "react";
import { BENTUK, angka, beriBentuk, bulatCm, cerminRuang, luasRuang, melewati, potongRuang, pakaiSudut, putarRuang, rapikanRuang, sisiRuang, sudutBilik, titikRuang, ubahUkuran, type Denah, type Ruang, type Titik } from "@kamil/core";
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

/** Atur denah dengan jari: ketuk ruang untuk memilih, geser untuk memindah, tarik titik sudut untuk mengubah ukuran atau bentuk. */
export default function DenahEditor({ awal, jumlahTtd, simpan }: { awal: Denah; jumlahTtd: number; simpan: (d: Denah) => Promise<string | null> }) {
  const [d, setD] = useState<Denah>(awal);
  const [pilih, setPilih] = useState<number | null>(null);
  const [sibuk, setSibuk] = useState(false), [galat, setGalat] = useState<string | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  // sudut: nomor titik yang ditarik pada bentuk bebas; -1 = pegangan ukuran; null = seluruh bilik dipindah.
  const seret = useRef<{ i: number; sudut: number | null; x: number; y: number; r: Ruang } | null>(null);
  const s = skala(d), W = d.lebar * s + TEPI * 2, H = d.panjang * s + TEPI * 2;

  const ganti = (i: number, r: Partial<Ruang>, rapikan = true) => setD((v) => ({ ...v, ruang: v.ruang.map((x, j) => (j === i ? (rapikan ? rapikanRuang({ ...x, ...r }, v.lebar, v.panjang) : { ...x, ...r }) : x)) }));
  const titik = (e: React.PointerEvent) => { const r = svg.current!.getBoundingClientRect(); return { x: ((e.clientX - r.left) * W) / r.width / s, y: ((e.clientY - r.top) * H) / r.height / s }; };
  const mulai = (e: React.PointerEvent, i: number, sudut: number | null, bilik = d.ruang[i]!) => {
    e.preventDefault(); e.stopPropagation(); svg.current!.setPointerCapture(e.pointerId);
    seret.current = { i, sudut, ...titik(e), r: bilik }; setPilih(i);
  };
  const pasang = (i: number, baru: Ruang) => setD((v) => ({ ...v, ruang: v.ruang.map((x, j) => (j === i ? baru : x)) }));
  /** Pakai bentuk baru; bangunan melebar bila tidak muat. */
  const muat = (i: number, baru: Ruang) => setD((v) => ({ ...v, ruang: v.ruang.map((x, j) => (j === i ? baru : x)), lebar: bulatCm(Math.max(v.lebar, baru.x + baru.l)), panjang: bulatCm(Math.max(v.panjang, baru.y + baru.p)) }));
  const gerak = (e: React.PointerEvent) => {
    const a = seret.current; if (!a) return;
    const t = titik(e), dx = t.x - a.x, dy = t.y - a.y;
    const g5 = (n: number) => Math.round(n * 20) / 20; // geseran jari melompat per 5 cm; angka persis diketik di bawah
    if (a.sudut === null) ganti(a.i, { x: g5(a.r.x + dx), y: g5(a.r.y + dy) });
    else if (a.sudut === -1) ganti(a.i, { l: Math.min(g5(a.r.l + dx), d.lebar - a.r.x), p: Math.min(g5(a.r.p + dy), d.panjang - a.r.y) });
    else {
      const jepit = (n: number, maks: number) => bulatCm(Math.min(Math.max(0, n), maks));
      pasang(a.i, pakaiSudut(a.r, titikRuang(a.r).map(([x, y], j): Titik => (j === a.sudut ? [jepit(x + g5(dx), d.lebar), jepit(y + g5(dy), d.panjang)] : [x, y]))));
    }
  };
  const tambah = (nama: string) => {
    const no = nama === "Bilik" ? ` ${d.ruang.filter((r) => /^bilik/i.test(r.nama)).length + 1}` : "";
    const pintu = nama === "Pintu";
    const baru = rapikanRuang({ nama: nama + no, kondisi: "", x: (d.lebar - (pintu ? 1 : 3)) / 2, y: pintu ? d.panjang : (d.panjang - 3) / 2, l: pintu ? 1 : 3, p: pintu ? 0.25 : 3 }, d.lebar, d.panjang);
    setD({ ...d, ruang: [...d.ruang, baru] }); setPilih(d.ruang.length);
  };
  // Bilik tidak dipotong diam-diam: bila ukuran yang diketik terlalu kecil, sebutkan bilik penghalangnya dan tawarkan memuatkannya.
  const [tolak, setTolak] = useState<{ kunci: "lebar" | "panjang"; n: number } | null>(null);
  const ubahBangunan = (kunci: "lebar" | "panjang", n: number) => {
    const batas = bulatCm(n);
    if (melewati(d.ruang, kunci, batas).length) return setTolak({ kunci, n: batas });
    setTolak(null); setD({ ...d, [kunci]: batas });
  };
  const muatkan = () => {
    if (!tolak) return;
    setD((v) => ({ ...v, [tolak.kunci]: tolak.n, ruang: v.ruang.map((r) => potongRuang(r, tolak.kunci, tolak.n)) }));
    setTolak(null);
  };
  const penghalang = tolak ? melewati(d.ruang, tolak.kunci, tolak.n) : [];
  /** Ukuran yang diketik dipakai apa adanya; bangunan melebar bila bilik tidak muat. */
  const ketik = (i: number, kunci: "l" | "p" | "x" | "y", n: number) => setD((v) => {
    const ruang = v.ruang.map((r, j) => (j !== i ? r : kunci === "l" || kunci === "p" ? ubahUkuran(r, kunci, n) : { ...r, [kunci]: bulatCm(n) })), a = ruang[i]!;
    return { ...v, ruang, lebar: bulatCm(Math.max(v.lebar, a.x + a.l)), panjang: bulatCm(Math.max(v.panjang, a.y + a.p)) };
  });
  const r = pilih === null ? null : d.ruang[pilih] ?? null;
  const meter = (kunci: "l" | "p" | "x" | "y", label: string) => r && (
    <InputMeter key={`${pilih}-${kunci}`} label={label} nilai={r[kunci]} min={kunci === "l" || kunci === "p" ? 0.1 : 0} onUbah={(n) => ketik(pilih!, kunci, n)} />
  );

  const sudut = r ? sudutBilik(r) : [];
  const ketikSudut = (j: number, sumbu: 0 | 1, n: number) => r && muat(pilih!, pakaiSudut(r, titikRuang(r).map((q, k): Titik => (k !== j ? q : sumbu === 0 ? [r.x + n, q[1]] : [q[0], r.y + n]))));
  /** Sisipkan titik sudut di tengah sisi j. */
  const tambahSudut = (j: number) => {
    const t = titikRuang(r!), u = t[j]!, v = t[(j + 1) % t.length]!;
    return pakaiSudut(r!, [...t.slice(0, j + 1), [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], ...t.slice(j + 1)]);
  };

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
      {tolak && penghalang.length > 0 && (
        <div className="kk-peringatan" role="alert">
          <p>{tolak.kunci === "lebar" ? "Lebar" : "Panjang"} belum diubah menjadi {angka(tolak.n)} m, karena ada bilik yang melewatinya: {penghalang.map((r) => `${r.nama} (sampai ${angka(bulatCm(tolak.kunci === "lebar" ? r.x + r.l : r.y + r.p))} m)`).join(", ")}.</p>
          <div className="kk-cepat">
            <button type="button" onClick={muatkan}>Potong bilik, jadikan {angka(tolak.n)} m</button>
            <button type="button" onClick={() => setTolak(null)}>Batal</button>
          </div>
        </div>
      )}
      <p className="kk-kecil">Ketuk ruang untuk memilih, geser untuk memindah, tarik titik jingga untuk mengubah ukuran, atau ketik angka persisnya (mis. 1,93). Untuk bentuk selain kotak, pilih Bentuk, lalu tarik titik sudutnya; titik + menambah sudut baru. Atas = belakang, bawah = depan.</p>
      <div className="kk-papan kk-denah">
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} onPointerMove={gerak} onPointerUp={() => { seret.current = null; }} onPointerCancel={() => { seret.current = null; }} onPointerDown={() => setPilih(null)}>
          <rect x={TEPI} y={TEPI} width={d.lebar * s} height={d.panjang * s} fill="none" stroke="#c96a05" strokeWidth={4} />
          {d.ruang.map((x, i) => <g key={i} className="geser" onPointerDown={(e) => mulai(e, i, null)}><IsiRuang r={x} s={s} pilih={i === pilih} /></g>)}
          {r && !r.titik && <circle cx={TEPI + (r.x + r.l) * s} cy={TEPI + (r.y + r.p) * s} r="11" className="pegang" onPointerDown={(e) => mulai(e, pilih!, -1)} />}
          {r?.titik && r.titik.length <= 12 && titikRuang(r).map((u, j, t) => {
            const v = t[(j + 1) % t.length]!, mx = TEPI + ((u[0] + v[0]) / 2) * s, my = TEPI + ((u[1] + v[1]) / 2) * s;
            if (Math.hypot(v[0] - u[0], v[1] - u[1]) * s < 34) return null;
            return (
              <g key={`t${j}`} className="tambah" onPointerDown={(e) => { const baru = tambahSudut(j); pasang(pilih!, baru); mulai(e, pilih!, j + 1, baru); }}>
                <circle cx={mx} cy={my} r="7" fill="#fff" stroke="#c96a05" strokeWidth={1.5} /><text x={mx} y={my + 4} {...HURUF} fontSize={12}>+</text>
              </g>
            );
          })}
          {r?.titik && titikRuang(r).map(([x, y], j) => (
            <g key={j} onPointerDown={(e) => mulai(e, pilih!, j)}>
              <circle cx={TEPI + x * s} cy={TEPI + y * s} r="9" className="pegang" />
              <text x={TEPI + x * s} y={TEPI + y * s + 3.5} {...HURUF} fontSize={9} fill="#fff" pointerEvents="none">{j + 1}</text>
            </g>
          ))}
          <text {...HURUF} x={W / 2} y={TEPI - 14}>BELAKANG</text><text {...HURUF} x={W / 2} y={H - TEPI + 24}>DEPAN</text>
        </svg>
      </div>
      <div className="kk-cepat"><span>Tambah:</span>{CEPAT.map((n) => <button type="button" key={n} onClick={() => tambah(n)}>{n}</button>)}</div>
      {r && (
        <fieldset className="kk-pilihan">
          <label>Nama ruang<input value={r.nama} onChange={(e) => ganti(pilih!, { nama: e.target.value }, false)} maxLength={30} /></label>
          <div className="kk-cepat"><span>Bentuk:</span>
            <button type="button" aria-pressed={!r.titik} onClick={() => pasang(pilih!, beriBentuk(r, "Kotak"))}>Kotak</button>
            {Object.keys(BENTUK).map((n) => <button type="button" key={n} onClick={() => pasang(pilih!, beriBentuk(r, n))}>{n}</button>)}
            <button type="button" onClick={() => pasang(pilih!, { ...r, titik: sudutBilik(r) })}>Bebas</button>
          </div>
          <div className="kk-cepat">
            <button type="button" onClick={() => muat(pilih!, putarRuang(r))}>Putar 90°</button>
            {r.titik && <button type="button" onClick={() => pasang(pilih!, cerminRuang(r))}>Cerminkan</button>}
          </div>
          <div className="kk-dua">{meter("l", "Lebar (m)")}{meter("p", "Panjang (m)")}</div>
          <div className="kk-dua">{meter("x", "Jarak dari kiri (m)")}{meter("y", "Jarak dari belakang (m)")}</div>
          {r.titik && (
            <div className="kk-sudut">
              <p className="kk-kecil">Luas {angka(luasRuang(r))} m². Angka di bawah dihitung dari pojok kiri belakang bilik.</p>
              {sudut.map((q, j) => (
                <div key={`${pilih}-${j}-${sudut.length}`}>
                  <InputMeter label={`Sudut ${j + 1}: ke kanan`} nilai={q[0]} min={0} onUbah={(n) => ketikSudut(j, 0, n)} />
                  <InputMeter label="ke depan" nilai={q[1]} min={0} onUbah={(n) => ketikSudut(j, 1, n)} />
                  <small>sisi {j + 1}–{((j + 1) % sudut.length) + 1}: {angka(sisiRuang(r)[j]!)} m</small>
                  <button type="button" aria-label={`Tambah sudut setelah sudut ${j + 1}`} onClick={() => pasang(pilih!, tambahSudut(j))}>+</button>
                  <button type="button" aria-label={`Hapus sudut ${j + 1}`} disabled={sudut.length <= 3} onClick={() => pasang(pilih!, pakaiSudut(r, titikRuang(r).filter((_, k) => k !== j)))}>×</button>
                </div>
              ))}
            </div>
          )}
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
