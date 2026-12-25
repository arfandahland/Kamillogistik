"use client";
import { useRef, useState } from "react";
import Icon from "./Icon";
import BottomSheet from "./ui/BottomSheet";
import SubmitButton from "./SubmitButton";
import { useToast } from "./Toast";
import { unduhGambar, unduhPdf } from "@/lib/unduhDok";
import { catatBayarSerahTerima, ubahMetodeSerahTerima } from "@/app/app/resi/[id]/serah-terima/actions";

const METODE: { k: string; t: string }[] = [{ k: "TRANSFER", t: "TF (Transfer)" }, { k: "COD", t: "COD" }, { k: "TUNAI", t: "Tunai di Kasir" }];

/** Bilah aksi Bukti Serah Terima: status bayar, cara bayar, salin ringkasan WA, unduh, cetak. Disembunyikan saat cetak. */
export default function SerahTerimaBar({ id, resiNo, lunas, metode, total, bisaCatat, bisaUbah, codOk, ringkasan }: {
  id: string; resiNo: string; lunas: boolean; metode: string; total: number; bisaCatat: boolean; bisaUbah: boolean; codOk: boolean; ringkasan: string;
}) {
  const toast = useToast();
  const formMetode = useRef<HTMLFormElement>(null);
  const [sheet, setSheet] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const salin = async () => {
    try { await navigator.clipboard.writeText(ringkasan); toast.ok("Berhasil disalin! Ringkasan WA siap ditempel"); }
    catch {
      const t = document.createElement("textarea"); t.value = ringkasan; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
      try { if (document.execCommand("copy")) toast.ok("Berhasil disalin! Ringkasan WA siap ditempel"); else toast.err("Tidak bisa menyalin. Salin manual dari layar."); } catch { toast.err("Tidak bisa menyalin. Salin manual dari layar."); }
      t.remove();
    }
  };
  const unduh = async () => { setSibuk(true); try { await unduhGambar(); } catch { toast.err("Gagal membuat gambar. Coba lagi."); } setSibuk(false); };
  const unduhP = async () => { setSibuk(true); try { await unduhPdf(); } catch { toast.err("Gagal membuat PDF. Coba lagi."); } setSibuk(false); };
  const cetak = () => window.print();
  /** Cetak thermal 100x150 mm (A6): ukuran kertas disuntik sementara, tampilan dipadatkan lewat kelas body.sth-thermal. */
  const cetakThermal = () => {
    const st = document.createElement("style"); st.textContent = "@page{size:100mm 150mm;margin:3mm}";
    document.head.appendChild(st); document.body.classList.add("sth-thermal");
    const bersih = () => { st.remove(); document.body.classList.remove("sth-thermal"); window.removeEventListener("afterprint", bersih); };
    window.addEventListener("afterprint", bersih); window.print();
  };
  return (
    <>
      <div className="sth-bar noprint" role="toolbar" aria-label="Aksi bukti serah terima">
        <div className="sth-kiri">
          <div className="sth-seg" role="group" aria-label="Status pembayaran">
            <button type="button" className={`sth-pil ok ${lunas ? "on" : ""}`} aria-pressed={lunas} disabled={lunas || !bisaCatat} onClick={() => setSheet(true)} title={lunas ? "Sudah lunas" : bisaCatat ? "Catat pembayaran untuk melunasi" : "Hanya Kasir cabang asal yang mencatat pembayaran"}>LUNAS</button>
            <button type="button" className={`sth-pil bad ${!lunas ? "on" : ""}`} aria-pressed={!lunas} disabled title={lunas ? "Pembayaran yang sudah tercatat tidak dibatalkan dari sini" : "Belum ada pembayaran tercatat"}>BELUM LUNAS</button>
          </div>
          <form ref={formMetode} action={ubahMetodeSerahTerima} className="sth-metode" aria-label="Cara bayar">
            <input type="hidden" name="id" value={id} />
            {METODE.map((m) => (
              <label key={m.k} className={`sth-opsi ${metode === m.k ? "on" : ""}`} style={m.k === "COD" && !codOk ? { opacity: 0.5 } : undefined} title={m.k === "COD" && !codOk ? "COD hanya untuk tujuan Sulawesi Selatan" : undefined}>
                <input type="radio" name="bayar" value={m.k} defaultChecked={metode === m.k} disabled={!bisaUbah || (m.k === "COD" && !codOk)} onChange={() => formMetode.current?.requestSubmit()} /> {m.t}
              </label>
            ))}
          </form>
        </div>
        <div className="sth-kanan">
          <button type="button" className="btn ghost" onClick={salin}><Icon name="copy" size={18} /> Salin Ringkasan WA</button>
          <button type="button" className="btn ghost" onClick={unduhP} disabled={sibuk}><Icon name="file" size={18} /> {sibuk ? "Membuat…" : "Unduh PDF"}</button>
          <button type="button" className="btn ghost" onClick={unduh} disabled={sibuk}><Icon name="file" size={18} /> {sibuk ? "Membuat…" : "Unduh Gambar"}</button>
          <button type="button" className="btn ghost" onClick={cetakThermal}><Icon name="print" size={18} /> Thermal 100×150</button>
          <button type="button" className="btn shine" onClick={cetak}><Icon name="print" size={18} /> Cetak Serah Terima</button>
        </div>
      </div>
      <div className="sth-bawah noprint">
        <button type="button" className="btn ghost" onClick={unduhP} disabled={sibuk}><Icon name="file" size={18} /> {sibuk ? "Membuat…" : "Unduh PDF"}</button>
        <button type="button" className="btn ghost" onClick={unduh} disabled={sibuk}><Icon name="file" size={18} /> {sibuk ? "Membuat…" : "Unduh Gambar"}</button>
        <button type="button" className="btn ghost" onClick={salin}><Icon name="copy" size={18} /> Salin WA</button>
        <button type="button" className="btn shine" onClick={cetak}><Icon name="print" size={18} /> Cetak Serah Terima</button>
      </div>
      {sheet && (
        <BottomSheet open onClose={() => setSheet(false)} judul={`Catat pembayaran ${resiNo}`}>
          <form action={catatBayarSerahTerima} className="stack">
            <input type="hidden" name="id" value={id} />
            <div className="rbf"><label className="f" htmlFor="sth-metode">Cara bayar di loket</label>
              <select id="sth-metode" name="metode" defaultValue={metode === "TRANSFER" ? "TRANSFER" : "TUNAI"}><option value="TUNAI">Tunai di Kasir</option><option value="TRANSFER">Transfer (TF)</option></select></div>
            <div className="rbf"><label className="f" htmlFor="sth-jumlah">Jumlah diterima (Rp)</label><input id="sth-jumlah" name="jumlah" inputMode="numeric" defaultValue={total > 0 ? String(total) : ""} required /></div>
            <div className="rbf"><label className="f" htmlFor="sth-ref">Referensi transfer (boleh kosong)</label><input id="sth-ref" name="referensi" maxLength={120} autoComplete="off" /></div>
            <SubmitButton className="btn green block" steps={["Mencatat pembayaran…"]}>Catat dan tandai lunas</SubmitButton>
            <p className="hint" style={{ margin: 0 }}>Uang yang dicatat masuk ke Tutup Kas hari ini. Status LUNAS hanya muncul bila jumlah yang tercatat mencukupi total tagihan.</p>
          </form>
        </BottomSheet>
      )}
    </>
  );
}
