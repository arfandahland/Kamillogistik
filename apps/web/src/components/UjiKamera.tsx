"use client";
import { useEffect, useMemo, useRef, useState } from "react";

type Pt = { x: number; y: number };
type Seg = { a: Pt; b: Pt; label: string };
type Dim = "P" | "L" | "T";
const NAMA: Record<Dim, string> = { P: "Panjang", L: "Lebar", T: "Tinggi" };
const ACUAN = [
  { v: "8.56", t: "Kartu ATM / KTP (8,56 cm)" },
  { v: "29.7", t: "Kertas A4 sisi panjang (29,7 cm)" },
  { v: "21", t: "Kertas A4 sisi pendek (21 cm)" },
  { v: "30", t: "Penggaris 30 cm" },
];
type Catatan = { t: number; est: Record<Dim, number>; nyata: Record<Dim, number> };
const KUNCI = "kamil.ujikamera.v1";
const num = (s: string) => { const n = Number(s.replace(",", ".")); return Number.isFinite(n) && s.trim() !== "" ? n : null; };
const f1 = (n: number) => n.toLocaleString("id-ID", { maximumFractionDigits: 1 });

/** PROTOTIPE UJI saja: ukur barang dari foto dengan benda acuan. Tidak menyimpan apa pun ke resi atau basis data; catatan uji hanya di peramban ini. */
export default function UjiKamera() {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [acuan, setAcuan] = useState(ACUAN[0]!.v);
  const [pxPerCm, setPxPerCm] = useState<number | null>(null);
  const [segs, setSegs] = useState<Seg[]>([]);
  const [tunda, setTunda] = useState<Pt | null>(null);
  const [target, setTarget] = useState<"acuan" | Dim>("acuan");
  const [est, setEst] = useState<Partial<Record<Dim, number>>>({});
  const [nyata, setNyata] = useState<Record<Dim, string>>({ P: "", L: "", T: "" });
  const [log, setLog] = useState<Catatan[]>([]);
  useEffect(() => { try { const x = localStorage.getItem(KUNCI); if (x) setLog(JSON.parse(x)); } catch { /* abaikan */ } }, []);

  useEffect(() => {
    const c = kanvas.current; if (!c || !img) return;
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext("2d"); if (!g) return;
    g.drawImage(img, 0, 0);
    const tebal = Math.max(3, img.naturalWidth / 260);
    const gambar = (a: Pt, b: Pt, warna: string, label: string) => {
      g.strokeStyle = warna; g.fillStyle = warna; g.lineWidth = tebal;
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
      for (const p of [a, b]) { g.beginPath(); g.arc(p.x, p.y, tebal * 1.8, 0, 7); g.fill(); }
      g.font = `bold ${tebal * 6}px sans-serif`; g.fillText(label, (a.x + b.x) / 2 + tebal * 2, (a.y + b.y) / 2 - tebal * 2);
    };
    for (const s of segs) gambar(s.a, s.b, s.label.startsWith("Acuan") ? "#ffd400" : "#2ee6d0", s.label);
    if (tunda) { g.fillStyle = "#ff4d6d"; g.beginPath(); g.arc(tunda.x, tunda.y, tebal * 2.2, 0, 7); g.fill(); }
  }, [img, segs, tunda]);

  const muat = (f: File | undefined) => {
    if (!f) return;
    const im = new Image(); const url = URL.createObjectURL(f);
    im.onload = () => { setImg(im); setSegs([]); setTunda(null); setPxPerCm(null); setTarget("acuan"); };
    im.src = url;
  };
  const tap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = kanvas.current; if (!c || !img) return;
    const r = c.getBoundingClientRect();
    const p = { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
    if (!tunda) { setTunda(p); return; }
    const px = Math.hypot(p.x - tunda.x, p.y - tunda.y);
    if (target === "acuan") {
      const cm = num(acuan); if (!cm || px < 5) { setTunda(null); return; }
      setPxPerCm(px / cm); setSegs((s) => [...s.filter((x) => !x.label.startsWith("Acuan")), { a: tunda, b: p, label: `Acuan ${acuan} cm` }]); setTarget("P");
    } else if (pxPerCm) {
      const cm = px / pxPerCm; setEst((v) => ({ ...v, [target]: Math.round(cm * 10) / 10 }));
      setSegs((s) => [...s.filter((x) => x.label.slice(0, 1) !== target), { a: tunda, b: p, label: `${target} ${f1(cm)} cm` }]);
      setTarget(target === "P" ? "L" : target === "L" ? "T" : "T");
    }
    setTunda(null);
  };
  const lengkap = est.P != null && est.L != null && est.T != null;
  const simpan = () => {
    const n = { P: num(nyata.P), L: num(nyata.L), T: num(nyata.T) };
    if (!lengkap || n.P == null || n.L == null || n.T == null) return;
    const baru = [...log, { t: Date.now(), est: est as Record<Dim, number>, nyata: n as Record<Dim, number> }];
    setLog(baru); try { localStorage.setItem(KUNCI, JSON.stringify(baru)); } catch { /* abaikan */ }
    setEst({}); setNyata({ P: "", L: "", T: "" }); setImg(null); setSegs([]); setPxPerCm(null);
  };
  const ringkas = useMemo(() => {
    if (!log.length) return null;
    const selisih = log.flatMap((x) => (["P", "L", "T"] as Dim[]).map((d) => Math.abs(x.est[d] - x.nyata[d])));
    const volErr = log.map((x) => Math.abs((x.est.P * x.est.L * x.est.T) / (x.nyata.P * x.nyata.L * x.nyata.T) - 1) * 100);
    return { n: log.length, rata: selisih.reduce((a, b) => a + b, 0) / selisih.length, maks: Math.max(...selisih), vol: volErr.reduce((a, b) => a + b, 0) / volErr.length };
  }, [log]);
  const hapus = () => { setLog([]); try { localStorage.removeItem(KUNCI); } catch { /* abaikan */ } };

  return (
    <div className="stack">
      <div className="banner" role="note"><b>Hanya untuk uji coba.</b> Hasil ukur di sini tidak disimpan ke resi dan tidak mengubah data timbang. Catatan uji hanya tersimpan di HP/peramban ini.</div>
      <section className="card stack">
        <h2 className="cardh">1. Foto barang bersama benda acuan</h2>
        <p className="hint" style={{ margin: 0 }}>Letakkan benda acuan (misalnya kartu ATM) rata di <b>bidang yang sama</b> dengan sisi barang yang diukur, lalu foto tegak lurus dari atas atau dari depan. Satu foto cukup untuk satu atau dua ukuran; foto lain untuk ukuran sisanya.</p>
        <label className="tbjudul" htmlFor="acuan"><small>Benda acuan</small></label>
        <select id="acuan" value={acuan} onChange={(e) => setAcuan(e.target.value)}>{ACUAN.map((a) => <option key={a.v} value={a.v}>{a.t}</option>)}</select>
        <input type="file" accept="image/*" capture="environment" onChange={(e) => muat(e.target.files?.[0])} aria-label="Ambil foto barang" />
      </section>
      {img && (
        <section className="card stack">
          <h2 className="cardh">2. Ketuk dua ujung</h2>
          <p style={{ margin: 0, minHeight: "3em" }}><b>{target === "acuan" ? `Ketuk kedua ujung benda acuan (${acuan} cm)` : `Ketuk kedua ujung ${NAMA[target].toLowerCase()} barang`}</b>{tunda ? " — tinggal satu ketukan lagi." : "."}</p>
          <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
            <button type="button" className="btn ghost" onClick={() => { setTarget("acuan"); setTunda(null); }}>Ulangi acuan</button>
            {(["P", "L", "T"] as Dim[]).map((d) => <button key={d} type="button" className={`btn ${target === d ? "" : "ghost"}`} disabled={!pxPerCm} onClick={() => { setTarget(d); setTunda(null); }}>{NAMA[d]}{est[d] != null ? `: ${f1(est[d]!)}` : ""}</button>)}
          </div>
          <canvas ref={kanvas} onPointerDown={tap} style={{ display: "block", width: "100%", height: "auto", alignSelf: "start", aspectRatio: `${img.naturalWidth} / ${img.naturalHeight}`, touchAction: "manipulation", borderRadius: 12 }} aria-label="Foto untuk diukur" />
        </section>
      )}
      {(lengkap || Object.keys(est).length > 0) && (
        <section className="card stack">
          <h2 className="cardh">3. Bandingkan dengan meteran</h2>
          <div className="tb3">
            {(["P", "L", "T"] as Dim[]).map((d) => (
              <label key={d}><small>{NAMA[d]} (kamera {est[d] != null ? f1(est[d]!) : "-"})</small><span className="tbkecil"><input inputMode="decimal" placeholder="meteran" value={nyata[d]} onChange={(e) => setNyata((v) => ({ ...v, [d]: e.target.value }))} /><i>cm</i></span></label>
            ))}
          </div>
          <button type="button" className="btn" disabled={!lengkap || !num(nyata.P) || !num(nyata.L) || !num(nyata.T)} onClick={simpan}>Catat hasil uji ini</button>
        </section>
      )}
      <section className="card stack">
        <h2 className="cardh">Hasil uji di HP ini</h2>
        {!ringkas ? <p className="hint" style={{ margin: 0 }}>Belum ada catatan. Ukur 20 sampai 30 barang berbeda supaya angkanya bisa dipercaya.</p> : (
          <>
            <dl className="infogrid">
              <div><dt>Jumlah uji</dt><dd>{ringkas.n} barang</dd></div>
              <div><dt>Selisih rata-rata</dt><dd>{f1(ringkas.rata)} cm</dd></div>
              <div><dt>Selisih terbesar</dt><dd>{f1(ringkas.maks)} cm</dd></div>
              <div><dt>Salah volume rata-rata</dt><dd>{f1(ringkas.vol)}%</dd></div>
            </dl>
            <p className="hint" style={{ margin: 0 }}>{ringkas.vol <= 5 && ringkas.maks <= 2 ? "Cukup baik untuk dipakai sebagai usulan ukuran (tetap bisa dikoreksi)." : "Belum cukup akurat untuk dipakai menagih. Perbaiki cara memotret atau pakai meteran."}</p>
            <button type="button" className="btn ghost" onClick={hapus}>Hapus catatan uji</button>
          </>
        )}
      </section>
    </div>
  );
}
