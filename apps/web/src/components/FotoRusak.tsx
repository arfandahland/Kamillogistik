"use client";
import { useEffect, useRef, useState } from "react";
import { kecilkanFoto } from "@/lib/imageTools";

/**
 * Foto kerusakan: muncul dan WAJIB diisi saat hasil QC "RUSAK". Hasilnya dikirim sebagai isian "foto".
 * Tanpa `aktif`, ia mengikuti pilihan <select name="hasil"> pada formulir yang memuatnya.
 */
export default function FotoRusak({ aktif }: { aktif?: boolean }) {
  const kotak = useRef<HTMLDivElement>(null);
  const [ikut, setIkut] = useState(false);
  const [foto, setFoto] = useState("");
  const [err, setErr] = useState("");
  const tampil = aktif ?? ikut;

  useEffect(() => {
    if (aktif !== undefined) return;
    const s = kotak.current?.closest("form")?.querySelector<HTMLSelectElement>("select[name=hasil]");
    if (!s) return;
    const baca = () => setIkut(s.value === "RUSAK");
    baca();
    s.addEventListener("change", baca);
    return () => s.removeEventListener("change", baca);
  }, [aktif]);

  async function pilih(el: HTMLInputElement) {
    const f = el.files?.[0];
    setErr(""); setFoto("");
    if (!f) return;
    el.setCustomValidity("Tunggu, foto sedang diproses.");
    try { setFoto(await kecilkanFoto(f)); el.setCustomValidity(""); }
    catch (e) { const p = e instanceof Error ? e.message : "Foto tidak bisa dibaca. Ambil ulang."; setErr(p); el.setCustomValidity(p); }
  }

  return (
    <div ref={kotak}>
      {tampil && (
        <div className="stack" style={{ gap: 8 }}>
          <label className="f">Foto kerusakan (wajib)
            <input type="file" accept="image/*" capture="environment" required={!foto} onChange={(e) => pilih(e.currentTarget)} />
          </label>
          <input type="hidden" name="foto" value={foto} />
          {foto && /* eslint-disable-next-line @next/next/no-img-element */ <img src={foto} alt="Pratinjau foto kerusakan" style={{ maxWidth: "100%", maxHeight: 240, objectFit: "contain", borderRadius: 10 }} />}
          {err && <div className="err" role="alert">{err}</div>}
        </div>
      )}
    </div>
  );
}
