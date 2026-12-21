"use client";
import { useRef, useState } from "react";
import SubmitButton from "./SubmitButton";
import Icon from "./Icon";
import { muatGambar } from "@/lib/imageTools";
import { selesaikanVendor } from "@/app/app/mv/actions";

/** MV menyelesaikan kiriman vendor: nama penerima + foto penerima barang (dari SJ balik atau kiriman vendor). Tanpa tanda tangan. */
export default function MvSelesaiForm({ alloc, back, penerimaAwal }: { alloc: string; back: string; penerimaAwal?: string }) {
  const [foto, setFoto] = useState("");
  const [err, setErr] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const inp = useRef<HTMLInputElement>(null);
  async function pilih(f: File | undefined) {
    setErr(""); if (!f) return; setSibuk(true);
    try {
      const c = await muatGambar(f);
      let sisi = 1200, q = 0.75, out = "";
      for (let i = 0; i < 5; i++) {
        const sk = Math.min(1, sisi / Math.max(c.width, c.height));
        const t = document.createElement("canvas"); t.width = Math.round(c.width * sk); t.height = Math.round(c.height * sk);
        t.getContext("2d")!.drawImage(c, 0, 0, t.width, t.height);
        out = t.toDataURL("image/jpeg", q);
        if (out.length < 450_000) break;
        sisi = Math.round(sisi * 0.8); q = Math.max(0.5, q - 0.08);
      }
      if (out.length >= 590_000) throw new Error("Foto terlalu besar. Ambil ulang.");
      setFoto(out);
    } catch (e) { setErr(e instanceof Error ? e.message : "Foto tidak bisa dibaca. Coba ambil ulang."); }
    setSibuk(false);
  }
  return (
    <form action={selesaikanVendor} className="mvform mvkotak stack" style={{ gap: 8 }}>
      <b>Barang sudah diterima di tujuan?</b>
      <p className="hint" style={{ margin: 0 }}>Unggah foto penerima barang (dari surat jalan balik atau kiriman vendor). Resi langsung selesai dan pelanggan melihat status Diterima.</p>
      <input type="hidden" name="back" value={back} /><input type="hidden" name="alloc" value={alloc} /><input type="hidden" name="foto" value={foto} />
      <div className="rbf"><label className="f" htmlFor={`mvp-${alloc}`}>Nama penerima</label><input id={`mvp-${alloc}`} name="penerima" required minLength={2} maxLength={80} defaultValue={penerimaAwal} autoComplete="off" /></div>
      <div className="rbf"><label className="f" htmlFor={`mvc-${alloc}`}>Catatan kondisi (kosongkan bila baik)</label><input id={`mvc-${alloc}`} name="catatan" maxLength={300} autoComplete="off" /></div>
      <input ref={inp} type="file" accept="image/*" capture="environment" hidden onChange={(e) => pilih(e.target.files?.[0])} />
      {foto && /* eslint-disable-next-line @next/next/no-img-element */ <img src={foto} alt="Pratinjau foto penerima" style={{ maxWidth: "100%", maxHeight: 280, objectFit: "contain", borderRadius: 10 }} />}
      {err && <div className="err" role="alert">{err}</div>}
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="btn ghost" onClick={() => inp.current?.click()} disabled={sibuk}><Icon name="camera" size={18} /> {sibuk ? "Memproses…" : foto ? "Ganti foto" : "Foto penerima"}</button>
        {foto && <SubmitButton className="btn green" steps={["Menyimpan bukti terima…", "Menyelesaikan resi…"]}>Selesaikan: barang diterima</SubmitButton>}
      </div>
    </form>
  );
}
