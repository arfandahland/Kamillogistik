"use client";
import { useRef, useState } from "react";
import SubmitButton from "./SubmitButton";
import Icon from "./Icon";
import { kecilkanFoto } from "@/lib/imageTools";
import { simpanFotoBarang } from "@/app/app/foto-barang/actions";

/** Ambil foto barang yang ditimbang/diukur (opsional), kecilkan di HP (JPEG), lalu simpan ke resi. */
export default function FotoBarang({ resi, kembali, catatanAwal = "", sisa }: { resi: string; kembali: string; catatanAwal?: string; sisa: number }) {
  const [foto, setFoto] = useState("");
  const [err, setErr] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const inp = useRef<HTMLInputElement>(null);

  async function pilih(f: File | undefined) {
    setErr(""); if (!f) return; setSibuk(true);
    try {
      setFoto(await kecilkanFoto(f));
    } catch (e) { setErr(e instanceof Error ? e.message : "Foto tidak bisa dibaca. Coba ambil ulang."); }
    setSibuk(false);
  }

  if (sisa <= 0) return <p className="hint" style={{ margin: 0 }}>Foto barang resi ini sudah 12 (batas). Hapus yang tidak perlu untuk menambah.</p>;
  return (
    <form action={simpanFotoBarang} className="stack" style={{ gap: 8 }}>
      <input type="hidden" name="resi" value={resi} />
      <input type="hidden" name="kembali" value={kembali} />
      <input type="hidden" name="foto" value={foto} />
      <input ref={inp} type="file" accept="image/*" capture="environment" hidden onChange={(e) => pilih(e.target.files?.[0])} />
      {foto && /* eslint-disable-next-line @next/next/no-img-element */ <img src={foto} alt="Pratinjau foto barang" style={{ maxWidth: "100%", maxHeight: 300, objectFit: "contain", borderRadius: 10 }} />}
      {foto && <><label className="f" htmlFor={`fb-cat-${resi}`}>Keterangan (boleh kosong)</label><input id={`fb-cat-${resi}`} name="catatan" maxLength={200} defaultValue={catatanAwal} placeholder="Contoh: kardus coklat, lakban merah" autoComplete="off" /></>}
      {err && <div className="err" role="alert">{err}</div>}
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="btn ghost" onClick={() => inp.current?.click()} disabled={sibuk}><Icon name="camera" size={18} /> {sibuk ? "Memproses…" : foto ? "Ambil ulang" : "Foto barang (opsional)"}</button>
        {foto && <SubmitButton steps={["Menyimpan foto…"]}>Simpan foto barang</SubmitButton>}
      </div>
    </form>
  );
}
