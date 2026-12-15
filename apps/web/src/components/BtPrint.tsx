"use client";
import { useEffect, useState } from "react";
import Icon from "./Icon";
import { KERTAS_BT, type KertasBt, btDidukung, cetakBt, diagnosa, bacaKalibrasi, simpanKalibrasi, KALIBRASI_AWAL, type Kalibrasi, sambung, putus, namaPrinter, tersambung } from "@/lib/printBt";

const KEY = "kamil.bt.kertas";
const bantuan = "Browser ini belum membuka Bluetooth untuk website. Di Brave: ketik brave://flags/#brave-web-bluetooth-api di bilah alamat, pilih Enabled, lalu mulai ulang Brave. Atau pakai Chrome. iPhone/iPad belum didukung.";

/** Cetak langsung ke printer Bluetooth dari website, tanpa aplikasi perantara. */
export default function BtPrint({ ambil, label = "Bluetooth: cetak langsung" }: { ambil: () => HTMLElement[]; label?: string }) {
  const [kertas, setKertas] = useState<KertasBt>("58");
  const [pesan, setPesan] = useState<{ t: "ok" | "err" | "info"; s: string } | null>(null);
  const [sibuk, setSibuk] = useState(false);
  const [kal, setKal] = useState<Kalibrasi>(KALIBRASI_AWAL);
  const ubahKal = (k: Kalibrasi) => { setKal(k); simpanKalibrasi(k); };
  const [baris, setBaris] = useState<string[]>([]);
  const [nama, setNama] = useState<string | null>(null);
  useEffect(() => { setKal(bacaKalibrasi()); try { const k = localStorage.getItem(KEY) as KertasBt | null; if (k && KERTAS_BT[k]) setKertas(k); } catch { /* abaikan */ } setNama(tersambung() ? namaPrinter() : null); }, []);
  const pilih = (k: KertasBt) => { setKertas(k); try { localStorage.setItem(KEY, k); } catch { /* abaikan */ } };

  async function hubung(baru: boolean) {
    setPesan(null);
    if (!btDidukung()) { setPesan({ t: "err", s: bantuan }); return; }
    try { setNama(await sambung(baru)); putus(); setPesan({ t: "ok", s: "Printer tersambung." }); }
    catch (e) { galat(e); }
  }
  function galat(e: unknown) {
    const m = e instanceof Error ? e.message : String(e);
    if (m === "TIDAK_DIDUKUNG" || /globally disabled|disabled/i.test(m)) setPesan({ t: "err", s: bantuan });
    else if (/cancel|chooser|dibatalkan|NotFound/i.test(m)) setPesan({ t: "info", s: "Pemilihan printer dibatalkan." });
    else if (/GATT|disconnect|NetworkError|Connection|connect/i.test(m)) setPesan({ t: "err", s: `Printer tidak mau tersambung lewat Bluetooth LE. Matikan lalu nyalakan printer, di pengaturan Bluetooth HP pilih "Lupakan" untuk printer ini, tutup aplikasi cetak lain, lalu tekan Pilih printer lagi. Kode: ${m.slice(0, 160)}` });
    else setPesan({ t: "err", s: m || "Gagal mencetak lewat Bluetooth." });
  }
  async function uji() {
    setPesan(null); setBaris([]);
    if (!btDidukung()) { setPesan({ t: "err", s: bantuan }); return; }
    setSibuk(true);
    try { await diagnosa(setBaris); } catch (e) { galat(e); }
    setSibuk(false);
  }
  async function cetak() {
    setPesan(null);
    if (!btDidukung()) { setPesan({ t: "err", s: bantuan }); return; }
    const els = ambil();
    if (els.length === 0) { setPesan({ t: "err", s: "Tidak ada yang dicetak." }); return; }
    setSibuk(true);
    try {
      await cetakBt(els, kertas, (i, n) => setPesan({ t: "info", s: `Mengirim ${i} dari ${n} ke printer…` }));
      setNama(namaPrinter()); setPesan({ t: "ok", s: `Terkirim ke ${namaPrinter() ?? "printer"}. Tunggu kertas keluar.` });
    } catch (e) { galat(e); }
    setSibuk(false);
  }

  return (
    <div className="btprint noprint">
      <div className="btrow">
        <button type="button" className="btn shine" disabled={sibuk} onClick={cetak}><Icon name="print" size={20} /> {sibuk ? "Mengirim…" : label}</button>
        <select aria-label="Jenis printer" value={kertas} onChange={(e) => pilih(e.target.value as KertasBt)}>
          {(Object.keys(KERTAS_BT) as KertasBt[]).map((k) => <option key={k} value={k}>{KERTAS_BT[k].nama}</option>)}
        </select>
        <button type="button" className="btn ghost" disabled={sibuk} onClick={() => hubung(true)}>{nama ? `Ganti printer (${nama})` : "Pilih printer"}</button>
        <button type="button" className="btn ghost" disabled={sibuk} onClick={uji}>Uji sambungan printer</button>
      </div>
      {(kertas === "76e" || kertas === "76t") && (
        <div className="btkal">
          <label>Tinggi gambar (mm)<input type="number" inputMode="decimal" min={40} max={120} step={1} value={kal.tinggi} onChange={(e) => ubahKal({ ...kal, tinggi: Number(e.target.value) || KALIBRASI_AWAL.tinggi })} /></label>
          <label>Panjang 1 label + celah (mm)<input type="number" inputMode="decimal" min={40} max={160} step={1} value={kal.pitch} onChange={(e) => ubahKal({ ...kal, pitch: Number(e.target.value) || KALIBRASI_AWAL.pitch })} /></label>
          <label>Jarak tepi kiri-kanan (mm)<input type="number" inputMode="decimal" min={0} max={15} step={0.5} value={kal.sisi} onChange={(e) => ubahKal({ ...kal, sisi: Number(e.target.value) || 0 })} /></label>
          <label>Geser ke kanan (mm, minus = kiri)<input type="number" inputMode="decimal" min={-15} max={15} step={0.5} value={kal.geser} onChange={(e) => ubahKal({ ...kal, geser: Number(e.target.value) || 0 })} /></label>
          <small>Bila sisi kiri atau kanan terpotong: besarkan Jarak tepi, atau geser ke arah yang berlawanan. Bila bagian bawah label masih terpotong: kecilkan Tinggi gambar. Bila label berikutnya makin bergeser ke bawah: kecilkan Panjang label; bila bergeser ke atas: besarkan.</small>
        </div>
      )}
      {baris.length > 0 && <pre className="hint" style={{ marginTop: 8, whiteSpace: "pre-wrap", fontSize: 12 }}>{baris.join("\n")}</pre>}
      {pesan && <div className={pesan.t === "err" ? "err" : pesan.t === "ok" ? "ok" : "hint"} role={pesan.t === "err" ? "alert" : "status"} style={{ marginTop: 8 }}>{pesan.s}</div>}
    </div>
  );
}
