"use client";
import { useCallback, useEffect, useState } from "react";
import { daftarAntrean, hapusAntrean, mulaiSinkronOtomatis, sinkronkan, type ItemAntrean } from "@/lib/offline/queue";
import BottomSheet from "./ui/BottomSheet";

const NAMA: Record<ItemAntrean["jenis"], string> = { resi: "Resi baru", scan_bongkar: "Pindaian bongkar", bypass: "Catatan barang depo", foto_pod: "Bukti terima", tanda_tangan: "Tanda tangan" };
const jam = (t: number) => new Date(t).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** Penanda antrean offline. Data yang ditolak server tetap tersimpan dan bisa dilihat, dikirim ulang, atau dihapus di sini. */
export default function AntreanOffline() {
  const [isi, setIsi] = useState<ItemAntrean[]>([]);
  const [terkirim, setTerkirim] = useState(0);
  const [buka, setBuka] = useState(false);
  const [kirim, setKirim] = useState(false);
  const [yakin, setYakin] = useState<number | null>(null);
  const segar = useCallback(() => { daftarAntrean().then(setIsi).catch(() => {}); }, []);
  useEffect(() => {
    segar();
    const stop = mulaiSinkronOtomatis((h) => { segar(); if (h.terkirim > 0) { setTerkirim(h.terkirim); setTimeout(() => setTerkirim(0), 4000); } });
    window.addEventListener("kamil-antrean", segar);
    return () => { stop(); window.removeEventListener("kamil-antrean", segar); };
  }, [segar]);
  const kirimUlang = async () => { setKirim(true); try { await sinkronkan(); } catch { /* tetap tersimpan */ } segar(); setKirim(false); };
  const ditolak = isi.filter((x) => x.gagal).length;
  if (isi.length === 0 && terkirim === 0) return null;
  return (
    <>
      {isi.length === 0
        ? <div className="antrean-offline ok" role="status" aria-live="polite">{terkirim} data terkirim</div>
        : <button type="button" className="antrean-offline tunda" onClick={() => setBuka(true)}>{ditolak > 0 ? `${ditolak} data ditolak, ketuk untuk lihat` : `${isi.length} data belum terkirim`}</button>}
      {buka && <BottomSheet open onClose={() => setBuka(false)} judul="Data belum terkirim">
        <div className="stack">
          {isi.length === 0 && <p style={{ margin: 0 }}>Semua data sudah terkirim.</p>}
          {isi.map((x) => (
            <div key={x.id} className="card stack" style={{ gap: 6 }}>
              <b style={{ display: "block" }}>{NAMA[x.jenis]}{x.fields.kode ? ` · ${x.fields.kode}` : ""}{x.fields.penerima ? ` · ${x.fields.penerima}` : ""}</b>
              <small className="muted">Dicatat {jam(x.dibuat)}{x.fields.qty ? ` · ${x.fields.qty} koli` : ""}</small>
              {x.gagal ? <div className="err">{x.gagal}</div> : <small className="muted">Menunggu sinyal.</small>}
              <button type="button" className="btn ghost sm" onClick={() => { if (yakin !== x.id) { setYakin(x.id!); return; } void hapusAntrean(x.id!).then(() => { setYakin(null); segar(); window.dispatchEvent(new Event("kamil-antrean")); }); }}>
                {yakin === x.id ? "Ketuk sekali lagi: hapus permanen" : "Hapus"}
              </button>
            </div>))}
          {isi.length > 0 && <button type="button" className="btn" onClick={kirimUlang} disabled={kirim}>{kirim ? "Mengirim…" : "Kirim ulang semua"}</button>}
        </div>
      </BottomSheet>}
    </>
  );
}
