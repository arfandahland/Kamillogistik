"use client";
import { useRef, useState } from "react";
import SubmitButton from "./SubmitButton";
import Icon from "./Icon";
import { muatGambar } from "@/lib/imageTools";

/** Ambil/pilih foto lembar bertanda tangan, kecilkan di HP (JPEG, sisi terpanjang 1400px), lalu kirim lewat formulir. */
export default function FotoLembar({ id, action, sudah, tanggal }: { id: string; action: (fd: FormData) => void | Promise<void>; sudah: boolean; tanggal: string | null }) {
  const [foto, setFoto] = useState("");
  const [err, setErr] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const inp = useRef<HTMLInputElement>(null);

  async function pilih(f: File | undefined) {
    setErr(""); if (!f) return; setSibuk(true);
    try {
      const c = await muatGambar(f);
      let sisi = 1400, q = 0.8, out = "";
      for (let i = 0; i < 5; i++) {
        const sk = Math.min(1, sisi / Math.max(c.width, c.height));
        const t = document.createElement("canvas"); t.width = Math.round(c.width * sk); t.height = Math.round(c.height * sk);
        t.getContext("2d")!.drawImage(c, 0, 0, t.width, t.height);
        out = t.toDataURL("image/jpeg", q);
        if (out.length < 700_000) break;
        sisi = Math.round(sisi * 0.8); q = Math.max(0.55, q - 0.08);
      }
      if (out.length >= 880_000) throw new Error("Foto terlalu besar. Ambil ulang.");
      setFoto(out);
    } catch (e) { setErr(e instanceof Error ? e.message : "Foto tidak bisa dibaca. Coba ambil ulang."); }
    setSibuk(false);
  }

  return (
    <form action={action} className="card stack sth-lembar noprint" style={{ gap: 10 }}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="foto" value={foto} />
      <h2 style={{ fontSize: 16, margin: 0 }}>Foto lembar bertanda tangan</h2>
      {sudah && !foto && (
        <p className="hint" style={{ margin: 0 }}>Sudah ada{tanggal ? ` (diunggah ${tanggal})` : ""}. <a href={`/app/foto-lembar/${id}`} target="_blank" rel="noopener">Lihat foto</a>. Unggah lagi bila ingin menggantinya.</p>
      )}
      {!sudah && !foto && <p className="hint" style={{ margin: 0 }}>Setelah penerima menandatangani lembar cetak, foto lembarnya di sini sebagai bukti. Pastikan seluruh lembar terlihat jelas.</p>}
      <input ref={inp} type="file" accept="image/*" capture="environment" hidden onChange={(e) => pilih(e.target.files?.[0])} />
      {foto && /* eslint-disable-next-line @next/next/no-img-element */ <img src={foto} alt="Pratinjau lembar bertanda tangan" style={{ maxWidth: "100%", maxHeight: 360, objectFit: "contain", borderRadius: 10, border: "1px solid var(--line, #e2e8f0)" }} />}
      {err && <div className="err" role="alert">{err}</div>}
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="btn ghost" onClick={() => inp.current?.click()} disabled={sibuk}><Icon name="camera" size={18} /> {sibuk ? "Memproses…" : foto ? "Ambil ulang" : sudah ? "Ganti foto" : "Foto lembar"}</button>
        {foto && <SubmitButton steps={["Menyimpan…"]}>Simpan foto lembar</SubmitButton>}
      </div>
    </form>
  );
}
