"use client";
import { useMemo, useState } from "react";
import SubmitButton from "./SubmitButton";
import { timbangKelompok } from "@/app/app/timbang/actions";

type B = { nama: string; jumlah: string; berat: string; l: string; w: string; h: string };
const HURUF = (i: number) => String.fromCharCode(65 + (i % 26)) + (i >= 26 ? String(Math.floor(i / 26)) : "");
const kosong = (): B => ({ nama: "", jumlah: "", berat: "", l: "", w: "", h: "" });
const n = (v: string) => { const x = Number(v.replace(",", ".")); return v.trim() !== "" && Number.isFinite(x) ? x : null; };
const fmt = (x: number, d = 2) => x.toLocaleString("id-ID", { maximumFractionDigits: d });

/** Timbang banyak kelompok sekaligus: tiap baris = jumlah barang dengan berat dan ukuran sama. Total otomatis dan terkelompok. */
export default function TimbangKelompok({ kode, mode, sisa, basis = null }: { kode: string; mode: string; sisa: number; basis?: string | null }) {
  const [rows, setRows] = useState<B[]>([kosong()]);
  const kubik = basis === "M3";
  const pembagi = mode === "UDARA" ? 6000 : 4000;
  const set = (i: number, k: keyof B, v: string) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const hit = useMemo(() => {
    const sah = rows.map((b) => ({ b, q: Math.floor(n(b.jumlah) ?? 0), kg: n(b.berat), l: n(b.l), w: n(b.w), h: n(b.h) })).filter((x) => x.q > 0 && (kubik ? x.l && x.w && x.h : x.kg != null));
    const koli = sah.reduce((a, x) => a + x.q, 0);
    const kg = sah.reduce((a, x) => a + (x.kg ?? 0) * x.q, 0);
    const m3 = sah.reduce((a, x) => a + (x.l && x.w && x.h ? (x.l * x.w * x.h * x.q) / 1e6 : 0), 0);
    const volKg = sah.reduce((a, x) => a + (x.l && x.w && x.h ? (x.l * x.w * x.h * x.q) / pembagi : 0), 0);
    const tagih = sah.reduce((a, x) => a + Math.max((x.kg ?? 0) * x.q, x.l && x.w && x.h ? (x.l * x.w * x.h * x.q) / pembagi : 0), 0);
    return { sah, koli, kg, m3, volKg, tagih, lebih: koli > sisa };
  }, [rows, kubik, pembagi, sisa]);
  const sisaBelum = Math.max(0, sisa - hit.koli);
  const kirim = JSON.stringify(hit.sah.map((x) => ({ jumlah: x.q, berat: x.kg, l: x.l, w: x.w, h: x.h })));
  return (
    <form action={timbangKelompok} className="stack" data-noresp>
      <input type="hidden" name="kode" value={kode} /><input type="hidden" name="baris" value={kirim} />
      <p className="hint" style={{ margin: 0 }}>Isi satu baris untuk tiap kelompok barang (jumlah koli, berat satu koli, ukuran P × L × T cm). Sisa belum ditimbang: <b>{sisa}</b> koli. Barang diambil berurutan dari yang belum ditimbang.</p>
      {rows.map((b, i) => (
        <fieldset key={i} className="stack kelkotak">
          <div className="rbf"><label className="f" htmlFor={`k-n${i}`}>Kelompok {HURUF(i)}</label><input id={`k-n${i}`} value={b.nama} onChange={(e) => set(i, "nama", e.target.value)} placeholder="Nama (opsional)" maxLength={40} /></div>
          <div className="rbrow dua">
          <div className="rbf"><label className="f" htmlFor={`k-j${i}`}>Koli</label><input id={`k-j${i}`} inputMode="numeric" value={b.jumlah} onChange={(e) => set(i, "jumlah", e.target.value.replace(/\D/g, ""))} />{sisaBelum > 0 && <button type="button" className="btn ghost" onClick={() => set(i, "jumlah", String((Math.floor(n(b.jumlah) ?? 0)) + sisaBelum))}>Isi sisa ({sisaBelum})</button>}</div>
          {!kubik && <div className="rbf"><label className="f" htmlFor={`k-b${i}`}>Kg / koli</label><input id={`k-b${i}`} inputMode="decimal" value={b.berat} onChange={(e) => set(i, "berat", e.target.value)} /></div>}
          </div>
          <div className="tb3">
          <div className="rbf"><label className="f" htmlFor={`k-p${i}`}>P cm</label><input id={`k-p${i}`} inputMode="decimal" value={b.l} onChange={(e) => set(i, "l", e.target.value)} /></div>
          <div className="rbf"><label className="f" htmlFor={`k-l${i}`}>L cm</label><input id={`k-l${i}`} inputMode="decimal" value={b.w} onChange={(e) => set(i, "w", e.target.value)} /></div>
          <div className="rbf"><label className="f" htmlFor={`k-t${i}`}>T cm</label><input id={`k-t${i}`} inputMode="decimal" value={b.h} onChange={(e) => set(i, "h", e.target.value)} /></div>
          </div>
          <div className="rbf"><span className="mono">{(() => { const q = n(b.jumlah) ?? 0, kg = n(b.berat) ?? 0; const l = n(b.l), w = n(b.w), h = n(b.h); return `${kubik ? "" : `${fmt(kg * q)} kg · `}${l && w && h ? fmt((l * w * h * q) / 1e6, 3) : "0"} m³`; })()}</span>{rows.length > 1 && <button type="button" className="btn" onClick={() => setRows((r) => r.filter((_, j) => j !== i))} aria-label={`Hapus kelompok ${HURUF(i)}`}>Hapus</button>}</div>
        </fieldset>
      ))}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <button type="button" className="btn" onClick={() => setRows((r) => (r.length < 50 ? [...r, kosong()] : r))}>+ Tambah kelompok</button>
        <button type="button" className="btn ghost" onClick={() => setRows((r) => { const t = Array.from({ length: 10 }, kosong); r.forEach((x, i) => { if (i < 10) t[i] = x; }); return r.length > 10 ? r : t; })}>Siapkan 10 kelompok (A–J)</button>
        <span className="mono" role="status">Total {hit.koli} koli{kubik ? "" : ` · ${fmt(hit.kg)} kg`} · {fmt(hit.m3, 3)} m³{kubik ? "" : ` · berat volume ${fmt(hit.volKg)} kg · tertagih ≥ ${fmt(hit.tagih)} kg`}</span>
      </div>
      {hit.lebih && <div className="err" role="alert">Total {hit.koli} koli melebihi sisa {sisa} koli di resi ini.</div>}
      <SubmitButton disabled={hit.sah.length === 0 || hit.lebih}>Simpan {hit.sah.length} kelompok</SubmitButton>
    </form>
  );
}
