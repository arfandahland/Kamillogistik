"use client";
import { useActionState, useRef, useState } from "react";
import FotoProfil from "./FotoProfil";
import { simpanArtikel } from "@/app/app/konten/artikel/actions";
import { faqKe, JENIS_DRAF, periksa, susunDraf, type BahanLayanan, type BahanRute, type Draf } from "@/lib/seoArtikel";

export type Artikel = { id: string; slug: string; judul: string; ringkasan: string; isi: string; adaFoto: boolean; terbit: boolean; tanggal: string; v: number; kataKunci: string | null; judulSeo: string | null; faq: [string, string][] };

function Pembuat({ rute, layanan, terisi, pakai }: { rute: BahanRute[]; layanan: BahanLayanan[]; terisi: boolean; pakai: (d: Draf) => void }) {
  const [jenis, setJenis] = useState("rute"), [r, setR] = useState(rute[0]?.slug ?? ""), [l, setL] = useState(layanan[0]?.slug ?? ""), [v, setV] = useState(0);
  return (
    <div className="card stack" style={{ gap: 8 }}>
      <b>Buat draf otomatis</b>
      <label className="f" htmlFor="g-jenis">Jenis artikel</label>
      <select id="g-jenis" data-nocari value={jenis} onChange={(e) => setJenis(e.target.value)}>{JENIS_DRAF.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
      {jenis === "rute" && (rute.length ? <><label className="f" htmlFor="g-rute">Rute</label><select id="g-rute" data-nocari value={r} onChange={(e) => setR(e.target.value)}>{rute.map((x) => <option key={x.slug} value={x.slug}>{x.asal} ke {x.tujuan}</option>)}</select></> : <p className="hint">Data tarif belum bisa dimuat.</p>)}
      {jenis === "layanan" && <><label className="f" htmlFor="g-lay">Layanan</label><select id="g-lay" data-nocari value={l} onChange={(e) => setL(e.target.value)}>{layanan.map((x) => <option key={x.slug} value={x.slug}>{x.judul}</option>)}</select></>}
      <button type="button" className="btn ghost" onClick={() => { const d = susunDraf(jenis, v, rute.find((x) => x.slug === r), layanan.find((x) => x.slug === l)); if (d) { pakai(d); setV(v + 1); } }}>{terisi ? "Ganti tulisan dengan draf baru" : "Susun draf"}</button>
      <p className="hint" style={{ margin: 0 }}>Draf memakai data tarif yang berlaku. Baca ulang dan tambahkan pengalaman atau foto sendiri sebelum tayang: Google menurunkan halaman yang isinya mirip-mirip.</p>
    </div>
  );
}

/** Formulir artikel. Isian disimpan di state supaya tidak hilang bila database menolak. */
export default function ArtikelForm({ a, rute = [], layanan = [], kataLain = [] }: { a?: Artikel; rute?: BahanRute[]; layanan?: BahanLayanan[]; kataLain?: string[] }) {
  const [hasil, aksi, proses] = useActionState(simpanArtikel, {});
  const [f, setF] = useState({ judul: a?.judul ?? "", judulSeo: a?.judulSeo ?? "", ringkasan: a?.ringkasan ?? "", kata: a?.kataKunci ?? "", isi: a?.isi ?? "", faq: faqKe(a?.faq) });
  const [fotoBaru, setFotoBaru] = useState(false);
  const isi = (k: keyof typeof f) => ({ value: f[k], onChange: (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value }) });
  const id = a?.id ?? "baru";
  // Pilihan tombol disimpan di isian tersembunyi supaya pasti ikut terkirim.
  const pilih = useRef<HTMLInputElement>(null);
  const set = (v: string) => () => { if (pilih.current) pilih.current.value = v; };
  const seo = periksa({ ...f, adaFoto: fotoBaru || !!a?.adaFoto }, kataLain);
  return (
    <form action={aksi} className="stack" onChange={(e) => { const t = e.target as unknown as HTMLInputElement; if (t.type === "file") setFotoBaru(!!t.files?.length); }}>
      <input type="hidden" name="id" value={a?.id ?? ""} />
      <input type="hidden" name="aksi" ref={pilih} defaultValue="draf" />
      {!a && <Pembuat rute={rute} layanan={layanan} terisi={!!f.isi} pakai={(d) => setF(d)} />}
      <label className="f" htmlFor={`k-${id}`}>Kata kunci utama</label><input id={`k-${id}`} name="kata" maxLength={80} placeholder="contoh: ekspedisi jakarta makassar" {...isi("kata")} />
      <label className="f" htmlFor={`j-${id}`}>Judul</label><input id={`j-${id}`} name="judul" required minLength={8} maxLength={140} {...isi("judul")} />
      <label className="f" htmlFor={`s-${id}`}>Judul di Google (boleh kosong, paling baik 30 sampai 60 huruf)</label><input id={`s-${id}`} name="judulSeo" maxLength={70} {...isi("judulSeo")} />
      <label className="f" htmlFor={`r-${id}`}>Ringkasan (tampil di daftar berita dan Google)</label><textarea id={`r-${id}`} name="ringkasan" required minLength={20} maxLength={240} rows={3} {...isi("ringkasan")} />
      <label className="f" htmlFor={`i-${id}`}>Isi artikel</label><textarea id={`i-${id}`} name="isi" required minLength={80} maxLength={20000} rows={14} {...isi("isi")} />
      <p className="hint" style={{ margin: 0 }}>Baris kosong memisah paragraf. ## subjudul, - daftar titik, 1. daftar nomor, [teks](/alamat) tautan.</p>
      <label className="f" htmlFor={`q-${id}`}>Tanya jawab (satu baris satu pasang: Pertanyaan | Jawaban)</label><textarea id={`q-${id}`} name="faq" maxLength={4000} rows={3} {...isi("faq")} />
      <FotoProfil label={a?.adaFoto ? "Ganti foto (boleh kosong)" : "Foto (boleh kosong)"} />
      <div className="card stack" style={{ gap: 4 }} aria-label="Pratinjau di Google">
        <small className="muted" style={{ display: "block" }}>Pratinjau di Google · kamillogistik.com/berita</small>
        <b style={{ display: "block" }}>{(f.judulSeo || f.judul || "Judul artikel").slice(0, 60)}</b>
        <small style={{ display: "block" }}>{(f.ringkasan || "Ringkasan artikel").slice(0, 160)}</small>
      </div>
      <details className="card">
        <summary style={{ cursor: "pointer" }}>Nilai SEO: <b>{seo.nilai}/100</b> <span className={`pill ${seo.nilai >= 80 ? "ok" : "wait"}`}>{seo.nilai >= 80 ? "Siap tayang" : "Perlu dilengkapi"}</span></summary>
        <ul style={{ listStyle: "none", padding: 0, margin: "8px 0 0" }}>{seo.daftar.map((c) => <li key={c.teks} style={{ color: c.ok ? "var(--st-ok, inherit)" : "inherit" }}>{c.ok ? "✓" : "○"} {c.teks}</li>)}</ul>
      </details>
      {hasil.error && <div className="err" role="alert">{hasil.error}</div>}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button className="btn" onClick={set("terbit")} disabled={proses}>{proses ? "Menyimpan…" : a?.terbit ? "Simpan perubahan" : "Tayangkan"}</button>
        <button className="btn ghost" onClick={set("draf")} disabled={proses}>{a?.terbit ? "Tarik jadi draf" : "Simpan draf"}</button>
      </div>
    </form>
  );
}
