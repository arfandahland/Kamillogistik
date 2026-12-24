"use client";
import { useMemo, useState } from "react";
import SubmitButton from "./SubmitButton";
import { terbitkanInvoice } from "@/app/app/actions";

export type TagihanKasir = { qty?: number; beratManual?: boolean; beratGudangKg?: number; alasanBerat?: string; dasar?: string; satuan?: string; tarif?: number; ppnAktif?: boolean; lines?: { label: string; amount: number }[]; total?: number };

type Baris = { label: string; amount: string };
const rp = (n: number) => "Rp" + Math.round(n).toLocaleString("id-ID");
const SARAN = ["Ongkos jemput", "Ongkir antar ke alamat", "Packing kayu", "Biaya pick up", "Asuransi", "Biaya lain"];

/** Kasir menerbitkan invoice: harga satuan diisi manual (per kg, per m3, atau borongan) + baris biaya bebas. Tanpa tarif otomatis. */
export default function InvoiceForm({ id, aktualKg, volumeKg, terbesarKg, volumeM3, ada, judul, basisKunci = null, udara = false, biayaAwal = [], minKg = 50, komponen, dasar = "", aksi, mode = "finance", awal: tk }: { aksi?: (fd: FormData) => Promise<void>; mode?: "finance" | "kasir"; awal?: TagihanKasir; komponen?: { baris: string[]; borongan: boolean }; dasar?: string; minKg?: number; biayaAwal?: { ket: string; jumlah: number }[]; id: string; aktualKg: number; volumeKg: number; terbesarKg?: number; volumeM3: number; ada: boolean; judul: string; basisKunci?: "KG" | "M3" | null; udara?: boolean }) {
  const MIN_KG = minKg; // berat tagih minimal: 50 kg (dekat) atau 100 kg (pelosok), berapa pun ukuran dan timbangannya
  const unitResi = tk?.satuan === "UNIT";
  const awal: "KG" | "M3" | "UNIT" = unitResi ? "UNIT" : udara ? "KG" : basisKunci ?? "KG";
  const [satuan, setSatuan] = useState<"KG" | "M3" | "BORONGAN" | "UNIT">(awal);
  // Berat tagih FIX (arahan pemilik): selalu yang terbesar dari berat aktual dan berat volume, dibulatkan ke atas, minimal MIN_KG.
  const kgTerbesar = terbesarKg ?? Math.max(aktualKg, volumeKg);
  const kgGudang = Math.ceil(Math.max(kgTerbesar, MIN_KG));
  // Kasir boleh mengikuti surat jalan mitra atau korporat (berat mereka sering lebih tinggi); tersimpan di tagihan Kasir dan dipakai Finance.
  const manualAwal = !!tk?.beratManual && Number(tk?.qty) > 0;
  const [ikutiSj, setIkutiSj] = useState(mode === "kasir" && manualAwal);
  const [beratSj, setBeratSj] = useState(manualAwal ? String(tk?.qty) : String(kgGudang));
  const [alasanSj, setAlasanSj] = useState(tk?.alasanBerat ?? "");
  const beratSjNum = Number(beratSj.replace(",", ".")) || 0;
  // Finance memakai berat Kasir bila Kasir sudah mengikuti surat jalan; selain itu berat gudang.
  const kgFix = mode === "finance" && manualAwal ? Number(tk?.qty) : ikutiSj && beratSjNum > 0 ? Math.ceil(beratSjNum) : kgGudang;
  const [jumlah, setJumlah] = useState(awal === "UNIT" ? String(tk?.qty ?? 1) : awal === "M3" ? String(volumeM3 ? Math.max(0.01, volumeM3) : "") : String(kgFix));
  const [harga, setHarga] = useState(tk?.tarif ? String(tk.tarif) : "");
  const [ppn, setPpn] = useState(!!tk?.ppnAktif);
  // Komponen dari skema dan muatan resi (jemput, antar, sewa kontainer) disiapkan sebagai baris kosong; Kasir hanya mengisi angkanya.
  const [baris, setBaris] = useState<Baris[]>(() => {
    const ada = (tk?.lines?.length ? tk.lines.map((l) => ({ ket: l.label, jumlah: l.amount })) : biayaAwal).map((b) => ({ label: b.ket, amount: String(b.jumlah) }));
    const tambah = (komponen?.baris ?? []).filter((k) => !ada.some((a) => a.label === k)).map((k) => ({ label: k, amount: "" }));
    return [...ada, ...tambah].slice(0, 10);
  });
  const ganti = (s: "KG" | "M3" | "BORONGAN" | "UNIT") => { setSatuan(s); setJumlah(s === "UNIT" ? String(tk?.qty ?? 1) : s === "KG" ? String(kgFix) : s === "M3" ? String(volumeM3 ? Math.max(0.01, volumeM3) : "") : "1"); };
  const qtyHitung = satuan === "KG" && mode === "kasir" && ikutiSj ? Math.ceil(beratSjNum) : Number(jumlah.replace(",", ".")) || 0;
  const ongkos = useMemo(() => (satuan === "BORONGAN" ? 1 : qtyHitung) * (Number(harga.replace(/\D/g, "")) || 0), [satuan, qtyHitung, harga]);
  const tambahan = baris.reduce((a, b) => a + (Number(b.amount.replace(/\D/g, "")) || 0), 0);
  const nilaiPpn = ppn ? Math.round((ongkos + tambahan) * 0.011) : 0;
  const kirim = JSON.stringify(baris.map((b) => ({ label: b.label, amount: Number(b.amount.replace(/\D/g, "")) || 0 })));
  return (
    <form action={aksi ?? terbitkanInvoice} className="card stack" id={mode === "kasir" ? "tagihan-form" : "invoice-form"}>
      <h2>{judul}</h2>
      <p className="muted" style={{ margin: 0 }}>Harga diisi sendiri oleh Kasir. Data timbang: {aktualKg.toLocaleString("id-ID")} kg{volumeKg ? ` · volume ${volumeKg.toLocaleString("id-ID")} kg (${volumeM3.toLocaleString("id-ID")} m³)` : ""}.</p>
      {dasar && <p className="hint" style={{ margin: 0 }}>Dasar harga dari resi: <b>{dasar}</b>.{komponen && komponen.baris.length > 0 ? " Baris biaya di bawah sudah disiapkan sesuai pilihan itu; isi angkanya, hapus yang tidak dipakai." : ""}{komponen?.borongan ? " Muatan penuh biasanya ditagih Borongan." : ""}</p>}
      <input type="hidden" name="id" value={id} /><input type="hidden" name="dasar" value="TERBESAR" /><input type="hidden" name="ppn" value={ppn ? "1" : ""} /><input type="hidden" name="satuan" value={satuan} /><input type="hidden" name="baris" value={kirim} />
      <fieldset className="kchips" aria-label="Satuan harga">
        <legend className="f">Satuan harga</legend>
        {([["UNIT", "Per unit (kendaraan / alat berat)"], ["KG", "Per kg"], ["M3", "Per m³"], ["BORONGAN", "Borongan"]] as const).filter(([k]) => (unitResi ? k === "UNIT" : k !== "UNIT" && (k === "BORONGAN" || (udara ? k === "KG" : !basisKunci || k === basisKunci)))).map(([k, v]) => (
          <label key={k} className={`kchip ${satuan === k ? "on" : ""}`}><input type="radio" name="satuan_pilih" checked={satuan === k} onChange={() => ganti(k)} /> {v}</label>
        ))}
      </fieldset>
      {(basisKunci || udara) && <p className="hint" style={{ margin: 0 }}>{udara ? "Pengiriman udara ditagih per kg (standar IATA)." : `Pelanggan ini ditagih per ${basisKunci === "KG" ? "kg" : "m³"} sesuai kontraknya.`}</p>}
      {satuan === "KG" && (
        <div className="beratfix" aria-label="Rincian berat tagih">
          <div><small>Berat aktual (jumlah)</small><b className="mono">{aktualKg.toLocaleString("id-ID")} kg</b></div>
          <div><small>Berat volume (jumlah)</small><b className="mono">{volumeKg.toLocaleString("id-ID")} kg</b></div>
          <div><small>Terbesar per barang</small><b className="mono">{kgTerbesar.toLocaleString("id-ID")} kg</b></div>
          <div><small>Minimal</small><b className="mono">{MIN_KG.toLocaleString("id-ID")} kg</b></div>
          <div className="fix"><small>Berat tagih (fix)</small><b className="mono">{kgFix.toLocaleString("id-ID")} kg</b></div>
          <p className="hint">Tiap barang ditagih berat yang terbesar antara timbangan dan volumenya, lalu dijumlahkan, dibulatkan ke atas, dan paling sedikit {MIN_KG} kg.{kgFix === MIN_KG && kgTerbesar < MIN_KG ? ` Total di bawah ${MIN_KG} kg, jadi ditagih ${MIN_KG} kg.` : ""}</p>
        </div>
      )}
      {mode === "kasir" && satuan === "KG" && (
        <div className="sjfix">
          <label className="sjcek"><input type="checkbox" name="ikuti_sj" value="1" checked={ikutiSj} onChange={(e) => { setIkutiSj(e.target.checked); if (e.target.checked && !Number(beratSj)) setBeratSj(String(kgGudang)); }} /> <span><b>Ikuti surat jalan mitra atau perusahaan pengirim</b><small>Pakai bila berat di surat jalan mereka lebih tinggi (atau berbeda) dari timbangan gudang. Berat gudang tetap tercatat.</small></span></label>
          {ikutiSj && (
            <div className="stack" style={{ gap: 8 }}>
              <label className="f" htmlFor="tg-berat-sj">Berat sesuai surat jalan (kg)</label>
              <input id="tg-berat-sj" name="berat" inputMode="decimal" value={beratSj} onChange={(e) => setBeratSj(e.target.value.replace(/[^\d.,]/g, ""))} required autoComplete="off" />
              <p className="hint" style={{ margin: 0 }}>Berat gudang: {kgGudang.toLocaleString("id-ID")} kg. Paling sedikit {MIN_KG} kg.{beratSjNum > 0 && Math.ceil(beratSjNum) < MIN_KG ? <b> Berat di bawah minimum, tidak bisa disimpan.</b> : beratSjNum > 0 && Math.ceil(beratSjNum) < kgGudang ? <b> Lebih rendah dari timbangan gudang; pastikan sesuai surat jalan.</b> : ""}</p>
              <label className="f" htmlFor="tg-alasan-sj">Alasan atau nomor surat jalan (wajib)</label>
              <input id="tg-alasan-sj" name="alasan_berat" value={alasanSj} onChange={(e) => setAlasanSj(e.target.value)} maxLength={200} required minLength={5} placeholder="Contoh: Sesuai SJ mitra No. 1234" />
            </div>
          )}
        </div>
      )}
      {mode === "finance" && manualAwal && satuan === "KG" && <p className="hint" style={{ margin: 0 }}>Berat mengikuti Kasir: {Number(tk?.qty).toLocaleString("id-ID")} kg (gudang {Number(tk?.beratGudangKg ?? 0).toLocaleString("id-ID")} kg). Alasan: {tk?.alasanBerat}.</p>}
      {satuan !== "BORONGAN" && <><label className="f" htmlFor={mode === "kasir" ? "tg-jumlah" : "inv-jumlah"}>{satuan === "UNIT" ? "Jumlah unit (sesuai jumlah barang di resi)" : satuan === "KG" && mode === "kasir" && ikutiSj ? "Jumlah yang ditagih (kg)" : `Jumlah dari timbangan gudang (${satuan === "KG" ? "kg" : "m³"})`}</label>
        <input id={mode === "kasir" ? "tg-jumlah" : "inv-jumlah"} name="jumlah" inputMode="decimal" value={satuan === "KG" && mode === "kasir" && ikutiSj ? String(qtyHitung) : mode === "finance" && manualAwal && satuan === "KG" ? String(kgFix) : jumlah} readOnly aria-readonly="true" className="terkunci" /><p className="hint" style={{ margin: 0 }}>{!Number(jumlah.replace(",", ".")) ? "Gudang belum mencatat ukuran barang untuk satuan ini. Pilih satuan lain atau tunggu gudang." : (satuan === "KG" && mode === "kasir" && ikutiSj ? `Mengikuti surat jalan (berat gudang ${kgGudang.toLocaleString("id-ID")} kg).` : satuan === "KG" ? `Angka ini dari timbangan petugas gudang dan tidak bisa diubah Kasir. Berat yang ditagih minimal ${MIN_KG} kg untuk tujuan ini, berapa pun ukuran barangnya.` : "Angka ini dari ukuran yang dicatat petugas gudang dan tidak bisa diubah Kasir.")}</p></>}
      {satuan === "BORONGAN" && <input type="hidden" name="jumlah" value="1" />}
      <label className="f" htmlFor={mode === "kasir" ? "tg-harga" : "inv-harga"}>{satuan === "BORONGAN" ? "Harga borongan (Rp)" : satuan === "UNIT" ? "Harga per unit (Rp)" : `Harga per ${satuan === "KG" ? "kg" : "m³"} (Rp)`}</label>
      <input id={mode === "kasir" ? "tg-harga" : "inv-harga"} name="harga" inputMode="numeric" value={harga} onChange={(e) => setHarga(e.target.value.replace(/[^\d]/g, ""))} placeholder="Contoh: 2500" required />
      <div className="stack" style={{ gap: 8 }}>
        <b>Biaya lain (boleh kosong)</b>
        {baris.map((b, i) => (
          <div key={i} className="row biayabaris">
            <input aria-label={`Nama biaya ${i + 1}`} value={b.label} onChange={(e) => setBaris((x) => x.map((y, j) => (j === i ? { ...y, label: e.target.value } : y)))} placeholder="Nama biaya" maxLength={80} />
            <input aria-label={`Jumlah biaya ${i + 1} (Rp)`} inputMode="numeric" value={b.amount} onChange={(e) => setBaris((x) => x.map((y, j) => (j === i ? { ...y, amount: e.target.value.replace(/[^\d]/g, "") } : y)))} placeholder="Rp" />
            <button type="button" className="btn ghost sm" aria-label={`Hapus biaya ${i + 1}`} onClick={() => setBaris((x) => x.filter((_, j) => j !== i))}>Hapus</button>
          </div>
        ))}
        <div className="kchips">{SARAN.map((s) => <button key={s} type="button" className="kchip" disabled={baris.length >= 10} onClick={() => setBaris((x) => [...x, { label: s === "Biaya lain" ? "" : s, amount: "" }])}>+ {s}</button>)}</div>
      </div>
      <label className="kchip tbsama"><input type="checkbox" checked={ppn} onChange={(e) => setPpn(e.target.checked)} /> Kenakan PPN 1,1% (opsional, dihitung dari ongkos kirim + biaya lain)</label>
      {mode === "finance" && <><label className="f" htmlFor="inv-tempo">Tempo rekanan, dalam hari setelah hard copy diterima (kosong = ikuti PKS pelanggan, biasanya 14 atau 30). Customer retail membayar sebelum barang diantar, jadi kolom ini tidak dipakai.</label>
      <input id="inv-tempo" name="tempo" inputMode="numeric" placeholder="14 atau 30" /></>}
      {mode === "finance" && <><label className="f" htmlFor="inv-catatan">Catatan (boleh kosong)</label>
      <input id="inv-catatan" name="catatan" maxLength={300} autoComplete="off" /></>}
      <div className={`shiftnums ${ppn ? "four" : "three"}`} aria-live="polite">
        <div><b>{rp(ongkos)}</b><small>ongkos kirim</small></div><div><b>{rp(tambahan)}</b><small>biaya lain</small></div>{ppn && <div><b>{rp(nilaiPpn)}</b><small>PPN 1,1%</small></div>}<div><b>{rp(ongkos + tambahan + nilaiPpn)}</b><small>total invoice</small></div>
      </div>
      <SubmitButton steps={mode === "kasir" ? ["Memeriksa harga…", "Menyimpan tagihan…"] : ["Memeriksa harga…", "Menerbitkan invoice…", "Mencatat…"]}>{mode === "kasir" ? "Simpan tagihan untuk Finance" : ada ? "Terbitkan ulang invoice" : "Terbitkan invoice"}</SubmitButton>
      {mode === "finance" && ada && <p className="hint" style={{ margin: 0 }}>Menerbitkan ulang membatalkan invoice lama yang belum dibayar.</p>}
    </form>
  );
}
