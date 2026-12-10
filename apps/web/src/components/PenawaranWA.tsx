"use client";
import { useState } from "react";

/** Penawaran lewat WhatsApp: Marketing menulis tujuan dan perkiraan harga dari kalkulator, lalu satu ketukan membuka WhatsApp dengan pesan siap kirim. */
export default function PenawaranWA({ situs }: { situs: string }) {
  const [nama, setNama] = useState(""), [hp, setHp] = useState(""), [tujuan, setTujuan] = useState(""), [harga, setHarga] = useState("");
  const nomor = hp.replace(/\D/g, "").replace(/^0/, "62");
  const pesan = `Halo${nama ? ` ${nama}` : ""}, terima kasih sudah menghubungi Kamil Logistik Express.${tujuan ? ` Untuk pengiriman ke ${tujuan}` : " Untuk pengiriman Anda"}${harga ? `, perkiraan ongkos ${harga}` : ""}. Hitung sendiri kapan saja di ${situs}/ongkir. Tarif akhir ditetapkan Kasir saat barang diterima. Kami siap membantu.`;
  const href = nomor.length >= 9 ? `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}` : null;
  return (
    <section className="card stack" aria-label="Kirim penawaran">
      <label className="f" htmlFor="w-nama">Nama pelanggan</label><input id="w-nama" value={nama} onChange={(e) => setNama(e.target.value)} autoComplete="off" />
      <label className="f" htmlFor="w-hp">Nomor WhatsApp</label><input id="w-hp" value={hp} onChange={(e) => setHp(e.target.value)} inputMode="tel" autoComplete="off" />
      <label className="f" htmlFor="w-tuj">Kota tujuan</label><input id="w-tuj" value={tujuan} onChange={(e) => setTujuan(e.target.value)} autoComplete="off" />
      <label className="f" htmlFor="w-hrg">Perkiraan ongkos (dari kalkulator)</label><input id="w-hrg" value={harga} onChange={(e) => setHarga(e.target.value)} placeholder="Contoh Rp 1.250.000" autoComplete="off" />
      <p className="hint" style={{ margin: 0 }}>{pesan}</p>
      {href ? <a className="btn green" href={href} target="_blank" rel="noopener noreferrer">Kirim penawaran lewat WhatsApp</a> : <button type="button" className="btn" disabled>Isi nomor WhatsApp dulu</button>}
    </section>
  );
}
