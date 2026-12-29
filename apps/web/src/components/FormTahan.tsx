"use client";
import { startTransition, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { normalizePhone } from "@kamil/core";
import { tambahAntrean } from "@/lib/offline/queue";

/**
 * Formulir panjang yang isiannya TIDAK hilang bila server menolak. Bawaan React mengosongkan formulir
 * setelah aksi selesai; di sini aksi dipanggil sendiri sehingga semua isian tetap ada untuk diperbaiki.
 * Nomor WhatsApp (nama isian diawali "hp_") diperiksa di layar sebelum dikirim.
 */
export default function FormTahan({ action, className, children, luring }: {
  action: (fd: FormData) => Promise<void>; className?: string; children: ReactNode;
  /** Bila diisi, kiriman saat sinyal mati disimpan di HP dan dikirim sendiri setelah sinyal kembali. */
  luring?: { url: string; pembuat: string };
}) {
  const ref = useRef<HTMLFormElement>(null);
  const [sibuk, mulai] = useTransition();
  const [terkirim, setTerkirim] = useState(false);
  const [tersimpan, setTersimpan] = useState("");

  /** Setelah disimpan di HP: perubahan isian berikutnya dianggap resi baru (kunci `ref` baru). Menekan simpan lagi tanpa mengubah tidak membuat ganda. */
  async function simpanDiHp(form: HTMLFormElement, fd: FormData) {
    const fields: Record<string, string> = { pembuat: luring!.pembuat };
    const body = new URLSearchParams();
    for (const [k, v] of fd.entries()) if (typeof v === "string" && !k.startsWith("$")) body.append(k, v);
    fields.__form = body.toString();
    for (const k of ["ref", "penerima"]) fields[k] = String(fd.get(k) ?? "");
    try {
      await tambahAntrean({ jenis: "resi", url: luring!.url, fields });
      window.dispatchEvent(new Event("kamil-antrean"));
      setTersimpan(`Tidak ada sinyal. Resi untuk ${fields.penerima || "penerima ini"} disimpan di HP dan dikirim sendiri saat sinyal kembali. Jangan beri nomor resi dulu.`);
      form.addEventListener("input", () => { const r = form.elements.namedItem("ref"); if (r instanceof HTMLInputElement) r.value = crypto.randomUUID(); setTersimpan(""); }, { once: true });
    } catch { setTersimpan("Tidak ada sinyal dan HP ini tidak bisa menyimpan. Jangan tutup halaman; kirim lagi setelah ada sinyal."); }
    window.dispatchEvent(new Event("kamil:nav-done"));
  }

  useEffect(() => {
    const form = ref.current;
    if (!form) return;
    const periksa = (el: EventTarget | null) => {
      if (!(el instanceof HTMLInputElement) || !el.name.startsWith("hp_")) return;
      const r = el.value.trim() ? normalizePhone(el.value) : null;
      el.setCustomValidity(r && !r.ok ? r.error : "");
    };
    const on = (e: Event) => periksa(e.target);
    form.querySelectorAll("input").forEach(periksa);
    form.addEventListener("input", on);
    form.addEventListener("change", on);
    return () => { form.removeEventListener("input", on); form.removeEventListener("change", on); };
  }, []);

  // Selesai dikirim tetapi masih di halaman ini = ditolak: hidupkan lagi tombolnya dan tunjukkan pesannya.
  useEffect(() => {
    if (!terkirim || sibuk) return;
    setTerkirim(false);
    window.dispatchEvent(new Event("kamil:nav-done"));
    requestAnimationFrame(() => document.querySelector("main .err")?.scrollIntoView({ behavior: "smooth", block: "center" }));
  }, [terkirim, sibuk]);

  return (
    <form ref={ref} className={className} onSubmit={(e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
      if (luring && !navigator.onLine) { void simpanDiHp(e.currentTarget, fd); return; }
      setTersimpan("");
      setTerkirim(true);
      mulai(() => startTransition(() => action(fd)));
    }}>{children}{tersimpan && <div className="ok" role="status">{tersimpan}</div>}</form>
  );
}
