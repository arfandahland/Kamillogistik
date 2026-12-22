"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import { waLink } from "@/lib/brand";
import BtPrint from "./BtPrint";
import { cetakBersih } from "@/lib/cetakBersih";

export type LabelData = {
  resi: string; kode: string; jenis: "induk" | "barang"; item: number | null; total: number; berat: number | null;
  asal: string; tujuan: string; kotaAsal: string; kotaTujuan: string; moda: string; modaKode: "LAUT" | "DARAT" | "UDARA";
  masuk: "PICKUP" | "DROPOFF"; masukLabel: string; penerima: string; hpPenerima: string | null; alamat: string | null;
  pengirim: string; hpPengirim: string | null; tanggal: string; korporat: string | null; pelanggan?: string; lacak: string; bar: string; qr: string; isi?: string | null; rapuh?: boolean;
  tagihan?: { tipe: string; dasar: string; rumus: string; biayaLain: number; total: number } | null; varian?: "marking" | "master" | "banyak"; manifest?: string | null; layanan?: string | null; cbm?: number | null; beratTotal?: number | null;
};

type Ukuran = "10x15" | "76x100" | "76x50" | "a6" | "a4" | "lembar";
const UKURAN: Record<Ukuran, { nama: string; ket: string; w: number; h: number; page: string; cols: number }> = {
  "10x15": { nama: "10 × 15 cm", ket: "Printer label (thermal)", w: 100, h: 150, page: "100mm 150mm", cols: 1 },
  "76x100": { nama: "76 × 100 mm", ket: "Printer label standar 76 mm", w: 76, h: 100, page: "76mm 100mm", cols: 1 },
  "76x50": { nama: "76 × 50 mm", ket: "Setengah label 76×100, untuk barang banyak", w: 76, h: 50, page: "76mm 50mm", cols: 1 },
  a6: { nama: "A6", ket: "Kertas A6 / stiker besar", w: 105, h: 148, page: "105mm 148mm", cols: 1 },
  a4: { nama: "A4, 4 label per lembar", ket: "Printer kantor biasa", w: 98, h: 140, page: "A4", cols: 2 },
  lembar: { nama: "Lembar potong (atur sendiri)", ket: "Printer biasa (Epson L3250 dll.): 4 label per kertas, tinggal digunting", w: 210, h: 297, page: "210mm 297mm", cols: 1 },
};

/** Pengaturan lembar potong: ukuran kertas, jumlah kolom dan baris, margin. Disimpan di peramban kasir supaya tidak diatur ulang tiap cetak. */
type Lembar = { kertas: "a4" | "a5" | "f4" | "a6" | "custom"; kw: number; kh: number; kolom: number; baris: number; margin: number; garis: boolean; lewati: number; putar: boolean };
const KERTAS: Record<Exclude<Lembar["kertas"], "custom">, { nama: string; w: number; h: number }> = {
  a4: { nama: "A4 (210×297)", w: 210, h: 297 }, a5: { nama: "A5 (148×210)", w: 148, h: 210 }, f4: { nama: "F4/Folio (215×330)", w: 215, h: 330 }, a6: { nama: "A6 (105×148)", w: 105, h: 148 },
};
const LEMBAR_AWAL: Lembar = { kertas: "a4", kw: 210, kh: 297, kolom: 2, baris: 2, margin: 5, garis: true, lewati: 0, putar: false };
const PRESET: { nama: string; kolom: number; baris: number }[] = [{ nama: "2 per lembar", kolom: 1, baris: 2 }, { nama: "4 per lembar", kolom: 2, baris: 2 }, { nama: "6 per lembar", kolom: 2, baris: 3 }, { nama: "8 per lembar (pas)", kolom: 2, baris: 4 }];
/** Ukuran asli tiap jenis label (mm); di lembar potong label diskalakan sampai pas di kotaknya. */
const ASAL: Record<string, [number, number]> = { banyak: [76, 50], marking: [76, 100], master: [100, 150], barang: [100, 150], induk: [100, 150], semua: [100, 150] };
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, Number.isFinite(n) ? n : a));

/** Satu kotak potong di lembar: label ditaruh di tengah dan diperbesar/diperkecil supaya pas, perbandingan tetap. */
function KotakPotong({ d, cw, ch, bw, bh, garis, putar }: { d: LabelData | null; cw: number; ch: number; bw: number; bh: number; garis: boolean; putar: boolean }) {
  const s = (putar ? Math.min(cw / bh, ch / bw) : Math.min(cw / bw, ch / bh)) * 0.985;
  return (
    <div className={`lcell${garis ? " garis" : ""}`}>
      {d && (
        <div className={`lcellin${bw === 76 && bh === 100 ? " s76" : ""}`} style={{ ["--lw" as string]: `${bw}mm`, ["--lh" as string]: `${bh}mm`, width: `${bw}mm`, height: `${bh}mm`, zoom: s, transform: putar ? "rotate(90deg)" : undefined }}>
          <Label d={d} />
        </div>
      )}
    </div>
  );
}

function LembarPotong({ isi, l, bw, bh }: { isi: (LabelData | null)[]; l: Lembar; bw: number; bh: number }) {
  const cw = (l.kw - 2 * l.margin) / l.kolom, ch = (l.kh - 0.6 - 2 * l.margin) / l.baris;
  return (
    <div className="lsheet" style={{ width: `${l.kw}mm`, height: `${l.kh - 0.6}mm`, padding: `${l.margin}mm`, gridTemplateColumns: `repeat(${l.kolom}, 1fr)`, gridTemplateRows: `repeat(${l.baris}, 1fr)` }}>
      {isi.map((d, i) => <KotakPotong key={i} d={d} cw={cw} ch={ch} bw={bw} bh={bh} garis={l.garis} putar={l.putar} />)}
    </div>
  );
}
const MM = 3.7795;
const pasang = (l: LabelData[]) => { const o: [LabelData, LabelData | undefined][] = []; for (let i = 0; i < l.length; i += 2) o.push([l[i]!, l[i + 1]]); return o; }; // piksel per mm

/** Marking ringkas: hanya kode, tujuan, koli ke-n, dan manifest. Tanpa nama, HP, atau alamat, jadi aman ditempel di ratusan koli. */
function LabelMarking({ d }: { d: LabelData }) {
  const bagian = d.kode.split("-");
  return (
    <div className={`lbl lmark moda-${d.modaKode.toLowerCase()}`}>
      <header className="lh1">
        <img src="/logo.webp" alt="" width={560} height={445} />
        <span><b>KAMIL LOGISTIK</b><small>EXPRESS · kamillogistik.com</small></span>
        <em className="lmoda">{d.moda}</em>
      </header>
      <div className="lroute"><b>{d.asal}</b><span aria-hidden="true">➜</span><b>{d.tujuan}</b></div>
      <div className="lcities">{d.kotaAsal} → {d.kotaTujuan}</div>
      <div className="lmkqr" role="img" aria-label={`QR ${d.kode}`} dangerouslySetInnerHTML={{ __html: d.qr }} />
      <div className="lcode" aria-label={d.kode}>{bagian.map((b, i) => <span key={i}>{b}{i < bagian.length - 1 ? "-" : ""}</span>)}</div>
      <div className="lmkkoli"><b>KOLI {d.item}</b><span>dari {d.total}</span></div>
      <footer className="lfoot">
        <span className="linfo">
          {d.manifest && <b>Manifest {d.manifest}</b>}
          <small>{[d.berat != null ? `${d.berat.toLocaleString("id-ID")} kg` : null, d.layanan, d.rapuh ? "RAPUH" : null].filter(Boolean).join(" · ")}</small>
        </span>
      </footer>
    </div>
  );
}

/** Label banyak koli 76×50 mm (setengah label 76×100). Kode resi di atas, kode manifest di bawahnya, koli ke-n besar, barcode + QR, logo, slogan, dan ringkasan isi. Nama sudah ditutup bintang, tanpa alamat jalan. */
function LabelBanyak({ d }: { d: LabelData }) {
  const detail = [d.moda, d.berat != null ? `${d.berat.toLocaleString("id-ID")} kg` : null, d.isi ? `Isi: ${d.isi}` : null, d.rapuh ? "RAPUH" : null].filter(Boolean).join(" · ");
  return (
    <div className={`lbl lhalf moda-${d.modaKode.toLowerCase()}`}>
      <header className="lhh">
        <img src="/logo.webp" alt="" width={560} height={445} />
        <span><b>KAMIL LOGISTIK</b><i>Best Price · Best Service</i></span>
        <em className="lhroute">{d.asal}<u aria-hidden="true">➜</u>{d.tujuan}</em>
      </header>
      <div className="lhmid">
        <div className="lhqr" role="img" aria-label={`QR ${d.kode}`} dangerouslySetInnerHTML={{ __html: d.qr }} />
        <div className="lhinfo">
          <span className="lhresi"><b>{d.kode}</b></span>
          <div className="lhbar" role="img" aria-label={`Barcode ${d.kode}`} dangerouslySetInnerHTML={{ __html: d.bar.replace(/<svg /, '<svg preserveAspectRatio="none" ') }} />
          <span className="lhkoli"><i className="lhk">KOLI</i><b>{d.item ?? "-"}</b><em>/ {d.total}</em></span>
        </div>
      </div>
      <div className="lhmf"><i className="lhk">MANIFEST</i><b>{d.manifest ?? "belum masuk manifest"}</b></div>
      <div className="lhdet"><span><b>{d.pengirim}</b> ➜ <b>{d.penerima}</b></span><span>{detail} · {d.tanggal}</span></div>
      {d.pelanggan && <div className="lhpel">{d.pelanggan}</div>}
    </div>
  );
}

/** Dua label 76×50 dalam satu lembar 76×100, dipisah garis kotak. */
function LembarDua({ a, b }: { a: LabelData; b?: LabelData }) {
  return (
    <div className="lpair">
      <Label d={a} />
      {b ? <Label d={b} /> : <div className="lbl lhalf lkosong" aria-hidden="true" />}
    </div>
  );
}

/** Resi induk (master waybill): satu lembar rangkuman untuk audit bongkar muat, ditempel pada barang TERAKHIR yang masuk. Nama tanpa nomor HP dan alamat jalan. */
function LabelMaster({ d }: { d: LabelData }) {
  const baris: [string, string][] = [
    ["Resi", d.resi],
    ["Manifest", d.manifest ?? "belum masuk manifest"],
    ["Rute", `${d.kotaAsal} → ${d.kotaTujuan} (${d.asal}-${d.tujuan}) · ${d.moda}`],
    ["Layanan", d.layanan ?? "-"],
    ["Total koli", `${d.total} koli`],
    ["Berat aktual", d.beratTotal != null ? `${d.beratTotal.toLocaleString("id-ID")} kg` : "belum ditimbang semua"],
    ["Volume (CBM)", d.cbm != null ? `${d.cbm.toLocaleString("id-ID", { maximumFractionDigits: 3 })} CBM` : "belum diukur semua"],
    ["Pengirim", d.pengirim],
    ["Penerima", d.penerima],
    ["Isi", `${d.isi ?? "-"}${d.rapuh ? " · RAPUH" : ""}`],
    ...(d.tagihan ? [["Tagihan", `Rp${d.tagihan.total.toLocaleString("id-ID")} (${d.tagihan.dasar}, ${d.tagihan.rumus}${d.tagihan.biayaLain ? ` + biaya lain Rp${d.tagihan.biayaLain.toLocaleString("id-ID")}` : ""}) · estimasi, final mengikuti timbang gudang tujuan`] as [string, string]] : []),
    ["Tanggal", d.tanggal],
  ];
  return (
    <div className={`lbl lmaster moda-${d.modaKode.toLowerCase()}`}>
      <header className="lh1">
        <img src="/logo.webp" alt="" width={560} height={445} />
        <span><b>RESI INDUK</b><small>MASTER WAYBILL · KAMIL LOGISTIK</small></span>
        <em className="lmoda">{d.moda}</em>
      </header>
      <div className="lmtag">TEMPEL PADA BARANG TERAKHIR YANG MASUK</div>
      <div className="lmbody">
        <div className="lqr" role="img" aria-label={`QR ${d.resi}`} dangerouslySetInnerHTML={{ __html: d.qr }} />
        <dl>{baris.map(([k, v]) => (<span key={k} className="lmrow"><dt>{k}</dt><dd>{v}</dd></span>))}</dl>
      </div>
      <div className="lmcek"><span>Koli diterima ____ / {d.total}</span><span>Petugas: __________</span><span>Paraf: ______</span></div>
      <small className="llacak">Audit bongkar muat: cocokkan jumlah koli, berat, dan CBM dengan manifest.</small>
    </div>
  );
}

function Label({ d }: { d: LabelData }) {
  if (d.varian === "banyak") return <LabelBanyak d={d} />;
  if (d.varian === "marking") return <LabelMarking d={d} />;
  if (d.varian === "master") return <LabelMaster d={d} />;
  const bagian = d.kode.split("-");
  return (
    <div className={`lbl moda-${d.modaKode.toLowerCase()}`}>
      <header className="lh1">
        <img src="/logo.webp" alt="" width={560} height={445} />
        <span><b>KAMIL LOGISTIK</b><small>EXPRESS · kamillogistik.com</small><i className="lslogan">Best Price · Best Service</i></span>
        <em className="lmoda">{d.moda}</em>
      </header>
      <div className="lroute"><b>{d.asal}</b><span aria-hidden="true">➜</span><b>{d.tujuan}</b></div>
      <div className="lcities">{d.kotaAsal} → {d.kotaTujuan}</div>
      {d.pelanggan && <div className="lpel">{d.pelanggan}</div>}
      <div className="lbar" role="img" aria-label={`Barcode ${d.kode}`} dangerouslySetInnerHTML={{ __html: d.bar }} />
      <div className="lcode" aria-label={d.kode}>{bagian.map((b, i) => <span key={i}>{b}{i < bagian.length - 1 ? "-" : ""}</span>)}</div>
      <div className="lmid">
        <div className="lqr" role="img" aria-label={`QR ${d.kode}`} dangerouslySetInnerHTML={{ __html: d.qr }} />
        <dl>
          <dt>Penerima</dt><dd><b>{d.penerima}</b>{d.hpPenerima ? ` · ${d.hpPenerima}` : ""}</dd>
          {d.alamat && (<><dt>Alamat</dt><dd className="lalamat">{d.alamat}</dd></>)}
          {d.isi && (<><dt>Isi</dt><dd>{d.isi}{d.rapuh ? " · RAPUH" : ""}</dd></>)}
          <dt>Pengirim</dt><dd>{d.pengirim}{d.hpPengirim ? ` · ${d.hpPengirim}` : ""}</dd>
          {d.tagihan && (d.jenis === "induk" || d.total === 1) && (<><dt>Tagihan</dt><dd className="ltagih"><b>Rp{d.tagihan.total.toLocaleString("id-ID")}</b> <small>estimasi · {d.tagihan.dasar} · {d.tagihan.tipe}</small></dd></>)}
        </dl>
      </div>
      <footer className="lfoot">
        <span className="lbox" title={d.masukLabel}>{d.masuk === "PICKUP" ? "J" : "A"}</span>
        <span className="linfo">
          <b>{d.jenis === "barang" ? `Barang ${d.item} dari ${d.total}` : `Resi induk · ${d.total} barang`}</b>
          <small>{d.berat != null ? `${d.berat.toLocaleString("id-ID")} kg · ` : ""}{d.masukLabel}{d.korporat ? ` · ${d.korporat}` : ""}</small>
          <small>{d.tanggal}</small>
        </span>
        {d.jenis === "barang" && <span className="lkoli" aria-label={`Barang ${d.item} dari ${d.total}`}><small>BARANG</small><b>{d.item}</b><i>/ {d.total}</i></span>}
      </footer>
      <small className="llacak">Lacak: {d.lacak.replace(/^https?:\/\//, "")} · pindai QR</small>
    </div>
  );
}

/** `induks` dipakai cetak gabungan: label induk tiap resi yang digabung (labels[0] tetap induk pertama, sisanya koli semua resi berurutan). */
export default function LabelStudio({ labels, resiId, jenisAwal, induks }: { labels: LabelData[]; resiId: string; jenisAwal?: "induk"; induks?: LabelData[] }) {
  const induk = labels[0]!, barang = labels.slice(1);
  const [ukuran, setUkuran] = useState<Ukuran>("10x15");
  const [jenis, setJenis] = useState<"barang" | "marking" | "master" | "induk" | "semua" | "banyak">(jenisAwal ? jenisAwal : barang.length > 1 ? "marking" : barang.length > 0 ? "barang" : "induk");
  const [pilih, setPilih] = useState<Set<number>>(() => new Set(barang.map((_, i) => i)));
  const [salin, setSalin] = useState(1);
  const [cara, setCara] = useState<"komputer" | "bluetooth">("komputer");
  useEffect(() => { try { if (localStorage.getItem("kamil.cara") === "bluetooth") setCara("bluetooth"); } catch { /* abaikan */ } }, []);
  const pilihCara = (c: "komputer" | "bluetooth") => { setCara(c); try { localStorage.setItem("kamil.cara", c); } catch { /* abaikan */ } };
  const [info, setInfo] = useState("");
  const wrap = useRef<HTMLDivElement>(null);
  const [skala, setSkala] = useState(1);
  const [lm, setLm] = useState<Lembar>(LEMBAR_AWAL);
  useEffect(() => { try { const t = localStorage.getItem("kamil.lembar"); if (t) setLm({ ...LEMBAR_AWAL, ...JSON.parse(t), lewati: 0 }); } catch { /* abaikan */ } }, []);
  const ubahLm = (p: Partial<Lembar>) => setLm((o) => { const n = { ...o, ...p }; if (p.kertas && p.kertas !== "custom") { n.kw = KERTAS[p.kertas].w; n.kh = KERTAS[p.kertas].h; } n.kolom = clamp(Math.round(n.kolom), 1, 6); n.baris = clamp(Math.round(n.baris), 1, 10); n.kw = clamp(n.kw, 40, 600); n.kh = clamp(n.kh, 40, 900); n.margin = clamp(n.margin, 0, 30); n.lewati = clamp(Math.round(n.lewati), 0, n.kolom * n.baris - 1); try { localStorage.setItem("kamil.lembar", JSON.stringify({ ...n, lewati: 0 })); } catch { /* abaikan */ } return n; });
  useEffect(() => { try { if (localStorage.getItem("kamil.ukuran") === "lembar") setUkuran("lembar"); } catch { /* abaikan */ } }, []);
  const pilihUkuran = (k: Ukuran) => { setUkuran(k); try { localStorage.setItem("kamil.ukuran", k === "lembar" ? "lembar" : ""); } catch { /* abaikan */ } };
  const lembarMode = ukuran === "lembar";
  const u = lembarMode ? { ...UKURAN.lembar, w: lm.kw, h: lm.kh, page: `${lm.kw}mm ${lm.kh}mm` } : UKURAN[ukuran];
  const dua = jenis === "banyak" && ukuran === "76x100";

  const daftar = useMemo(() => {
    const out: LabelData[] = [];
    for (let c = 0; c < salin; c++) {
      if (jenis === "master") { (induks ?? [induk]).forEach((x) => out.push({ ...x, varian: "master" })); continue; }
      if (jenis === "induk" || jenis === "semua") out.push(...(induks ?? [induk]));
      if (jenis === "banyak") barang.forEach((b, i) => { if (pilih.has(i)) out.push({ ...b, varian: "banyak" }); });
      if (jenis === "marking") barang.forEach((b, i) => { if (pilih.has(i)) out.push({ ...b, varian: "marking" }); });
      if (jenis === "barang" || jenis === "semua") barang.forEach((b, i) => { if (pilih.has(i)) out.push(b); });
    }
    return out;
  }, [jenis, pilih, salin, induk, induks, barang]);

  const [bw, bh] = ASAL[jenis] ?? [76, 50];
  const perLembar = lm.kolom * lm.baris;
  const lembarList = useMemo(() => {
    if (!lembarMode) return [] as (LabelData | null)[][];
    const isi: (LabelData | null)[] = [...Array(lm.lewati).fill(null), ...daftar];
    const out: (LabelData | null)[][] = [];
    for (let i = 0; i < isi.length; i += perLembar) { const g = isi.slice(i, i + perLembar); while (g.length < perLembar) g.push(null); out.push(g); }
    return out;
  }, [lembarMode, daftar, lm.lewati, perLembar]);
  const PRATINJAU = 4;

  useLayoutEffect(() => {
    const el = wrap.current; if (!el) return;
    const hitung = () => setSkala(Math.min(1, (el.clientWidth || 360) / (u.w * u.cols * MM + 8 * (u.cols - 1))));
    hitung(); const ro = new ResizeObserver(hitung); ro.observe(el); return () => ro.disconnect();
  }, [u.w, u.cols]);

  useEffect(() => { if (!info) return; const t = setTimeout(() => setInfo(""), 3500); return () => clearTimeout(t); }, [info]);

  async function salinKode() {
    try { await navigator.clipboard.writeText(induk.resi); setInfo("Kode resi disalin."); } catch { setInfo("Salin manual: " + induk.resi); }
  }
  const togglePilih = (i: number) => setPilih((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  const sheetRef = useRef<HTMLDivElement>(null);
  /** Halaman uji: kotak persis ukuran label dengan penggaris 50 mm. Bila hasil cetak tidak setebal ukurannya, pengaturan kertas/skala printer yang salah, bukan aplikasi. */
  const cetakUji = () => {
    const w = u.w, h = u.h;
    const d = document.createElement("div");
    d.className = "sheet printonly";
    d.style.cssText = "display:grid;margin:0;padding:0";
    d.innerHTML = `<div style="width:${w - 0.6}mm;height:${h - 0.6}mm;border:0.6mm solid #000;box-sizing:border-box;position:relative;font:3.4mm/1.3 sans-serif;color:#000;padding:2mm"><b>UJI UKURAN ${w} × ${h} mm</b><br>Garis di bawah harus tepat 50 mm bila diukur penggaris.<div style="margin-top:3mm;width:50mm;height:0;border-top:0.8mm solid #000"></div><div style="position:absolute;left:0;top:0;width:10mm;height:10mm;border-right:0.4mm solid #000;border-bottom:0.4mm solid #000"></div><div style="position:absolute;right:0;bottom:0;width:10mm;height:10mm;border-left:0.4mm solid #000;border-top:0.4mm solid #000"></div><div style="position:absolute;left:2mm;bottom:2mm">Pojok kiri atas dan kanan bawah harus terlihat utuh.</div></div>`;
    document.body.appendChild(d);
    cetakBersih(d, u.page, "0");
    setTimeout(() => d.remove(), 8000);
  };
  const cetak = () => cetakBersih(sheetRef.current, u.page, ukuran === "a4" ? "6mm" : "0");
  const wa = waLink(`Halo, ini kode resi pengiriman Anda: ${induk.resi}\nLacak di ${induk.lacak}/${induk.resi}`);

  return (
    <div className="studio">
      <style>{`@media print { @page { size: ${u.page}; margin: ${ukuran === "a4" ? "6mm" : "0"}; } }`}</style>
      <section className="card noprint studioctl">
        <h1>{induks ? "Cetak gabungan beberapa resi" : "Cetak label resi"}</h1>
        {induks ? <p className="muted" style={{ margin: "0 0 8px" }}>{induks.length} resi · {barang.length} koli: {induks.map((x) => x.resi.split("-").slice(-1)[0]).join(", ")}</p> : <p className="resicode" style={{ margin: "0 0 8px" }}>{induk.resi}</p>}

        <div className="ctlgroup" role="group" aria-label="Jenis label">
          <b>Label apa yang dicetak?</b>
          <div className="seg">
            <button type="button" className={jenis === "banyak" ? "on" : ""} onClick={() => { setJenis("banyak"); if (ukuran !== "lembar") setUkuran("76x100"); }} disabled={barang.length === 0}>Banyak koli (2 per lembar)</button>
            <button type="button" className={jenis === "marking" ? "on" : ""} onClick={() => setJenis("marking")} disabled={barang.length === 0}>Marking ringkas</button>
            <button type="button" className={jenis === "master" ? "on" : ""} onClick={() => setJenis("master")}>Resi induk</button>
            <button type="button" className={jenis === "barang" ? "on" : ""} onClick={() => setJenis("barang")} disabled={barang.length === 0}>Per barang (lengkap)</button>
            <button type="button" className={jenis === "induk" ? "on" : ""} onClick={() => setJenis("induk")}>Label induk</button>
            <button type="button" className={jenis === "semua" ? "on" : ""} onClick={() => setJenis("semua")} disabled={barang.length === 0}>Keduanya</button>
          </div>
          <small className="muted">{jenis === "banyak" ? "Banyak koli: tiap kertas 76×100 berisi 2 label 76×50 dalam kotak terpisah garis (pilih ukuran 76×50 untuk satu label per kertas). Kode resi di atas, kode manifest di bawahnya, nomor koli besar, barcode, QR, logo, dan slogan. Nama ditutup bintang, tanpa alamat jalan." : jenis === "marking" ? "Marking ringkas: QR, tujuan, koli ke-n dan manifest, tanpa nama, HP, atau alamat. Cepat untuk banyak koli dan aman dari mata orang lain." : jenis === "master" ? "Resi induk: satu lembar rangkuman lengkap (total koli, berat, CBM, manifest, rute). Tempel pada barang TERAKHIR yang masuk ke kontainer atau kapal." : "Label per barang lengkap memuat nama dan nomor penerima. Label induk dipakai untuk satu resi (surat jalan)."}</small>
        </div>

        {(jenis === "marking" || jenis === "banyak" || jenis === "barang" || jenis === "semua") && barang.length > 1 && (
          <div className="ctlgroup" role="group" aria-label="Pilih barang">
            <b>Barang yang dicetak</b>
            <div className="chips">
              {barang.map((b, i) => <button key={b.kode} type="button" className={`chip ${pilih.has(i) ? "on" : ""}`} aria-pressed={pilih.has(i)} onClick={() => togglePilih(i)}>Barang {b.item}</button>)}
              <button type="button" className="chip" onClick={() => setPilih(new Set(barang.map((_, i) => i)))}>Semua</button>
            </div>
          </div>
        )}

        <div className="ctlgroup" role="group" aria-label="Ukuran kertas">
          <b>Ukuran kertas</b>
          <div className="papers">
            {(Object.keys(UKURAN) as Ukuran[]).map((k) => (
              <button key={k} type="button" className={`paper ${ukuran === k ? "on" : ""}`} onClick={() => pilihUkuran(k)} aria-pressed={ukuran === k}>
                <b>{UKURAN[k].nama}</b><small>{UKURAN[k].ket}</small>
              </button>
            ))}
          </div>
        </div>

        {lembarMode && (
          <div className="ctlgroup lembarset" role="group" aria-label="Atur lembar potong">
            <b>Atur lembar potong</b>
            <div className="chips">{PRESET.map((p) => <button key={p.nama} type="button" className={`chip ${lm.kolom === p.kolom && lm.baris === p.baris ? "on" : ""}`} aria-pressed={lm.kolom === p.kolom && lm.baris === p.baris} onClick={() => ubahLm({ kolom: p.kolom, baris: p.baris })}>{p.nama}</button>)}</div>
            <div className="lsetgrid">
              <label>Kertas
                <select value={lm.kertas} onChange={(e) => ubahLm({ kertas: e.target.value as Lembar["kertas"] })}>
                  {(Object.keys(KERTAS) as (keyof typeof KERTAS)[]).map((k) => <option key={k} value={k}>{KERTAS[k].nama}</option>)}
                  <option value="custom">Ukuran sendiri</option>
                </select>
              </label>
              {lm.kertas === "custom" && <><label>Lebar (mm)<input type="number" inputMode="numeric" min={40} max={600} value={lm.kw} onChange={(e) => ubahLm({ kw: Number(e.target.value) })} /></label><label>Tinggi (mm)<input type="number" inputMode="numeric" min={40} max={900} value={lm.kh} onChange={(e) => ubahLm({ kh: Number(e.target.value) })} /></label></>}
              <label>Kolom<input type="number" inputMode="numeric" min={1} max={6} value={lm.kolom} onChange={(e) => ubahLm({ kolom: Number(e.target.value) })} /></label>
              <label>Baris<input type="number" inputMode="numeric" min={1} max={10} value={lm.baris} onChange={(e) => ubahLm({ baris: Number(e.target.value) })} /></label>
              <label>Tepi kertas (mm)<input type="number" inputMode="numeric" min={0} max={30} value={lm.margin} onChange={(e) => ubahLm({ margin: Number(e.target.value) })} /></label>
              <label>Lewati kotak awal<input type="number" inputMode="numeric" min={0} max={perLembar - 1} value={lm.lewati} onChange={(e) => ubahLm({ lewati: Number(e.target.value) })} /></label>
            </div>
            <label className="lcek"><input type="checkbox" checked={lm.putar} onChange={(e) => ubahLm({ putar: e.target.checked })} /> Putar label 90° (memenuhi kotak tegak)</label>
            <label className="lcek"><input type="checkbox" checked={lm.garis} onChange={(e) => ubahLm({ garis: e.target.checked })} /> Cetak garis potong putus-putus</label>
            <small className="muted">{daftar.length} label jadi {lembarList.length} lembar ({perLembar} per lembar, urut dari koli terkecil, kiri ke kanan lalu ke bawah). Tiap lembar tinggal digunting menurut garis. Pakai “Lewati kotak awal” untuk memakai kertas yang masih sisa.</small>
          </div>
        )}

        <div className="ctlgroup">
          <b>Jumlah salinan</b>
          <div className="stepperqty">
            <button type="button" aria-label="Kurangi" onClick={() => setSalin((n) => Math.max(1, n - 1))}>−</button>
            <output aria-live="polite">{salin}</output>
            <button type="button" aria-label="Tambah" onClick={() => setSalin((n) => Math.min(5, n + 1))}>＋</button>
          </div>
        </div>

        <div className="ctlgroup">
          <b>Cara cetak</b>
          <div className="segcara" role="group" aria-label="Cara cetak">
            <button type="button" className={cara === "komputer" ? "on" : ""} aria-pressed={cara === "komputer"} onClick={() => pilihCara("komputer")}><b>Printer komputer</b><small>Printer kantor yang sudah tersambung ke komputer (kabel, WiFi, jaringan)</small></button>
            <button type="button" className={cara === "bluetooth" ? "on" : ""} aria-pressed={cara === "bluetooth"} onClick={() => pilihCara("bluetooth")}><b>Printer Bluetooth</b><small>Printer label kecil lewat HP</small></button>
          </div>
        </div>

        {cara === "komputer" ? (
          <>
            <div className="studiobtns">
              <button type="button" className="btn shine" onClick={cetak} disabled={daftar.length === 0}><Icon name="print" size={22} /> Cetak {daftar.length} label{lembarMode ? ` (${lembarList.length} lembar)` : ""}</button>
              <button type="button" className="btn ghost" onClick={() => { setInfo("Di jendela cetak, pilih tujuan “Simpan sebagai PDF”."); setTimeout(cetak, 300); }} disabled={daftar.length === 0}><Icon name="file" size={20} /> Simpan sebagai PDF</button>
              <button type="button" className="btn ghost" onClick={cetakUji}><Icon name="print" size={20} /> Cetak halaman uji ukuran</button>
            </div>
            <p className="hint">Jendela cetak browser akan terbuka: pilih printer kantor, ukuran kertas sama dengan pilihan di atas, Margin “None/Tidak ada”, Skala 100%. Untuk banyak label dalam satu lembar, pilih “Lembar potong” di Ukuran kertas. Printer Zebra ZD230: di Pengaturan Printer Windows buat ukuran kertas 100 × 150 mm (Printing Preferences, Stock, Size), jenis media “Label with gaps”, lalu kalibrasi sekali. Di jendela cetak Chrome pilih ukuran kertas yang sama, Skala 100% (bukan “Fit/Sesuaikan”), Margin None, matikan Header dan footer. Supaya langsung tercetak tanpa jendela, buka Chrome komputer kasir dengan opsi --kiosk-printing.</p>
          </>
        ) : (
          <BtPrint label={`Bluetooth: kirim ${daftar.length} label ke printer`} ambil={() => Array.from(document.querySelectorAll<HTMLElement>(".previewbox .lbl"))} />
        )}
        <div className="studiobtns">
          {!induks && <button type="button" className="btn ghost" onClick={salinKode}><Icon name="copy" size={20} /> Salin kode resi</button>}
          {!induks && <a className="btn wa" href={wa} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={20} /> Kirim kode ke WhatsApp</a>}
        </div>
        {info && <div className="ok" role="status" style={{ marginTop: 10 }}>{info}</div>}
        <p className="hint">Tempel label di sisi atas dus yang rata, jangan menutupi lipatan lakban. Cek hasil pindai dengan menu Pindai setelah mencetak.</p>
      </section>

      <div className="previewwrap noprint" ref={wrap}>
        <h2 className="sech">Pratinjau <small className="muted">({daftar.length} label)</small></h2>
        <div className="previewbox" style={{ height: lembarMode ? Math.min(lembarList.length, PRATINJAU) * (u.h * MM * skala + 12) : Math.ceil(daftar.length / u.cols) * (u.h * MM * skala + 12) }}>
          <div className={`sheet preview${u.w === 76 && u.h === 100 ? " s76" : ""}`} style={{ ["--lw" as string]: `${u.w}mm`, ["--lh" as string]: `${u.h}mm`, ["--cols" as string]: u.cols, transform: `scale(${skala})` }}>
            {lembarMode ? lembarList.slice(0, PRATINJAU).map((g, i) => <LembarPotong key={i} isi={g} l={lm} bw={bw} bh={bh} />) : dua ? pasang(daftar).map(([x, y], i) => <LembarDua key={`${x.kode}-${i}`} a={x} b={y} />) : daftar.map((d, i) => <Label key={`${d.kode}-${i}`} d={d} />)}
          </div>
        </div>
        {lembarMode && lembarList.length > PRATINJAU && <p className="muted" style={{ margin: "8px 0 0" }}>Pratinjau {PRATINJAU} lembar pertama dari {lembarList.length}. Semua lembar tetap dicetak.</p>}
      </div>

      <div ref={sheetRef} className={`sheet printonly${u.w === 76 && u.h === 100 ? " s76" : ""}`} style={{ ["--lw" as string]: `${u.w}mm`, ["--lh" as string]: `${u.h}mm`, ["--cols" as string]: u.cols }} aria-hidden="true">
        {lembarMode ? lembarList.map((g, i) => <LembarPotong key={`p-${i}`} isi={g} l={lm} bw={bw} bh={bh} />) : dua ? pasang(daftar).map(([x, y], i) => <LembarDua key={`p-${x.kode}-${i}`} a={x} b={y} />) : daftar.map((d, i) => <Label key={`p-${d.kode}-${i}`} d={d} />)}
      </div>
    </div>
  );
}
