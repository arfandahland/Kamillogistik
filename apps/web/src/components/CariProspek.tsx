"use client";
import { useState } from "react";

const MEDIA: [string, (q: string) => string][] = [
  ["Google Maps", (q) => `https://www.google.com/maps/search/${q}`],
  ["Google", (q) => `https://www.google.com/search?q=${q}`],
  ["Instagram", (q) => `https://www.instagram.com/explore/search/keyword/?q=${q}`],
  ["Facebook", (q) => `https://www.facebook.com/search/pages?q=${q}`],
  ["TikTok", (q) => `https://www.tiktok.com/search?q=${q}`],
  ["Tokopedia", (q) => `https://www.tokopedia.com/search?st=shop&q=${q}`],
  ["Shopee", (q) => `https://shopee.co.id/search?keyword=${q}`],
];
const IDE = ["toko bangunan", "distributor sembako", "dealer motor", "toko mebel", "grosir pakaian", "sparepart alat berat"];

/** Mencari calon pelanggan di media online. Membuka pencarian di situs tersebut; data dicatat sendiri ke daftar prospek. */
export default function CariProspek() {
  const [usaha, setUsaha] = useState(""), [kota, setKota] = useState("");
  const q = encodeURIComponent(`${usaha} ${kota}`.trim());
  return (
    <details className="card">
      <summary style={{ cursor: "pointer" }}>▾ <b>Cari calon pelanggan di media online</b></summary>
      <div className="stack" style={{ gap: 8, marginTop: 8 }}>
        <label className="f" htmlFor="c-usaha">Jenis usaha</label><input id="c-usaha" list="c-ide" value={usaha} onChange={(e) => setUsaha(e.target.value)} placeholder="Contoh toko bangunan" autoComplete="off" />
        <datalist id="c-ide">{IDE.map((i) => <option key={i} value={i} />)}</datalist>
        <label className="f" htmlFor="c-kota">Kota</label><input id="c-kota" value={kota} onChange={(e) => setKota(e.target.value)} placeholder="Contoh Makassar" autoComplete="off" />
        {usaha.trim().length < 3 ? <p className="hint" style={{ margin: 0 }}>Isi jenis usaha untuk membuka pencarian.</p>
          : <div className="fchips">{MEDIA.map(([n, url]) => <a key={n} className="fchip" href={url(q)} target="_blank" rel="noopener noreferrer">{n}</a>)}</div>}
        <p className="hint" style={{ margin: 0 }}>Catat hanya kontak usaha yang memang dipublikasikan, lalu simpan sebagai prospek beserta sumbernya.</p>
      </div>
    </details>
  );
}
