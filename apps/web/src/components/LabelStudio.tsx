"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import { waLink } from "@/lib/brand";
import BtPrint from "./BtPrint";

export type LabelData = {
  resi: string; kode: string; jenis: "induk" | "barang"; item: number | null; total: number; berat: number | null;
  asal: string; tujuan: string; kotaAsal: string; kotaTujuan: string; moda: string; modaKode: "LAUT" | "DARAT" | "UDARA";
  masuk: "PICKUP" | "DROPOFF"; masukLabel: string; penerima: string; hpPenerima: string | null; alamat: string | null;
  pengirim: string; hpPengirim: string | null; tanggal: string; korporat: string | null; pelanggan?: string; lacak: string; bar: string; qr: string; isi?: string | null; rapuh?: boolean;
  tagihan?: { tipe: string; dasar: string; rumus: string; biayaLain: number; total: number } | null; varian?: "marking" | "master" | "banyak"; manifest?: string | null; layanan?: string | null; cbm?: number | null; beratTotal?: number | null;
};

type Ukuran = "10x15" | "76x100" | "76x50" | "a6" | "a4";
const UKURAN: Record<Ukuran, { nama: string; ket: string; w: number; h: number; page: string; cols: number }> = {
  "10x15": { nama: "10 × 15 cm", ket: "Printer label (thermal)", w: 100, h: 150, page: "100mm 150mm", cols: 1 },
  "76x100": { nama: "76 × 100 mm", ket: "Printer label standar 76 mm", w: 76, h: 100, page: "76mm 100mm", cols: 1 },
  "76x50": { nama: "76 × 50 mm", ket: "Setengah label 76×100, untuk barang banyak", w: 76, h: 50, page: "76mm 50mm", cols: 1 },
  a6: { nama: "A6", ket: "Kertas A6 / stiker besar", w: 105, h: 148, page: "105mm 148mm", cols: 1 },
  a4: { nama: "A4, 4 label per lembar", ket: "Printer kantor biasa", w: 98, h: 140, page: "A4", cols: 2 },
};
const MM = 3.7795;
const pasang = (l: LabelData[]) => { const o: [LabelData, LabelData | undefined][] = []; for (let i = 0; i < l.length; i += 2) o.push([l[i]!, l[i + 1]]); return o; }; // piksel per mm

/** Marking ringkas: hanya kode, tujuan, koli ke-n, dan manifest. Tanpa nama, HP, atau alamat, jadi aman ditempel di ratusan koli. */
function LabelMarking({ d }: { d: LabelData }) {
  const bagian = d.kode.split("-");
  return (
    <div className={`lbl lmark moda-${d.modaKode.toLowerCase()}`}>
      <header className="lh1">
        <img src="/logo.webp" alt="" width={560} height={445} />
        <span><b>KAMIL LOGISTIK</b><small>EXPRESS</small></span>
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
        <span><b>KAMIL LOGISTIK</b><small>EXPRESS</small><i className="lslogan">Best Price · Best Service</i></span>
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
      </footer>
      <small className="llacak">Lacak: {d.lacak.replace(/^https?:\/\//, "")} · pindai QR</small>
    </div>
  );
}

export default function LabelStudio({ labels, resiId, jenisAwal }: { labels: LabelData[]; resiId: string; jenisAwal?: "induk" }) {
  const induk = labels[0]!, barang = labels.slice(1);
  const [ukuran, setUkuran] = useState<Ukuran>("10x15");
  const [jenis, setJenis] = useState<"barang" | "marking" | "master" | "induk" | "semua" | "banyak">(jenisAwal ? jenisAwal : barang.length > 1 ? "marking" : barang.length > 0 ? "barang" : "induk");
  const [pilih, setPilih] = useState<Set<number>>(() => new Set(barang.map((_, i) => i)));
  const [salin, setSalin] = useState(1);
  const [info, setInfo] = useState("");
  const wrap = useRef<HTMLDivElement>(null);
  const [skala, setSkala] = useState(1);
  const u = UKURAN[ukuran];
  const dua = jenis === "banyak" && ukuran === "76x100";

  const daftar = useMemo(() => {
    const out: LabelData[] = [];
    for (let c = 0; c < salin; c++) {
      if (jenis === "master") { out.push({ ...induk, varian: "master" }); continue; }
      if (jenis === "induk" || jenis === "semua") out.push(induk);
      if (jenis === "banyak") barang.forEach((b, i) => { if (pilih.has(i)) out.push({ ...b, varian: "banyak" }); });
      if (jenis === "marking") barang.forEach((b, i) => { if (pilih.has(i)) out.push({ ...b, varian: "marking" }); });
      if (jenis === "barang" || jenis === "semua") barang.forEach((b, i) => { if (pilih.has(i)) out.push(b); });
    }
    return out;
  }, [jenis, pilih, salin, induk, barang]);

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
  const wa = waLink(`Halo, ini kode resi pengiriman Anda: ${induk.resi}\nLacak di ${induk.lacak}/${induk.resi}`);

  return (
    <div className="studio">
      <style>{`@media print { @page { size: ${u.page}; margin: ${ukuran === "a4" ? "6mm" : "0"}; } }`}</style>
      <section className="card noprint studioctl">
        <h1>Cetak label resi</h1>
        <p className="resicode" style={{ margin: "0 0 8px" }}>{induk.resi}</p>

        <div className="ctlgroup" role="group" aria-label="Jenis label">
          <b>Label apa yang dicetak?</b>
          <div className="seg">
            <button type="button" className={jenis === "banyak" ? "on" : ""} onClick={() => { setJenis("banyak"); setUkuran("76x100"); }} disabled={barang.length === 0}>Banyak koli (2 per lembar)</button>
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
              <button key={k} type="button" className={`paper ${ukuran === k ? "on" : ""}`} onClick={() => setUkuran(k)} aria-pressed={ukuran === k}>
                <b>{UKURAN[k].nama}</b><small>{UKURAN[k].ket}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="ctlgroup">
          <b>Jumlah salinan</b>
          <div className="stepperqty">
            <button type="button" aria-label="Kurangi" onClick={() => setSalin((n) => Math.max(1, n - 1))}>−</button>
            <output aria-live="polite">{salin}</output>
            <button type="button" aria-label="Tambah" onClick={() => setSalin((n) => Math.min(5, n + 1))}>＋</button>
          </div>
        </div>

        <div className="studiobtns">
          <button type="button" className="btn shine" onClick={() => window.print()} disabled={daftar.length === 0}><Icon name="print" size={22} /> Cetak {daftar.length} label</button>
          <button type="button" className="btn ghost" onClick={() => { setInfo("Di jendela cetak, pilih tujuan “Simpan sebagai PDF”."); setTimeout(() => window.print(), 300); }} disabled={daftar.length === 0}><Icon name="file" size={20} /> Simpan sebagai PDF</button>
          <button type="button" className="btn ghost" onClick={salinKode}><Icon name="copy" size={20} /> Salin kode resi</button>
          <a className="btn wa" href={wa} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={20} /> Kirim kode ke WhatsApp</a>
        </div>
        <BtPrint label={`Bluetooth: kirim ${daftar.length} label ke printer`} ambil={() => Array.from(document.querySelectorAll<HTMLElement>(".previewbox .lbl"))} />
        {info && <div className="ok" role="status" style={{ marginTop: 10 }}>{info}</div>}
        <p className="hint">Tempel label di sisi atas dus yang rata, jangan menutupi lipatan lakban. Cek hasil pindai dengan menu Pindai setelah mencetak.</p>
      </section>

      <div className="previewwrap noprint" ref={wrap}>
        <h2 className="sech">Pratinjau <small className="muted">({daftar.length} label)</small></h2>
        <div className="previewbox" style={{ height: Math.ceil(daftar.length / u.cols) * (u.h * MM * skala + 12) }}>
          <div className={`sheet preview${u.w === 76 && u.h === 100 ? " s76" : ""}`} style={{ ["--lw" as string]: `${u.w}mm`, ["--lh" as string]: `${u.h}mm`, ["--cols" as string]: u.cols, transform: `scale(${skala})` }}>
            {dua ? pasang(daftar).map(([x, y], i) => <LembarDua key={`${x.kode}-${i}`} a={x} b={y} />) : daftar.map((d, i) => <Label key={`${d.kode}-${i}`} d={d} />)}
          </div>
        </div>
      </div>

      <div className={`sheet printonly${u.w === 76 && u.h === 100 ? " s76" : ""}`} style={{ ["--lw" as string]: `${u.w}mm`, ["--lh" as string]: `${u.h}mm`, ["--cols" as string]: u.cols }} aria-hidden="true">
        {dua ? pasang(daftar).map(([x, y], i) => <LembarDua key={`p-${x.kode}-${i}`} a={x} b={y} />) : daftar.map((d, i) => <Label key={`p-${d.kode}-${i}`} d={d} />)}
      </div>
    </div>
  );
}
