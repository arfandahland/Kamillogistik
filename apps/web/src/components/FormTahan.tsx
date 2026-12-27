"use client";
import { startTransition, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { normalizePhone } from "@kamil/core";

/**
 * Formulir panjang yang isiannya TIDAK hilang bila server menolak. Bawaan React mengosongkan formulir
 * setelah aksi selesai; di sini aksi dipanggil sendiri sehingga semua isian tetap ada untuk diperbaiki.
 * Nomor WhatsApp (nama isian diawali "hp_") diperiksa di layar sebelum dikirim.
 */
export default function FormTahan({ action, className, children }: { action: (fd: FormData) => Promise<void>; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLFormElement>(null);
  const [sibuk, mulai] = useTransition();
  const [terkirim, setTerkirim] = useState(false);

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
      setTerkirim(true);
      mulai(() => startTransition(() => action(fd)));
    }}>{children}</form>
  );
}
