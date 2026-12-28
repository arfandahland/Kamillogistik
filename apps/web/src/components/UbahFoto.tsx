"use client";
import { useState } from "react";
import { kompresFoto } from "@/lib/offline/kompres";
import { simpanFoto } from "@/app/app/akun/actions";

export default function UbahFoto() {
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);
  async function pilih(f: File | undefined) {
    if (!f) return;
    setSibuk(true); setPesan("");
    try {
      const kecil = await kompresFoto(f, 60, 384);
      const data = await new Promise<string>((ok, gagal) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = gagal; r.readAsDataURL(kecil); });
      const galat = await simpanFoto(data);
      if (galat) setPesan(galat); else window.location.reload();
    } catch { setPesan("Foto tidak bisa dibaca. Pilih foto lain."); }
    setSibuk(false);
  }
  return (
    <div className="stack" style={{ gap: 6, flexBasis: "100%" }}>
      <label className="btn ghost sm">{sibuk ? "Menyimpan foto…" : "Ganti foto"}
        <input type="file" accept="image/*" className="sr-only" disabled={sibuk} onChange={(e) => pilih(e.target.files?.[0])} /></label>
      {pesan && <div className="err" role="alert">{pesan}</div>}
    </div>
  );
}
