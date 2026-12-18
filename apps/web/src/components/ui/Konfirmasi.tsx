"use client";
import { useEffect, useRef, useState } from "react";
import BottomSheet from "./BottomSheet";

/**
 * Tombol dalam formulir yang meminta konfirmasi lewat lembar bawah sebelum formulir dikirim.
 * Pasang di dalam <form action={...}> menggantikan tombol kirim. Isian wajib diperiksa dulu,
 * lalu lembar muncul; "Ya" mengirim formulir dengan requestSubmit() dan menampilkan spinner.
 */
export default function TombolKonfirmasi({ children, judul, pesan, labelYa = "Ya, lanjutkan", bahaya = false, className, style, steps = ["Memproses…"], disabled = false, nama, nilai }: {
  children: React.ReactNode; judul: string; pesan?: React.ReactNode; labelYa?: string; bahaya?: boolean; className?: string; style?: React.CSSProperties; steps?: string[]; disabled?: boolean; nama?: string; nilai?: string;
}) {
  const tombol = useRef<HTMLButtonElement>(null);
  const [buka, setBuka] = useState(false);
  const [jalan, setJalan] = useState(false);

  useEffect(() => {
    const off = () => { setJalan(false); setBuka(false); };
    window.addEventListener("kamil:nav-done", off); window.addEventListener("pageshow", off);
    return () => { window.removeEventListener("kamil:nav-done", off); window.removeEventListener("pageshow", off); };
  }, []);
  useEffect(() => { if (!jalan) return; const t = setTimeout(() => setJalan(false), 60_000); return () => clearTimeout(t); }, [jalan]);

  const minta = () => {
    const f = tombol.current?.form;
    if (f && !f.reportValidity()) return;
    setBuka(true);
  };
  const ya = () => {
    const f = tombol.current?.form; if (!f || jalan) return;
    setJalan(true);
    if (nama) { const h = document.createElement("input"); h.type = "hidden"; h.name = nama; h.value = nilai ?? ""; f.appendChild(h); }
    f.requestSubmit();
  };

  return (
    <>
      <button type="button" ref={tombol} className={className ?? (bahaya ? "btn ghost danger-outline" : "btn")} style={style} disabled={disabled} onClick={minta}>{children}</button>
      <BottomSheet open={buka} onClose={() => { if (!jalan) setBuka(false); }} judul={judul} varian={bahaya ? "bahaya" : undefined}
        aksi={<>
          <button type="button" className={`btn block ${bahaya ? "danger" : "green"}`} onClick={ya} disabled={jalan} aria-busy={jalan}>
            {jalan ? <span className="stepping"><span className="spin" /><span className="stext">{steps[0]}</span></span> : labelYa}
          </button>
          <button type="button" className="btn ghost block" onClick={() => setBuka(false)} disabled={jalan}>Batal</button>
        </>}>
        {pesan && <p className="sheet-pesan">{pesan}</p>}
      </BottomSheet>
    </>
  );
}

/** Versi tanpa formulir: tombol yang meminta konfirmasi lewat lembar bawah lalu menjalankan `onYa`. */
export function KonfirmasiAksi({ children, judul, pesan, labelYa = "Ya, lanjutkan", bahaya = false, className, onYa, disabled = false }: {
  children: React.ReactNode; judul: string; pesan?: React.ReactNode; labelYa?: string; bahaya?: boolean; className?: string; onYa: () => void | Promise<void>; disabled?: boolean;
}) {
  const [buka, setBuka] = useState(false);
  const [jalan, setJalan] = useState(false);
  const ya = async () => { if (jalan) return; setJalan(true); try { await onYa(); } finally { setJalan(false); setBuka(false); } };
  return (
    <>
      <button type="button" className={className ?? (bahaya ? "btn ghost danger-outline" : "btn")} disabled={disabled} onClick={() => setBuka(true)}>{children}</button>
      <BottomSheet open={buka} onClose={() => { if (!jalan) setBuka(false); }} judul={judul} varian={bahaya ? "bahaya" : undefined}
        aksi={<>
          <button type="button" className={`btn block ${bahaya ? "danger" : "green"}`} onClick={ya} disabled={jalan} aria-busy={jalan}>
            {jalan ? <span className="stepping"><span className="spin" /><span className="stext">Memproses…</span></span> : labelYa}
          </button>
          <button type="button" className="btn ghost block" onClick={() => setBuka(false)} disabled={jalan}>Batal</button>
        </>}>
        {pesan && <p className="sheet-pesan">{pesan}</p>}
      </BottomSheet>
    </>
  );
}
