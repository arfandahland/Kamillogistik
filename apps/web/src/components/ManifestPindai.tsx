"use client";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Pemindai from "./PemindaiLoader";
import Icon from "./Icon";
import ArahBadge from "./ui/ArahBadge";
import { pindaiManifest, pindaiGudang, bongkarResi, hitungGudang, type InfoBongkar } from "@/app/app/manifest/actions";
import BottomSheet from "./ui/BottomSheet";
import HitungKoli from "./HitungKoli";
import { tambahAntrean } from "@/lib/offline/queue";

type Hasil = Awaited<ReturnType<typeof pindaiManifest>>;

/** Tambah resi ke manifest (atau cocokkan barang saat bongkar) dengan ketik kode atau pindai kamera beruntun. */
export default function ManifestPindai({ id, mode, resi = [] }: { id: string; mode: "tambah" | "bongkar" | "gudang"; resi?: { no: string; koli: number }[] }) {
  const router = useRouter();
  const [kode, setKode] = useState("");
  const [kamera, setKamera] = useState(false);
  const [log, setLog] = useState<Hasil[]>([]);
  const [sukses, setSukses] = useState<Hasil | null>(null);
  const [pending, start] = useTransition();
  const [balon, setBalon] = useState<{ kode: string; d: InfoBongkar } | null>(null);
  // Balon hitung yang tidak butuh server: bongkar tanpa sinyal, dan terima gudang.
  const [hitung, setHitung] = useState<{ no: string; koli: number; offline: boolean } | null>(null);
  const resiBanyak = (k: string) => { const c = k.trim().toUpperCase().replace(/[\s_./\\]+/g, "-"); return resi.find((r) => r.no === c && r.koli > 1); };
  const [qty, setQty] = useState(0);
  const [simpan, setSimpan] = useState(false);
  const perKoli = useRef(false); // ref: kamera memegang fungsi kirim yang lama
  const kirim = async (k: string) => {
    let h: Hasil;
    try {
      if (mode === "bongkar" && typeof navigator !== "undefined" && !navigator.onLine) throw new Error("offline");
      if (mode === "gudang") {
        const rb = resiBanyak(k);
        if (rb) { setHitung({ no: rb.no, koli: rb.koli, offline: false }); setQty(0); return { ok: true, pesan: `${rb.no}: hitung kolinya.` } as Hasil; }
        h = await pindaiGudang(id, k);
        setLog((l) => [h, ...l].slice(0, 4));
        if (h.ok) router.refresh();
        return h;
      }
      if (mode === "bongkar") {
        const info = await bongkarResi(id, k);
        if (!info.ok) { h = { ok: false, pesan: info.pesan }; setLog((l) => [h, ...l].slice(0, 4)); return h; }
        if (info.d.koli > 1 && info.d.resi === k.trim().toUpperCase().replace(/[\s_./\\]+/g, "-")) { setBalon({ kode: k, d: info.d }); setQty(info.d.koli === 1 ? 1 : info.d.turun); h = { ok: true, pesan: `Resi ${info.d.resi}: isi jumlah koli yang turun.` }; setLog((l) => [h, ...l].slice(0, 4)); return h; }
      }
      h = await pindaiManifest(id, mode as "tambah" | "bongkar", k, perKoli.current);
    } catch {
      if (mode !== "bongkar") { h = { ok: false, pesan: "Tidak ada sinyal. Coba lagi saat online." }; }
      else {
        const rb = resiBanyak(k);
        if (rb) { setHitung({ no: rb.no, koli: rb.koli, offline: true }); setQty(0); return { ok: true, pesan: `${rb.no}: tidak ada sinyal, hitung kolinya lalu simpan.` } as Hasil; }
        await tambahAntrean({ jenis: "scan_bongkar", url: "/api/bongkar", fields: { id, kode: k } });
        window.dispatchEvent(new Event("kamil-antrean"));
        h = { ok: true, pesan: `${k} tersimpan di HP, terkirim otomatis saat ada sinyal.` };
      }
    }
    setLog((l) => [h, ...l].slice(0, 4));
    if (h.ok) { if (navigator.onLine) router.refresh(); /* memuat ulang tanpa sinyal membuang halaman */ if (mode === "bongkar" && h.arah) { setSukses(h); setTimeout(() => setSukses((x) => (x === h ? null : x)), 1600); } }
    return h;
  };
  const tetapkan = async () => {
    if (!balon) return;
    setSimpan(true);
    const r = await bongkarResi(id, balon.kode, qty);
    setSimpan(false);
    if (!r.ok) { setLog((l) => [{ ok: false, pesan: r.pesan } as Hasil, ...l].slice(0, 4)); return; }
    const kurang = r.d.koli - qty;
    setLog((l) => [{ ok: true, pesan: `${r.d.resi}: ${qty} dari ${r.d.koli} koli turun${kurang > 0 ? `, ${kurang} koli kurang (dicatat sebagai selisih)` : ""}. ${r.d.scanned} dari ${r.d.expected} barang di manifest.` } as Hasil, ...l].slice(0, 4));
    setSukses({ ok: true, pesan: "", arah: r.d.arah, kota: r.d.kota, tujuan: r.d.tujuan, resi: r.d.resi });
    setTimeout(() => setSukses(null), 1600);
    setBalon(null); router.refresh();
  };
  const simpanHitung = async () => {
    if (!hitung) return;
    setSimpan(true);
    let h: Hasil;
    if (hitung.offline) {
      await tambahAntrean({ jenis: "scan_bongkar", url: "/api/bongkar", fields: { id, kode: hitung.no, qty: String(qty) } });
      window.dispatchEvent(new Event("kamil-antrean"));
      h = { ok: true, pesan: `${hitung.no}: ${qty} dari ${hitung.koli} koli tersimpan di HP, terkirim otomatis saat ada sinyal.` } as Hasil;
    } else {
      try { h = await hitungGudang(id, hitung.no, qty) as Hasil; } catch { h = { ok: false, pesan: "Tidak ada sinyal. Coba lagi saat online." } as Hasil; }
    }
    setSimpan(false);
    setLog((l) => [h, ...l].slice(0, 4));
    if (h.ok) { setHitung(null); if (navigator.onLine) router.refresh(); }
  };
  return (
    <div className="mscan">
      {hitung && <BottomSheet open onClose={() => setHitung(null)} judul={`Resi ${hitung.no}`}>
        <div className="stack">
          <p style={{ margin: 0 }}>{mode === "gudang" ? "Berapa koli yang masuk gudang?" : "Tanpa sinyal. Berapa koli yang turun dari mobil?"}</p>
          <HitungKoli koli={hitung.koli} jumlah={qty} onUbah={setQty} />
          <button type="button" className="btn" disabled={simpan} onClick={simpanHitung}>{simpan ? "Menyimpan…" : `Catat ${qty} dari ${hitung.koli} koli`}</button>
        </div>
      </BottomSheet>}
      {balon && <BottomSheet open onClose={() => setBalon(null)} judul={`Resi ${balon.d.resi}`}>
        <div className="stack">
          <p style={{ margin: 0 }}>{balon.d.penerima ? <>Untuk <b>{balon.d.penerima}</b> · </> : null}resi ini terdaftar <b>{balon.d.koli} koli</b> di manifest.</p>
          <p className="hint" style={{ margin: 0 }}>{balon.d.arah === "LOKAL" ? `Tujuan akhir di ${balon.d.kota ?? "kota ini"}: jadi stok siap diambil di gudang ini.` : `Lanjut ke ${balon.d.tujuan || "kota lain"}: jadi stok transit untuk didistribusikan Manajer Operasional.`}</p>
          <p style={{ margin: 0 }}><b>Berapa koli yang turun dari mobil?</b></p>
          <HitungKoli koli={balon.d.koli} jumlah={qty} onUbah={setQty} />
          <button type="button" className="btn" disabled={simpan} onClick={tetapkan}>{simpan ? "Menyimpan…" : `Terima ${qty} dari ${balon.d.koli} koli`}</button>
        </div>
      </BottomSheet>}
      <form onSubmit={(e) => { e.preventDefault(); const k = kode.trim(); if (!k) return; start(async () => { const h = await kirim(k); if (h.ok) setKode(""); }); }} className="manualrow">
        <input value={kode} onChange={(e) => setKode(e.target.value)} placeholder={mode === "tambah" ? "Kode resi atau kode barang" : "Kode barang (…-01)"} autoCapitalize="characters" autoComplete="off" spellCheck={false} aria-label="Kode" />
        <button className="btn" disabled={pending || !kode.trim()}>{mode === "tambah" ? "Tambah" : "Cocokkan"}</button>
      </form>
      {mode === "tambah" && <label style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 8 }}><input type="checkbox" onChange={(e) => { perKoli.current = e.target.checked; }} style={{ width: 20, height: 20, flex: "none" }} /> <span>Muat per koli (pindai barcode tiap koli yang masuk)</span></label>}
      <button type="button" className="btn ghost" onClick={() => setKamera((v) => !v)} style={{ marginTop: 10 }}><Icon name={kamera ? "close" : "scan"} size={20} /> {kamera ? "Tutup kamera" : "Pindai dengan kamera"}</button>
      {kamera && <div style={{ marginTop: 12 }}><Pemindai terus petunjuk={mode === "tambah" ? "Pindai label tiap resi. Kamera tetap menyala untuk resi berikutnya." : "Pindai label tiap barang yang diturunkan."}
        onKode={async (k) => { const h = await kirim(k); return h.ok ? { ok: true, judul: h.pesan, href: "#" } : { ok: false, error: h.pesan }; }} /></div>}
      {sukses && (
        <div className="scan-sukses" role="status" aria-live="polite" key={sukses.pesan + (sukses.resi ?? "")}>
          <span className="scan-centang" aria-hidden="true"><Icon name="check" size={28} /></span>
          <span className="scan-teks"><b>{sukses.resi ?? "Barang cocok"}</b>{sukses.arah && <ArahBadge arah={sukses.arah} kota={sukses.kota} namaTujuan={sukses.tujuan} />}</span>
        </div>)}
      {log.length > 0 && <ul className="mlog" aria-live="polite">{log.map((l, i) => <li key={i} className={l.ok ? "ok" : "bad"}><Icon name={l.ok ? "check" : "alert"} size={16} /> {l.pesan}</li>)}</ul>}
    </div>
  );
}
