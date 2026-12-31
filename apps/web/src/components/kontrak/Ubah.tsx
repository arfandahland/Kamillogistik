"use client";
import { useState } from "react";
import type { IsiKontrak, Pihak } from "@kamil/core";

export type Bagian = "data" | "pihak1" | "pihak2" | "denah" | "lain" | number;
type Kolom = [kunci: string, label: string, jenis?: "angka" | "tanggal" | "panjang"];

const PIHAK: Kolom[] = [["nama", "Nama lengkap"], ["nik", "NIK"], ["ttl", "Tempat, tanggal lahir"], ["pekerjaan", "Pekerjaan / nama usaha"], ["alamat", "Alamat", "panjang"], ["telepon", "Nomor telepon"]];
const KOLOM: Record<string, Kolom[]> = {
  data: [["judul", "Judul"], ["nomor", "Nomor surat"], ["alamatObjek", "Alamat ruko"], ["kota", "Kota penandatanganan"], ["tanggal", "Tanggal tanda tangan (awal renovasi)", "tanggal"], ["harga", "Harga sewa seluruh masa (Rp)", "angka"],
    ["dpPersen", "Tanda jadi (%)", "angka"], ["renovasiBulan", "Masa renovasi (bulan)", "angka"], ["sewaBulan", "Masa sewa (bulan)", "angka"], ["rekening", "Rekening pemilik"], ["meter", "Nomor meter listrik"]],
  pihak1: PIHAK, pihak2: PIHAK,
  denah: [["depan", "Batas depan"], ["belakang", "Batas belakang"], ["kiri", "Batas kiri"], ["kanan", "Batas kanan"], ["lebar", "Lebar (m)", "angka"], ["panjang", "Panjang (m)", "angka"], ["bilik", "Jumlah bilik", "angka"], ["ukuranBilik", "Ukuran tiap bilik"]],
  lain: [["pengantar", "Kalimat pengantar", "panjang"], ["saksi1", "Nama saksi 1"], ["saksi2", "Nama saksi 2"], ["lampiran", "Daftar lampiran (satu per baris)", "panjang"]],
};

export default function Ubah({ konten, bagian, jumlahTtd, simpan }: { konten: IsiKontrak; bagian: Bagian; jumlahTtd: number; simpan: (k: IsiKontrak) => Promise<string | null> }) {
  const pasal = typeof bagian === "number" ? konten.pasal[bagian] ?? { judul: "", isi: "" } : null;
  const sumber: Record<string, unknown> = pasal ?? (bagian === "pihak1" || bagian === "pihak2" || bagian === "denah" ? (konten[bagian] as unknown as Record<string, unknown>) : (konten as unknown as Record<string, unknown>));
  const kolom: Kolom[] = pasal ? [["judul", "Judul pasal"], ["isi", "Isi pasal", "panjang"]] : KOLOM[bagian as string] ?? [];
  const [nilai, setNilai] = useState<Record<string, string>>(() => Object.fromEntries(kolom.map(([k]) => [k, String(sumber[k] ?? "")])));
  const [sibuk, setSibuk] = useState(false), [galat, setGalat] = useState<string | null>(null), [hapus, setHapus] = useState(false);

  async function kirim(buang: boolean) {
    setSibuk(true); setGalat(null);
    const ubah = Object.fromEntries(kolom.map(([k, , j]) => [k, j === "angka" ? Math.max(0, Number(nilai[k]) || 0) : nilai[k]]));
    let k: IsiKontrak;
    if (typeof bagian === "number") {
      const daftar = [...konten.pasal];
      if (buang) daftar.splice(bagian, 1); else daftar[bagian] = ubah as IsiKontrak["pasal"][number];
      k = { ...konten, pasal: daftar };
    } else if (bagian === "pihak1" || bagian === "pihak2") k = { ...konten, [bagian]: ubah as Pihak };
    else if (bagian === "denah") k = { ...konten, denah: ubah as unknown as IsiKontrak["denah"] };
    else k = { ...konten, ...ubah };
    const g = await simpan(k).catch(() => "Koneksi terputus. Coba lagi.");
    if (g) { setGalat(g); setSibuk(false); }
  }

  return (
    <form className="kk-form" onSubmit={(e) => { e.preventDefault(); kirim(false); }}>
      {kolom.map(([k, label, j]) => (
        <label key={k}>{label}
          {j === "panjang"
            ? <textarea rows={k === "isi" ? 12 : 3} value={nilai[k] ?? ""} onChange={(e) => setNilai({ ...nilai, [k]: e.target.value })} />
            : <input type={j === "tanggal" ? "date" : j === "angka" ? "number" : "text"} min={j === "angka" ? 0 : undefined} value={nilai[k] ?? ""} onChange={(e) => setNilai({ ...nilai, [k]: e.target.value })} />}
        </label>
      ))}
      {pasal && <p className="kk-kecil">Awali baris dengan <b>-</b> untuk butir atau <b>1.</b> untuk nomor. Angka otomatis: {"{harga} {terbilang} {dp} {pelunasan} {mulai_sewa} {akhir_sewa}"}.</p>}
      {jumlahTtd > 0 && <p className="kk-peringatan">Menyimpan akan membatalkan {jumlahTtd} tanda tangan yang sudah ada. Semua harus tanda tangan ulang.</p>}
      {galat && <p className="kk-galat" role="alert">{galat}</p>}
      <button className="kk-btn utama" disabled={sibuk}>{sibuk ? "Menyimpan…" : "Simpan perubahan"}</button>
      {typeof bagian === "number" && bagian < konten.pasal.length && (
        <button type="button" className="kk-btn bahaya" disabled={sibuk} onClick={() => (hapus ? kirim(true) : setHapus(true))}>{hapus ? "Ketuk sekali lagi untuk menghapus" : "Hapus pasal ini"}</button>
      )}
    </form>
  );
}
