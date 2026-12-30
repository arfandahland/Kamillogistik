"use client";
import { useEffect, useRef, useState } from "react";
import { MAKS_BARIS_RINCIAN, rapikanRincian } from "@kamil/core";

/** Rincian barang per baris (nama singkat + jumlah). Tidak wajib: baris tanpa jumlah mengambil sisa koli, sisanya dicatat "Belum dirinci". */
export default function RincianBarang() {
  const [baris, setBaris] = useState(1);
  const [pesan, setPesan] = useState<{ teks: string; salah?: boolean }>({ teks: "" });
  const kotak = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const hitung = () => {
      const f = kotak.current; if (!f) return;
      const nama = Array.from(f.querySelectorAll<HTMLInputElement>("input[name=rin_nama]"));
      const qty = Array.from(f.querySelectorAll<HTMLInputElement>("input[name=rin_qty]"));
      const koli = Number((document.getElementById("jumlah") as HTMLInputElement | null)?.value) || 1;
      const data = nama.map((n, i) => ({ nama: n.value, qty: Number(qty[i]?.value) || 0 }));
      const h = rapikanRincian(data, koli);
      // Kasir hanya ditahan bila rinciannya pasti salah.
      qty[0]?.setCustomValidity(h.error ?? "");
      if (h.error) return setPesan({ teks: h.error, salah: true });
      setPesan({ teks: h.rincian!.length ? `Akan tercatat: ${h.rincian!.map((r) => `${r.nama} ${r.qty}`).join(", ")}.` : "Boleh dilewati. Cukup isi barang dan jumlah koli di atas." });
    };
    hitung();
    document.addEventListener("input", hitung);
    return () => document.removeEventListener("input", hitung);
  }, []);
  return (
    // Isian yang salah di dalam bagian terlipat harus dibuka dulu agar peramban bisa menunjuknya.
    <details id="rincian-barang" className="rbopsi rincian" ref={kotak} onInvalidCapture={() => { if (kotak.current) kotak.current.open = true; }}>
      <summary>Rinci jenis barang (tidak wajib)</summary>
      {Array.from({ length: baris }, (_, i) => (
        <div className="rbrow rincian-baris" key={i}>
          <input name="rin_nama" maxLength={60} placeholder={i === 0 ? "Contoh: TV 32 inch" : "Nama barang"} aria-label={`Nama barang ${i + 1}`} autoComplete="off" />
          <input name="rin_qty" type="number" inputMode="numeric" min={1} max={1000} placeholder="Jml" aria-label={`Jumlah barang ${i + 1}`} style={{ maxWidth: 90 }} />
        </div>
      ))}
      <div className="row" style={{ gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        {baris < MAKS_BARIS_RINCIAN && <button type="button" className="btn ghost sm" onClick={() => setBaris((b) => b + 1)}>Tambah baris</button>}
        <small className={pesan.salah ? "down" : "muted"} role="status">{pesan.teks}</small>
      </div>
    </details>
  );
}
