"use client";
import { useEffect, useRef, useState } from "react";
import { tambahAntrean } from "@/lib/offline/queue";

const KOLOM = ["pengirim", "hpPengirim", "penerima", "hpPenerima", "tujuan", "barang", "qty", "berat", "kontainer", "foto", "catatan"];

/** Taruh di dalam formulir catatan barang langsung. Saat perangkat offline, catatan disimpan di HP dan dikirim otomatis begitu online (Kasir lalu mendapat peringatan prioritas). Saat online, tidak berbuat apa-apa. */
export default function BypassOffline() {
  const ref = useRef<HTMLDivElement>(null);
  const [pesan, setPesan] = useState<{ ok: boolean; teks: string } | null>(null);
  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    const h = (e: Event) => {
      if (navigator.onLine) return;
      e.preventDefault(); e.stopPropagation();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const fd = new FormData(form);
      if (!String(fd.get("foto") ?? "")) { setPesan({ ok: false, teks: "Foto fisik barang wajib dilampirkan." }); return; }
      const fields: Record<string, string> = {};
      for (const k of KOLOM) fields[k] = String(fd.get(k) ?? "");
      tambahAntrean({ jenis: "bypass", url: "/api/depo-intake", fields }).then(() => {
        window.dispatchEvent(new Event("kamil-antrean"));
        form.reset();
        setPesan({ ok: true, teks: "Tersimpan di HP. Catatan akan dikirim ke Kasir otomatis begitu ada sinyal. Jangan hapus aplikasi sebelum terkirim." });
      }).catch(() => setPesan({ ok: false, teks: "Gagal menyimpan di HP. Coba lagi." }));
    };
    form.addEventListener("submit", h, true);
    return () => form.removeEventListener("submit", h, true);
  }, []);
  return <div ref={ref} aria-live="polite">{pesan && <div className={pesan.ok ? "ok" : "err"} role={pesan.ok ? "status" : "alert"}>{pesan.teks}</div>}</div>;
}
