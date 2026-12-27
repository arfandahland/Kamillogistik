"use client";
import FotoRusak from "./FotoRusak";
import { useRef, useState } from "react";
import SubmitButton from "./SubmitButton";
import { prosesGudangAsal } from "@/app/app/terima/actions";

type Item = { barcode: string; berat: number | null; l: number | null; w: number | null; h: number | null };
type Baris = { b: string; l: string; w: string; h: string };
type Kelompok = Baris & { q: string };
/** Barang berurutan yang datanya sama digabung jadi satu kelompok. */
const kelompokkan = (rows: Baris[]): Kelompok[] => rows.reduce<Kelompok[]>((a, x) => {
  const z = a[a.length - 1];
  if (z && z.b === x.b && z.l === x.l && z.w === x.w && z.h === x.h) z.q = String(Number(z.q) + 1); else a.push({ ...x, q: "1" });
  return a;
}, []);
const t = (n: number | null) => (n == null ? "" : String(n).replace(".", ","));
const angka = (v: string) => { const n = Number(String(v).replace(",", ".")); return Number.isFinite(n) && String(v).trim() !== "" ? n : null; };
const fmt = (n: number) => n.toLocaleString("id-ID", { maximumFractionDigits: 3 });

/** Satu layar: ukur tiap barang, QC, dan pilih gudang penempatan. */
export default function ProsesGudangForm({ id, items, kubik, mode, gudang, bisaUbah, gudangAwal }: { id: string; items: Item[]; kubik: boolean; mode: string; gudang: { id: string; nama: string }[]; bisaUbah: boolean; gudangAwal: string | null }) {
  const [rows, setRows] = useState(items.map((x) => ({ b: t(x.berat), l: t(x.l), w: t(x.w), h: t(x.h) })));
  const [qc, setQc] = useState("LOLOS");
  // Banyak koli: isi per kelompok (jumlah koli yang berat dan ukurannya sama), bukan satu per satu.
  const [perKel, setPerKel] = useState(items.length > 3 && bisaUbah);
  const [kel, setKel] = useState<Kelompok[]>(() => kelompokkan(items.map((x) => ({ b: t(x.berat), l: t(x.l), w: t(x.w), h: t(x.h) }))));
  const [step, setStep] = useState(1);
  const refs = useRef<(HTMLElement | null)[]>([]);
  const total = gudang.length > 0 ? 3 : 2;
  const JUDUL = ["Ukur", "Cek kondisi", "Taruh di rak"];
  // Lanjut hanya bila isian langkah ini sudah benar; isian langkah lain tetap ada di form dan ikut terkirim.
  const terisi = kel.reduce((a, k) => a + (Number(k.q) || 0), 0);
  const sisa = items.length - terisi;
  // Kelompok disebar berurutan ke tiap barang; itu yang dikirim ke server.
  const sebar = (k: Kelompok[]) => { const out: Baris[] = []; for (const g of k) for (let i = 0; i < (Number(g.q) || 0) && out.length < items.length; i++) out.push({ b: g.b, l: g.l, w: g.w, h: g.h }); while (out.length < items.length) out.push({ b: "", l: "", w: "", h: "" }); return out; };
  const ubahKel = (baru: Kelompok[]) => { setKel(baru); setRows(sebar(baru)); };
  const setK = (i: number, k: keyof Kelompok, v: string) => ubahKel(kel.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const lanjut = () => {
    const bad = Array.from(refs.current[step]?.querySelectorAll<HTMLInputElement>("input,select,textarea") ?? []).find((el) => !el.checkValidity());
    if (bad) { bad.reportValidity(); return; }
    if (step === 1 && perKel && sisa !== 0) { alert(sisa > 0 ? `Masih ${sisa} koli belum masuk kelompok.` : `Jumlah kelompok kelebihan ${-sisa} koli.`); return; }
    setStep((x) => Math.min(total, x + 1));
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const set = (i: number, k: "b" | "l" | "w" | "h", v: string) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const samakan = () => setRows((r) => { const a = r[0]; return a ? r.map(() => ({ ...a })) : r; });
  const pembagi = mode === "UDARA" ? 6000 : 4000;
  const tot = rows.reduce((a, x) => {
    const b = angka(x.b) ?? 0, l = angka(x.l), w = angka(x.w), h = angka(x.h);
    return { kg: a.kg + b, cbm: a.cbm + (l && w && h ? (l * w * h) / 1e6 : 0), tagih: a.tagih + Math.max(b, l && w && h ? (l * w * h) / pembagi : 0) };
  }, { kg: 0, cbm: 0, tagih: 0 });
  return (
    <form action={prosesGudangAsal} className="stack" onKeyDown={(e) => { if (e.key === "Enter" && step < total && (e.target as HTMLElement).tagName !== "TEXTAREA") { e.preventDefault(); lanjut(); } }}>
      <ol className="mstep" aria-label="Langkah proses">
        {JUDUL.slice(0, total).map((j, i) => <li key={j} className={i + 1 < step ? "done" : i + 1 === step ? "now" : ""}><span className="mn">{i + 1}</span>{j}</li>)}
      </ol>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="n" value={items.length} />
      <section className="card stack" ref={(el) => { refs.current[1] = el; }} hidden={step !== 1}>
        <div className="row" style={{ justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
          <h2 className="cardh" style={{ margin: 0 }}><span className="tbno">1</span> Ukur tiap barang</h2>
          {bisaUbah && items.length > 1 && !perKel && <button type="button" className="btn ghost" onClick={samakan}>Samakan semua dengan barang 1</button>}
        </div>
        {!bisaUbah && <div className="banner">Invoice sudah terbit, berat dan ukuran dikunci. Anda tetap bisa QC dan menempatkan.</div>}
        {bisaUbah && items.length > 1 && (
          <div className="pil2" role="group" aria-label="Cara mengisi">
            <button type="button" className={perKel ? "on" : ""} aria-pressed={perKel} onClick={() => { setKel(kelompokkan(rows)); setPerKel(true); }}>Per kelompok</button>
            <button type="button" className={!perKel ? "on" : ""} aria-pressed={!perKel} onClick={() => setPerKel(false)}>Satu per satu</button>
          </div>)}
        {perKel && (
          <div className="stack">
            <p className="hint" style={{ margin: 0 }}>Barang yang berat dan ukurannya sama cukup diisi sekali: tulis jumlah kolinya. Total {items.length} koli.</p>
            {kel.map((g, i) => (
              <fieldset key={i} className="stack kelkotak">
                <div className="row" style={{ justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                  <b>Kelompok {i + 1}</b>
                  {kel.length > 1 && <button type="button" className="btn ghost" onClick={() => ubahKel(kel.filter((_, j) => j !== i))}>Hapus</button>}
                </div>
                <div className={kubik ? "rbf" : "rbrow dua"}>
                  <div className="rbf"><label className="f" htmlFor={`g-q${i}`}>Jumlah koli</label><input id={`g-q${i}`} inputMode="numeric" required autoComplete="off" value={g.q} onChange={(e) => setK(i, "q", e.target.value.replace(/\D/g, ""))} /></div>
                  {!kubik && <div className="rbf"><label className="f" htmlFor={`g-b${i}`}>Kg per koli</label><input id={`g-b${i}`} inputMode="decimal" required autoComplete="off" value={g.b} onChange={(e) => setK(i, "b", e.target.value)} /></div>}
                </div>
                <div className="tb3">
                  {(["l", "w", "h"] as const).map((s) => <label key={s}><small>{s === "l" ? "Panjang" : s === "w" ? "Lebar" : "Tinggi"}</small><span className="tbkecil"><input inputMode="decimal" required={kubik} autoComplete="off" placeholder="0" value={g[s]} onChange={(e) => setK(i, s, e.target.value)} /><i>cm</i></span></label>)}
                </div>
              </fieldset>
            ))}
            <div className={sisa === 0 ? "ok" : "banner"} role="status">{sisa === 0 ? `Semua ${items.length} koli sudah terisi.` : sisa > 0 ? `Sisa ${sisa} koli belum diisi.` : `Kelebihan ${-sisa} koli.`}</div>
            {sisa > 0 && <button type="button" className="btn ghost block" onClick={() => ubahKel([...kel, { q: String(sisa), b: "", l: "", w: "", h: "" }])}>+ Kelompok baru ({sisa} koli)</button>}
            {items.map((x, i) => (
              <span key={x.barcode}><input type="hidden" name={`k${i}`} value={x.barcode} /><input type="hidden" name={`b${i}`} value={rows[i]?.b ?? ""} /><input type="hidden" name={`l${i}`} value={rows[i]?.l ?? ""} /><input type="hidden" name={`w${i}`} value={rows[i]?.w ?? ""} /><input type="hidden" name={`t${i}`} value={rows[i]?.h ?? ""} /></span>
            ))}
          </div>)}
        {!perKel && items.map((x, i) => (
          <fieldset key={x.barcode} className="stack" style={{ border: 0, padding: 0, margin: 0 }} disabled={!bisaUbah}>
            <input type="hidden" name={`k${i}`} value={x.barcode} />
            <b>Barang {i + 1} <small className="muted mono">{x.barcode}</small></b>
            {!kubik && <label className="tbbesar" style={{ margin: 0 }}><input name={`b${i}`} inputMode="decimal" required autoComplete="off" placeholder="Berat" aria-label={`Berat barang ${i + 1}`} value={(rows[i]?.b ?? "")} onChange={(e) => set(i, "b", e.target.value)} /><span>kg</span></label>}
            <div className="tb3">
              <label><small>Panjang</small><span className="tbkecil"><input name={`l${i}`} inputMode="decimal" required={kubik} autoComplete="off" placeholder="0" value={(rows[i]?.l ?? "")} onChange={(e) => set(i, "l", e.target.value)} /><i>cm</i></span></label>
              <label><small>Lebar</small><span className="tbkecil"><input name={`w${i}`} inputMode="decimal" required={kubik} autoComplete="off" placeholder="0" value={(rows[i]?.w ?? "")} onChange={(e) => set(i, "w", e.target.value)} /><i>cm</i></span></label>
              <label><small>Tinggi</small><span className="tbkecil"><input name={`t${i}`} inputMode="decimal" required={kubik} autoComplete="off" placeholder="0" value={(rows[i]?.h ?? "")} onChange={(e) => set(i, "h", e.target.value)} /><i>cm</i></span></label>
            </div>
          </fieldset>
        ))}
        <section className="tbhasil" aria-live="polite">
          {!kubik && <div><small>Total berat</small><b>{fmt(tot.kg)} kg</b></div>}
          <div><small>Total volume</small><b>{fmt(tot.cbm)} m³</b></div>
          {!kubik && <div className="tagih"><small>Perkiraan berat tertagih</small><b>{fmt(tot.tagih)} kg</b></div>}
        </section>
      </section>
      <section className="card stack" ref={(el) => { refs.current[2] = el; }} hidden={step !== 2}>
        <h2 className="cardh" style={{ margin: 0 }}><span className="tbno">2</span> Pemeriksaan mutu (QC)</h2>
        <select name="qc" value={qc} onChange={(e) => setQc(e.target.value)} aria-label="Hasil QC">
          <option value="LOLOS">Lolos: kondisi baik, jumlah sesuai</option>
          <option value="RUSAK">Rusak atau penyok: lanjut dengan catatan</option>
          <option value="KURANG">Kurang koli: lanjut dengan catatan</option>
        </select>
        <textarea name="catatan" rows={2} required={qc !== "LOLOS"} placeholder={qc === "LOLOS" ? "Catatan (boleh kosong)" : "Jelaskan kondisi barang (wajib)"} aria-label="Catatan QC" />
        <FotoRusak aktif={qc === "RUSAK"} />
      </section>
      {gudang.length > 0 && (
        <section className="card stack" ref={(el) => { refs.current[3] = el; }} hidden={step !== 3}>
          <h2 className="cardh" style={{ margin: 0 }}><span className="tbno">3</span> Tempatkan di gudang</h2>
          {gudang.length === 1 ? <><input type="hidden" name="gudang" value={gudang[0]?.id} /><p style={{ margin: 0 }}>Gudang: <b>{gudang[0]?.nama}</b></p></> : (
            <div className="pilihaksi" role="radiogroup" aria-label="Gudang penempatan">
              {gudang.map((g, i) => (
                <label key={g.id} className="kchip"><input type="radio" name="gudang" value={g.id} required defaultChecked={gudangAwal === g.id || (!gudangAwal && i === 0 && false)} /> {g.nama}</label>
              ))}
            </div>
          )}
        </section>
      )}
      {step < total ? (
        <div className="stack" style={{ gap: 8 }}>
          <button type="button" className="btn block" onClick={lanjut}>Lanjut: {JUDUL[step]}</button>
          {step > 1 && <button type="button" className="btn ghost" onClick={() => setStep(step - 1)}>Kembali</button>}
        </div>
      ) : (
        <div className="stack" style={{ gap: 8 }}>
          <SubmitButton className="btn block" steps={["Memeriksa data…", "Menyimpan dan menempatkan…"]}>Simpan dan selesai</SubmitButton>
          <button type="button" className="btn ghost" onClick={() => setStep(step - 1)}>Kembali</button>
        </div>
      )}
    </form>
  );
}
