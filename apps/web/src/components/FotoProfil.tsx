"use client";
import { useId, useState } from "react";

/** Pilih foto, dikecilkan di peramban, lalu dikirim bersama formulir. */
export default function FotoProfil({ label = "Ganti foto (boleh kosong)" }: { label?: string }) {
  const id = useId();
  const [data, setData] = useState(""), [err, setErr] = useState("");
  async function pilih(f?: File) {
    setErr(""); setData("");
    if (!f) return;
    try {
      const img = await createImageBitmap(f), s = Math.min(1, 900 / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      let q = 0.85, out = c.toDataURL("image/jpeg", q);
      while (out.length > 480_000 && q > 0.4) out = c.toDataURL("image/jpeg", (q -= 0.1));
      if (out.length > 480_000) return setErr("Foto terlalu besar. Pilih foto lain.");
      setData(out);
    } catch { setErr("Berkas ini tidak bisa dibaca sebagai foto."); }
  }
  return (
    <div className="stack" style={{ gap: 6 }}>
      <label className="f" htmlFor={id}>{label}</label>
      <input id={id} data-foto type="file" accept="image/*" onChange={(e) => pilih(e.target.files?.[0])} />
      <input type="hidden" name="foto" value={data} />
      {data && <img src={data} alt="Pratinjau foto baru" style={{ maxWidth: 160, borderRadius: 12 }} />}
      {err && <span className="err" role="alert">{err}</span>}
    </div>
  );
}
