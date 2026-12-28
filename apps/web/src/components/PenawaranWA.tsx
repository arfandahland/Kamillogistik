"use client";
import { useState } from "react";

const LAYANAN = {
  LAUT: ["🚢", "kirim barang lewat laut", "Laut"], DARAT: ["🚚", "kirim barang lewat darat", "Darat"], KENDARAAN: ["🏍️", "kirim motor dan mobil", "Kendaraan"], BERAT: ["🏗️", "kirim alat berat dan pindahan", "Alat berat"],
} as const;
type L = keyof typeof LAYANAN;
type Isi = { sapa: string; tujuan: string; harga: string; ikon: string; apa: string; situs: string };
const ongkos = (i: Isi) => (i.harga ? `\n💰 Perkiraan ongkos: *${i.harga}*` : "");
const ke = (i: Isi) => (i.tujuan ? ` ke *${i.tujuan}*` : "");

// Susunan teks bergantian. Hanya memuat hal yang memang ada: kalkulator, lacak resi, dan harga akhir dari Kasir.
const GAYA: Record<string, ((i: Isi) => string)[]> = {
  Ramah: [
    (i) => `Halo ${i.sapa} 👋\n\nMau ${i.apa}${ke(i)}? ${i.ikon}\nKamil Logistik Express siap bantu.${ongkos(i)}\n\n📦 Resi bisa dilacak online\n🧮 Cek ongkir: ${i.situs}/ongkir\n\nBalas pesan ini kalau mau kami bantu jadwalkan 🙏`,
    (i) => `Hai ${i.sapa} 😊\n\n${i.ikon} Barangnya mau berangkat${ke(i)}? Serahkan ke kami.${ongkos(i)}\n\n✅ Status kiriman bisa dicek kapan saja\n✅ Hitung sendiri ongkirnya: ${i.situs}/ongkir\n\nKapan barangnya siap, Kak? 📅`,
  ],
  Resmi: [
    (i) => `Yth. ${i.sapa},\n\nPerkenankan kami dari *Kamil Logistik Express* menawarkan layanan ${i.apa}${ke(i)} ${i.ikon}${ongkos(i)}\n\n📄 Setiap kiriman memiliki resi yang dapat dilacak\n🌐 Informasi ongkos: ${i.situs}/ongkir\n\nKami menunggu kabar baik dari Bapak/Ibu. Terima kasih 🙏`,
  ],
  Promo: [
    (i) => `📣 *${i.ikon} ${i.apa.toUpperCase()}${i.tujuan ? " KE " + i.tujuan.toUpperCase() : ""}*\n\n${i.sapa}, jangan tunda kirimannya!${ongkos(i)}\n\n⚡ Pesan hari ini, kami bantu atur jadwalnya\n🔎 Lacak resi online\n👉 ${i.situs}/ongkir`,
    (i) => `${i.ikon}✨ *Kirim barang jadi gampang* ✨\n\n${i.sapa}, mau ${i.apa}${ke(i)}?${ongkos(i)}\n\n1️⃣ Balas pesan ini\n2️⃣ Barang diterima dan ditimbang\n3️⃣ Pantau lewat nomor resi\n\n👉 ${i.situs}/ongkir`,
  ],
};

/** Penawaran lewat WhatsApp: teks dengan ikon disusun otomatis, masih bisa diubah sebelum dikirim. */
export default function PenawaranWA({ situs }: { situs: string }) {
  const [nama, setNama] = useState(""), [hp, setHp] = useState(""), [tujuan, setTujuan] = useState(""), [harga, setHarga] = useState("");
  const [layanan, setLayanan] = useState<L>("LAUT"), [gaya, setGaya] = useState("Ramah"), [ke_, setKe] = useState(0), [ubah, setUbah] = useState<string | null>(null), [salin, setSalin] = useState("");
  const pilihan = GAYA[gaya]!;
  const [ikon, apa] = LAYANAN[layanan];
  const buat = pilihan[ke_ % pilihan.length]!({ sapa: nama.trim() || "Kak", tujuan: tujuan.trim(), harga: harga.trim(), ikon, apa, situs }) + "\n\n_Harga akhir ditetapkan Kasir saat barang diterima._";
  const pesan = ubah ?? buat;
  const nomor = hp.replace(/\D/g, "").replace(/^0/, "62");
  const href = nomor.length >= 9 ? `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}` : null;
  const susunUlang = <T,>(set: (v: T) => void) => (v: T) => { set(v); setUbah(null); setSalin(""); };
  return (
    <section className="card stack" aria-label="Susun penawaran">
      <label className="f" htmlFor="w-nama">Nama pelanggan</label><input id="w-nama" value={nama} onChange={(e) => susunUlang(setNama)(e.target.value)} autoComplete="off" />
      <label className="f" htmlFor="w-hp">Nomor WhatsApp</label><input id="w-hp" value={hp} onChange={(e) => setHp(e.target.value)} inputMode="tel" autoComplete="off" />
      <label className="f" htmlFor="w-lay">Layanan</label>
      <select id="w-lay" value={layanan} onChange={(e) => susunUlang(setLayanan)(e.target.value as L)}>{Object.entries(LAYANAN).map(([k, [i, , n]]) => <option key={k} value={k}>{i} {n}</option>)}</select>
      <label className="f" htmlFor="w-tuj">Kota tujuan</label><input id="w-tuj" value={tujuan} onChange={(e) => susunUlang(setTujuan)(e.target.value)} autoComplete="off" />
      <label className="f" htmlFor="w-hrg">Perkiraan ongkos (dari kalkulator)</label><input id="w-hrg" value={harga} onChange={(e) => susunUlang(setHarga)(e.target.value)} placeholder="Contoh Rp 1.250.000" autoComplete="off" />
      <div className="chips" role="group" aria-label="Gaya bahasa">{Object.keys(GAYA).map((g) => <button key={g} type="button" className={`chip ${gaya === g ? "on" : ""}`} aria-pressed={gaya === g} onClick={() => { setKe(0); susunUlang(setGaya)(g); }}>{g}</button>)}</div>
      <label className="f" htmlFor="w-psn">Teks penawaran (boleh diubah)</label>
      <textarea id="w-psn" rows={12} value={pesan} onChange={(e) => setUbah(e.target.value)} />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {pilihan.length > 1 && <button type="button" className="btn ghost sm" onClick={() => { setKe(ke_ + 1); setUbah(null); setSalin(""); }}>Buat variasi lain</button>}
        <button type="button" className="btn ghost sm" onClick={() => navigator.clipboard.writeText(pesan).then(() => setSalin("Teks tersalin."), () => setSalin("Tidak bisa menyalin. Pilih teks lalu salin manual."))}>Salin teks</button>
        {salin && <span className="hint" role="status">{salin}</span>}
      </div>
      {href ? <a className="btn green" href={href} target="_blank" rel="noopener noreferrer">Kirim penawaran lewat WhatsApp</a> : <button type="button" className="btn" disabled>Isi nomor WhatsApp dulu</button>}
    </section>
  );
}
