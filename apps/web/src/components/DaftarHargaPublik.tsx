"use client";
import { useMemo, useState } from "react";
import { rupiah, waLink } from "@/lib/brand";

export type HargaAsal = { kode: string; kota: string; wilayah: { nama: string; layanan: string; catatan: string[]; baris: [kota: string, rate: number, minKg: number, eta: string, kodeTujuan: string][] }[] };

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const etaTeks = (e: string) => (e ? `${e.replace("-", " sampai ")} hari` : "-");

/** Daftar harga per kota asal: pilih asal, cari kota tujuan, buka kelompok wilayah. Klik "Hitung" mengisi kalkulator di atas. */
export default function DaftarHargaPublik({ data, awal }: { data: HargaAsal[]; awal?: string }) {
  const [asal, setAsal] = useState(data.some((d) => d.kode === awal) ? awal! : data[0]?.kode ?? "");
  const [q, setQ] = useState("");
  const [buka, setBuka] = useState<string | null>(null);
  const cur = data.find((d) => d.kode === asal) ?? data[0];
  const kata = useMemo(() => norm(q).split(" ").filter(Boolean), [q]);
  const hasil = useMemo(() => {
    if (!cur) return [];
    return cur.wilayah
      .map((w) => {
        const semuaCocok = kata.length > 0 && kata.every((k) => norm(w.nama).includes(k));
        const baris = kata.length === 0 || semuaCocok ? w.baris : w.baris.filter(([kota]) => kata.every((k) => norm(kota).includes(k) || norm(w.nama).includes(k)));
        return { ...w, baris };
      })
      .filter((w) => w.baris.length > 0);
  }, [cur, kata]);
  const total = hasil.reduce((n, w) => n + w.baris.length, 0);
  if (!cur) return null;
  const cari = kata.length > 0;

  const hitung = (kodeTujuan: string) => {
    window.dispatchEvent(new CustomEvent("kamil:pilih-rute", { detail: { origin: cur.kode, dest: kodeTujuan } }));
    document.getElementById("hitung")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="hg" id="daftar-harga" aria-labelledby="hg-judul">
      <h2 id="hg-judul">Daftar harga per kota</h2>
      <p className="muted">Pilih kota asal, lalu cari kota tujuan Anda. Tarif per kilogram, dengan minimal berat dan perkiraan lama pengiriman.</p>
      <div className="hg-asal" role="tablist" aria-label="Kota asal">
        {data.map((d) => {
          const n = d.wilayah.reduce((s, w) => s + w.baris.length, 0);
          return <button key={d.kode} type="button" role="tab" aria-selected={d.kode === asal} className={`hg-pill ${d.kode === asal ? "on" : ""}`} onClick={() => { setAsal(d.kode); setBuka(null); }}>Dari {d.kota}<small>{n} tujuan</small></button>;
        })}
      </div>
      <div className="hg-cari">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari kota atau provinsi tujuan" aria-label="Cari kota tujuan" enterKeyHint="search" autoComplete="off" />
        {q && <button type="button" className="hg-x" onClick={() => setQ("")} aria-label="Hapus pencarian">×</button>}
      </div>
      <p className="hg-info" role="status" aria-live="polite">{cari ? `${total} kota ditemukan dari ${cur.kota}` : `${cur.wilayah.length} wilayah tujuan dari ${cur.kota}`}</p>
      <div className="hg-grup">
        {hasil.length === 0 && <div className="card hg-kosong"><b>Kota tidak ditemukan</b><p className="muted" style={{ margin: "4px 0 10px" }}>Coba ejaan lain, atau tanyakan langsung ke kami.</p><a className="btn" href={waLink(`Halo Kamil Logistik, saya ingin menanyakan tarif dari ${cur.kota} ke ${q}.`)} target="_blank" rel="noopener noreferrer">Tanya lewat WhatsApp</a></div>}
        {hasil.map((w) => {
          const murah = Math.min(...w.baris.map((b) => b[1]));
          const terbuka = cari || buka === w.nama;
          return (
            <div className={`hg-wil ${terbuka ? "open" : ""}`} key={w.nama}>
              <button type="button" className="hg-wh" aria-expanded={terbuka} onClick={() => setBuka(terbuka && !cari ? null : w.nama)}>
                <span><b>{w.nama}</b><small>{w.baris.length} kota · mulai {rupiah(murah)}/kg</small></span>
                <i aria-hidden>{terbuka ? "−" : "+"}</i>
              </button>
              {terbuka && (
                <div className="hg-tab" role="table" aria-label={`Tarif ${cur.kota} ke ${w.nama}`}>
                  <div className="hg-tr hg-th" role="row"><span role="columnheader">Kota tujuan</span><span role="columnheader">Tarif/kg</span><span role="columnheader">Min.</span><span role="columnheader">Estimasi</span><span role="columnheader" /></div>
                  {w.baris.map(([kota, rate, min, eta, kd]) => (
                    <div className="hg-tr" role="row" key={kd}>
                      <span role="cell" className="hg-k">{kota}</span>
                      <span role="cell" className="hg-r">{rupiah(rate)}</span>
                      <span className="hg-me"><span role="cell" className="hg-m">{min} kg</span><span role="cell" className="hg-e">{etaTeks(eta)}</span></span>
                      <span role="cell"><button type="button" className="hg-hit" onClick={() => hitung(kd)} aria-label={`Hitung ongkir ${cur.kota} ke ${kota}`}>Hitung</button></span>
                    </div>
                  ))}
                  <div className="hg-ket"><b>{w.layanan}</b><ul>{w.catatan.map((c) => <li key={c}>{c}</li>)}</ul></div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="card hg-catatan">
        <b>Harga pasti dan negosiasi</b>
        <p className="muted" style={{ margin: 0 }}>Catatan layanan tiap tujuan ada di bagian bawah daftar wilayahnya. Untuk volume besar atau pengiriman rutin, hubungi kami.</p>
        <a className="btn ghost" href={waLink(`Halo Kamil Logistik, saya ingin menanyakan tarif pengiriman dari ${cur.kota}.`)} target="_blank" rel="noopener noreferrer">Tanya harga pasti lewat WhatsApp</a>
      </div>
    </section>
  );
}
