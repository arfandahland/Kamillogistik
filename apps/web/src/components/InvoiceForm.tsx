"use client";
import { useMemo, useState } from "react";
import SubmitButton from "./SubmitButton";
import { terbitkanInvoice } from "@/app/app/actions";

type Baris = { label: string; amount: string };
const rp = (n: number) => "Rp" + Math.round(n).toLocaleString("id-ID");
const SARAN = ["Ongkos jemput", "Ongkir antar ke alamat", "Packing", "Asuransi", "Biaya lain"];

/** Kasir menerbitkan invoice: harga satuan diisi manual (per kg, per m3, atau borongan) + baris biaya bebas. Tanpa tarif otomatis. */
export default function InvoiceForm({ id, aktualKg, volumeKg, volumeM3, ada, judul, basisKunci = null, udara = false, biayaAwal = [], minKg = 50, komponen, dasar = "" }: { komponen?: { baris: string[]; borongan: boolean }; dasar?: string; minKg?: number; biayaAwal?: { ket: string; jumlah: number }[]; id: string; aktualKg: number; volumeKg: number; volumeM3: number; ada: boolean; judul: string; basisKunci?: "KG" | "M3" | null; udara?: boolean }) {
  const MIN_KG = minKg; // berat tagih minimal: 50 kg (dekat) atau 100 kg (pelosok), berapa pun ukuran dan timbangannya
  const kgSaran = Math.max(aktualKg, volumeKg, MIN_KG);
  const awal: "KG" | "M3" = udara ? "KG" : basisKunci ?? "KG";
  const [satuan, setSatuan] = useState<"KG" | "M3" | "BORONGAN">(awal);
  const [jumlah, setJumlah] = useState(awal === "M3" ? String(volumeM3 ? Math.max(0.01, volumeM3) : "") : String(Math.ceil(kgSaran)));
  const [harga, setHarga] = useState("");
  // Komponen dari skema dan muatan resi (jemput, antar, sewa kontainer) disiapkan sebagai baris kosong; Kasir hanya mengisi angkanya.
  const [baris, setBaris] = useState<Baris[]>(() => {
    const ada = biayaAwal.map((b) => ({ label: b.ket, amount: String(b.jumlah) }));
    const tambah = (komponen?.baris ?? []).filter((k) => !ada.some((a) => a.label === k)).map((k) => ({ label: k, amount: "" }));
    return [...ada, ...tambah].slice(0, 10);
  });
  const ganti = (s: "KG" | "M3" | "BORONGAN") => { setSatuan(s); setJumlah(s === "KG" ? String(Math.ceil(kgSaran)) : s === "M3" ? String(volumeM3 ? Math.max(0.01, volumeM3) : "") : "1"); };
  const ongkos = useMemo(() => (satuan === "BORONGAN" ? 1 : Number(jumlah.replace(",", ".")) || 0) * (Number(harga.replace(/\D/g, "")) || 0), [satuan, jumlah, harga]);
  const tambahan = baris.reduce((a, b) => a + (Number(b.amount.replace(/\D/g, "")) || 0), 0);
  const kirim = JSON.stringify(baris.map((b) => ({ label: b.label, amount: Number(b.amount.replace(/\D/g, "")) || 0 })));
  return (
    <form action={terbitkanInvoice} className="card stack" id="invoice-form">
      <h2>{judul}</h2>
      <p className="muted" style={{ margin: 0 }}>Harga diisi sendiri oleh Kasir. Data timbang: {aktualKg.toLocaleString("id-ID")} kg{volumeKg ? ` · volume ${volumeKg.toLocaleString("id-ID")} kg (${volumeM3.toLocaleString("id-ID")} m³)` : ""}.</p>
      {dasar && <p className="hint" style={{ margin: 0 }}>Dasar harga dari resi: <b>{dasar}</b>.{komponen && komponen.baris.length > 0 ? " Baris biaya di bawah sudah disiapkan sesuai pilihan itu; isi angkanya, hapus yang tidak dipakai." : ""}{komponen?.borongan ? " Muatan penuh biasanya ditagih Borongan." : ""}</p>}
      <input type="hidden" name="id" value={id} /><input type="hidden" name="satuan" value={satuan} /><input type="hidden" name="baris" value={kirim} />
      <fieldset className="kchips" aria-label="Satuan harga">
        <legend className="f">Satuan harga</legend>
        {([["KG", "Per kg"], ["M3", "Per m³"], ["BORONGAN", "Borongan"]] as const).filter(([k]) => k === "BORONGAN" || (udara ? k === "KG" : !basisKunci || k === basisKunci)).map(([k, v]) => (
          <label key={k} className={`kchip ${satuan === k ? "on" : ""}`}><input type="radio" name="satuan_pilih" checked={satuan === k} onChange={() => ganti(k)} /> {v}</label>
        ))}
      </fieldset>
      {(basisKunci || udara) && <p className="hint" style={{ margin: 0 }}>{udara ? "Pengiriman udara ditagih per kg (standar IATA)." : `Pelanggan ini ditagih per ${basisKunci === "KG" ? "kg" : "m³"} sesuai kontraknya.`}</p>}
      {satuan !== "BORONGAN" && <><label className="f" htmlFor="inv-jumlah">Jumlah dari timbangan gudang ({satuan === "KG" ? "kg" : "m³"})</label>
        <input id="inv-jumlah" name="jumlah" inputMode="decimal" value={jumlah} readOnly aria-readonly="true" className="terkunci" /><p className="hint" style={{ margin: 0 }}>{!Number(jumlah.replace(",", ".")) ? "Gudang belum mencatat ukuran barang untuk satuan ini. Pilih satuan lain atau tunggu gudang." : (satuan === "KG" ? `Angka ini dari timbangan petugas gudang dan tidak bisa diubah Kasir. Berat yang ditagih minimal ${MIN_KG} kg untuk tujuan ini, berapa pun ukuran barangnya.` : "Angka ini dari ukuran yang dicatat petugas gudang dan tidak bisa diubah Kasir.")}</p></>}
      {satuan === "BORONGAN" && <input type="hidden" name="jumlah" value="1" />}
      <label className="f" htmlFor="inv-harga">{satuan === "BORONGAN" ? "Harga borongan (Rp)" : `Harga per ${satuan === "KG" ? "kg" : "m³"} (Rp)`}</label>
      <input id="inv-harga" name="harga" inputMode="numeric" value={harga} onChange={(e) => setHarga(e.target.value.replace(/[^\d]/g, ""))} placeholder="Contoh: 2500" required />
      <div className="stack" style={{ gap: 8 }}>
        <b>Biaya lain (boleh kosong)</b>
        {baris.map((b, i) => (
          <div key={i} className="row">
            <input aria-label={`Nama biaya ${i + 1}`} value={b.label} onChange={(e) => setBaris((x) => x.map((y, j) => (j === i ? { ...y, label: e.target.value } : y)))} placeholder="Nama biaya" maxLength={80} />
            <input aria-label={`Jumlah biaya ${i + 1} (Rp)`} inputMode="numeric" value={b.amount} onChange={(e) => setBaris((x) => x.map((y, j) => (j === i ? { ...y, amount: e.target.value.replace(/[^\d]/g, "") } : y)))} placeholder="Rp" />
            <button type="button" className="btn ghost sm" aria-label={`Hapus biaya ${i + 1}`} onClick={() => setBaris((x) => x.filter((_, j) => j !== i))}>Hapus</button>
          </div>
        ))}
        <div className="kchips">{SARAN.map((s) => <button key={s} type="button" className="kchip" disabled={baris.length >= 10} onClick={() => setBaris((x) => [...x, { label: s === "Biaya lain" ? "" : s, amount: "" }])}>+ {s}</button>)}</div>
      </div>
      <label className="f" htmlFor="inv-tempo">Tempo rekanan, dalam hari setelah hard copy diterima (kosong = ikuti PKS pelanggan, biasanya 14 atau 30). Customer retail membayar sebelum barang diantar, jadi kolom ini tidak dipakai.</label>
      <input id="inv-tempo" name="tempo" inputMode="numeric" placeholder="14 atau 30" />
      <label className="f" htmlFor="inv-catatan">Catatan (boleh kosong)</label>
      <input id="inv-catatan" name="catatan" maxLength={300} autoComplete="off" />
      <div className="shiftnums three" aria-live="polite">
        <div><b>{rp(ongkos)}</b><small>ongkos kirim</small></div><div><b>{rp(tambahan)}</b><small>biaya lain</small></div><div><b>{rp(ongkos + tambahan)}</b><small>total invoice</small></div>
      </div>
      <SubmitButton steps={["Memeriksa harga…", "Menerbitkan invoice…", "Mencatat…"]}>{ada ? "Terbitkan ulang invoice" : "Terbitkan invoice"}</SubmitButton>
      {ada && <p className="hint" style={{ margin: 0 }}>Menerbitkan ulang membatalkan invoice lama yang belum dibayar.</p>}
    </form>
  );
}
