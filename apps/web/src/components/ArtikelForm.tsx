"use client";
import { useActionState, useRef, useState } from "react";
import FotoProfil from "./FotoProfil";
import { simpanArtikel } from "@/app/app/konten/artikel/actions";

export type Artikel = { id: string; slug: string; judul: string; ringkasan: string; isi: string; adaFoto: boolean; terbit: boolean; tanggal: string; v: number };

/** Formulir artikel. Isian disimpan di state supaya tidak hilang bila database menolak. */
export default function ArtikelForm({ a }: { a?: Artikel }) {
  const [hasil, aksi, proses] = useActionState(simpanArtikel, {});
  const [judul, setJudul] = useState(a?.judul ?? ""), [ringkasan, setRingkasan] = useState(a?.ringkasan ?? ""), [isi, setIsi] = useState(a?.isi ?? "");
  const id = a?.id ?? "baru";
  // Pilihan tombol disimpan di isian tersembunyi supaya pasti ikut terkirim.
  const pilih = useRef<HTMLInputElement>(null);
  const set = (v: string) => () => { if (pilih.current) pilih.current.value = v; };
  return (
    <form action={aksi} className="stack">
      <input type="hidden" name="id" value={a?.id ?? ""} />
      <input type="hidden" name="aksi" ref={pilih} defaultValue="draf" />
      <label className="f" htmlFor={`j-${id}`}>Judul</label><input id={`j-${id}`} name="judul" required minLength={8} maxLength={140} value={judul} onChange={(e) => setJudul(e.target.value)} />
      <label className="f" htmlFor={`r-${id}`}>Ringkasan (tampil di daftar berita)</label><textarea id={`r-${id}`} name="ringkasan" required minLength={20} maxLength={240} rows={2} value={ringkasan} onChange={(e) => setRingkasan(e.target.value)} />
      <label className="f" htmlFor={`i-${id}`}>Isi artikel</label><textarea id={`i-${id}`} name="isi" required minLength={80} maxLength={20000} rows={12} value={isi} onChange={(e) => setIsi(e.target.value)} />
      <p className="hint" style={{ margin: 0 }}>Beri satu baris kosong antar paragraf. Awali baris dengan ## untuk subjudul.</p>
      <FotoProfil label={a?.adaFoto ? "Ganti foto (boleh kosong)" : "Foto (boleh kosong)"} />
      {hasil.error && <div className="err" role="alert">{hasil.error}</div>}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button className="btn" onClick={set("terbit")} disabled={proses}>{proses ? "Menyimpan…" : a?.terbit ? "Simpan perubahan" : "Tayangkan"}</button>
        <button className="btn ghost" onClick={set("draf")} disabled={proses}>{a?.terbit ? "Tarik jadi draf" : "Simpan draf"}</button>
      </div>
    </form>
  );
}
