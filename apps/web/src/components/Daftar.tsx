"use client";
import { Children, cloneElement, isValidElement, useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import Icon from "./Icon";
import Pager from "./Pager";
import BottomSheet from "./ui/BottomSheet";
import Kosong from "./ui/Kosong";
import { halamanDari, UKURAN_HALAMAN } from "@/lib/halaman";

/**
 * Daftar pintar untuk SEMUA akun. Isi daftar dirender di server; di sini ditambahkan:
 * - kolom cari pintar (kata dipisah spasi, semua kata harus ada; awali tanda minus untuk mengecualikan; angka dicocokkan tanpa titik, koma, dan strip),
 * - saringan pintar otomatis dari label status pada tiap baris (mis. Lunas, Belum lunas), lengkap dengan jumlah,
 * - penghitung hasil, tombol hapus saringan, dan nomor halaman yang ikut menyesuaikan hasil.
 * Keadaan cari dan saringan tersimpan di alamat (cari, st, hal) supaya bisa dibagikan dan tidak hilang saat dimuat ulang.
 */
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
const digit = (s: string) => s.replace(/[.\-,\s/()+]/g, "");
const BULAN: Record<string, number> = { jan: 1, januari: 1, feb: 2, februari: 2, mar: 3, maret: 3, apr: 4, april: 4, mei: 5, jun: 6, juni: 6, jul: 7, juli: 7, agu: 8, agt: 8, agustus: 8, ags: 8, sep: 9, sept: 9, september: 9, okt: 10, oktober: 10, nov: 11, november: 11, des: 12, desember: 12 };
/** Ambil tanggal pertama dari teks baris (mis. "5 Des 2026", "05/12/2026", "2026-12-05") sebagai "YYYY-MM-DD"; kosong bila tidak ada. */
const tanggalDari = (t: string): string => {
  const a = t.match(/\b(\d{1,2})\s+([a-z]{3,9})\.?\s+(\d{4})\b/); // t sudah huruf kecil
  const bln = a ? BULAN[a[2] ?? ""] : undefined;
  if (a && bln) return `${a[3]}-${String(bln).padStart(2, "0")}-${(a[1] ?? "").padStart(2, "0")}`;
  const b = t.match(/\b(\d{4})-(\d{2})-(\d{2})\b/); if (b) return `${b[1]}-${b[2]}-${b[3]}`;
  const c = t.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/); if (c) return `${c[3]}-${(c[2] ?? "").padStart(2, "0")}-${(c[1] ?? "").padStart(2, "0")}`;
  return "";
};
/** Tanggal "YYYY-MM-DD" menurut jam perangkat pengguna (WIB, WITA, atau WIT), bergeser `selisih` hari. */
const hariLokal = (selisih: number): string => { const d = new Date(); d.setDate(d.getDate() + selisih); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const AMBANG_CARI = 6;   // kolom cari baru muncul bila baris cukup banyak
const MAKS_SARING = 8;   // saringan status ditampilkan bila ragamnya 2 sampai 8

export default function Daftar({ items, p, path, params = {}, kelas = "", tag = "div", satuan = "data", ukuran = UKURAN_HALAMAN, param = "hal", tanpaCari = false, tanpaSaring = false }: {
  items: ReactNode[]; p?: string; path: string; params?: Record<string, string | undefined | null>; kelas?: string; tag?: "div" | "ul"; satuan?: string; ukuran?: number; param?: string; tanpaSaring?: boolean; tanpaCari?: boolean;
}) {
  const T = tag;
  const sp = useSearchParams();
  const awalQ = sp.get("cari") ?? "", awalSt = sp.get("st") ?? "", awalHal = sp.get(param) ?? p, awalDari = sp.get("tgl1") ?? "", awalSmp = sp.get("tgl2") ?? "";
  const [q, setQ] = useState(awalQ);
  const [st, setSt] = useState(awalSt);
  const [dari, setDari] = useState(awalDari);
  const [smp, setSmp] = useState(awalSmp);
  const [hal, setHal] = useState<string | undefined>(awalHal ?? undefined);
  const wadah = useRef<HTMLElement | null>(null);
  const [sheet, setSheet] = useState(false);
  const [teks, setTeks] = useState<string[] | null>(null);
  const [label, setLabel] = useState<string[]>([]);
  const [tgl, setTgl] = useState<string[]>([]);

  const daftar = useMemo(() => Children.toArray(items), [items]);
  const bisaCari = !tanpaCari && daftar.length >= AMBANG_CARI;

  // Ambil teks dan label status tiap baris dari tampilan yang sudah dirender (tanpa perlu data tambahan dari tiap halaman).
  useEffect(() => {
    const el = wadah.current; if (!el) return;
    const kids = Array.from(el.children) as HTMLElement[];
    setTeks(kids.map((k) => norm(k.textContent ?? "")));
    setTgl(kids.map((k) => (/^\d{4}-\d{2}-\d{2}$/.test(k.dataset.tgl ?? "") ? (k.dataset.tgl as string) : tanggalDari(norm(k.textContent ?? "")))));
    setLabel(kids.map((k) => (k.dataset.status ?? (k.querySelector(".pill, .stp, .badge") as HTMLElement | null)?.textContent?.trim()) ?? ""));
  }, [daftar]);

  const kata = useMemo(() => norm(q).split(" ").filter(Boolean), [q]);
  const cocok = useMemo(() => {
    if (!teks) return daftar.map(() => true);
    return daftar.map((_, i) => {
      const t = teks[i] ?? "", td = digit(t);
      if (st && label[i] !== st) return false;
      if (dari || smp) { const d = tgl[i]; if (!d || (dari && d < dari) || (smp && d > smp)) return false; }
      return kata.every((w) => (w.startsWith("-") && w.length > 1 ? !t.includes(w.slice(1)) : t.includes(w) || (/^\d[\d.\-,]*$/.test(w) && td.includes(digit(w)))));
    });
  }, [teks, label, tgl, daftar, kata, st, dari, smp]);
  const adaTanggal = useMemo(() => tgl.filter(Boolean).length >= 2, [tgl]);

  const ragam = useMemo(() => {
    const m = new Map<string, number>();
    label.forEach((l, i) => { if (l && (teks ? kata.every((w) => (w.startsWith("-") ? !(teks[i] ?? "").includes(w.slice(1)) : (teks[i] ?? "").includes(w) || digit(teks[i] ?? "").includes(digit(w)))) : true)) m.set(l, (m.get(l) ?? 0) + 1); });
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [label, teks, kata]);
  const tampilSaring = !tanpaSaring && bisaCari && ragam.length >= 2 && ragam.length <= MAKS_SARING;

  const idx = useMemo(() => cocok.map((c, i) => (c ? i : -1)).filter((i) => i >= 0), [cocok]);
  const h = halamanDari(idx, hal, ukuran);
  const tampil = new Set(h.tampil);

  const simpan = (nq: string, nst: string, nhal?: string, nd = dari, ns = smp) => {
    const u = new URL(window.location.href);
    nq ? u.searchParams.set("cari", nq) : u.searchParams.delete("cari");
    nst ? u.searchParams.set("st", nst) : u.searchParams.delete("st");
    nd ? u.searchParams.set("tgl1", nd) : u.searchParams.delete("tgl1");
    ns ? u.searchParams.set("tgl2", ns) : u.searchParams.delete("tgl2");
    nhal && nhal !== "1" ? u.searchParams.set(param, nhal) : u.searchParams.delete(param);
    window.history.replaceState(null, "", u.toString());
  };
  const ubahQ = (v: string) => { setQ(v); setHal(undefined); simpan(v, st); };
  const ubahTgl = (d: string, sm: string) => { setDari(d); setSmp(sm); setHal(undefined); simpan(q, st, undefined, d, sm); };
  const reset = () => { setQ(""); setSt(""); setDari(""); setSmp(""); setHal(undefined); simpan("", "", undefined, "", ""); };
  const aktif = !!(q || st || dari || smp);

  const isi = daftar.map((it, i) => {
    const sembunyi = !tampil.has(i);
    if (isValidElement(it) && typeof it.type === "string") return cloneElement(it as ReactElement<{ hidden?: boolean }>, { hidden: sembunyi || undefined });
    return <div key={i} className="dp-w" hidden={sembunyi}>{it}</div>;
  });

  return (
    <>
      {bisaCari && (
        <div className="dp-bar" role="search">
          <div className="dp-cari">
            <Icon name="search" size={18} />
            <input type="search" value={q} onChange={(e) => ubahQ(e.target.value)} placeholder={`Cari ${satuan}: nama, nomor, kota, status, tanggal…`} aria-label={`Cari ${satuan}`} enterKeyHint="search" autoComplete="off" />
            {q && <button type="button" className="dp-x" onClick={() => ubahQ("")} aria-label="Hapus pencarian">×</button>}
          </div>
          {(tampilSaring || adaTanggal) && (
            <button type="button" className={`btn ghost sm dp-filterbtn ${st || dari || smp ? "on" : ""}`} onClick={() => setSheet(true)} aria-haspopup="dialog">
              <Icon name="sliders" size={18} /> Filter{(st ? 1 : 0) + (dari || smp ? 1 : 0) > 0 && <b className="dp-badge">{(st ? 1 : 0) + (dari || smp ? 1 : 0)}</b>}
            </button>
          )}
          <p className="dp-info" role="status" aria-live="polite">
            {aktif ? <>Menampilkan <b>{idx.length}</b> dari {daftar.length} {satuan}</> : <>{daftar.length} {satuan}</>}
            {aktif && <button type="button" className="dp-reset" onClick={reset}>Hapus saringan</button>}
          </p>
        </div>
      )}
      {idx.length === 0 && daftar.length > 0 && teks && (
        <div className="kosong kosong2 dp-kosong" role="status"><b>Tidak ada {satuan} yang cocok</b><p className="muted" style={{ margin: "4px 0 8px" }}>Coba kata lain atau hapus saringan.</p><button type="button" className="btn ghost sm" onClick={reset}>Hapus saringan</button></div>
      )}
      <T className={kelas} ref={wadah as never}>{isi}</T>
      <BottomSheet open={sheet} onClose={() => setSheet(false)} judul="Filter dan urutkan" aksi={<>
        <button type="button" className="btn green block" onClick={() => setSheet(false)}>Tampilkan {idx.length} {satuan}</button>
        {(st || dari || smp) && <button type="button" className="btn ghost block" onClick={() => { setSt(""); setDari(""); setSmp(""); setHal(undefined); simpan(q, "", undefined, "", ""); }}>Hapus saringan</button>}
      </>}>
        {tampilSaring && (
          <div className="dp-grup" role="group" aria-label="Saring status">
            <span className="dp-judul">Status</span>
            <div className="dp-segmen">
              <button type="button" className={`dp-chip ${st === "" ? "on" : ""}`} aria-pressed={st === ""} onClick={() => { setSt(""); setHal(undefined); simpan(q, ""); }}>Semua ({ragam.reduce((a, [, n]) => a + n, 0)})</button>
              {ragam.map(([l, n]) => <button key={l} type="button" className={`dp-chip ${st === l ? "on" : ""}`} aria-pressed={st === l} onClick={() => { setSt(l); setHal(undefined); simpan(q, l); }}>{l} ({n})</button>)}
            </div>
          </div>
        )}
        {adaTanggal && (
          <div className="dp-grup" role="group" aria-label="Saring tanggal">
            <span className="dp-judul">Tanggal</span>
            <div className="dp-segmen">
              <button type="button" className="dp-chip" onClick={() => { const h = hariLokal(0); ubahTgl(h, h); }}>Hari ini</button>
              <button type="button" className="dp-chip" onClick={() => { ubahTgl(hariLokal(-6), hariLokal(0)); }}>7 hari</button>
              <button type="button" className="dp-chip" onClick={() => { const n = new Date(); ubahTgl(`${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-01`, hariLokal(0)); }}>Bulan ini</button>
            </div>
            <div className="dp-tgl">
              <label>Dari <input type="date" value={dari} max={smp || undefined} onChange={(e) => ubahTgl(e.target.value, smp)} /></label>
              <label>Sampai <input type="date" value={smp} min={dari || undefined} onChange={(e) => ubahTgl(dari, e.target.value)} /></label>
            </div>
          </div>
        )}
      </BottomSheet>
      <Pager h={h} path={path} params={{ ...params, cari: q || undefined, st: st || undefined, tgl1: dari || undefined, tgl2: smp || undefined }} satuan={satuan} param={param} />
    </>
  );
}
