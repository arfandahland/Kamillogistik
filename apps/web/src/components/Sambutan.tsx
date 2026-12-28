"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Icon from "./Icon";

/** Sambutan sekali setelah berhasil masuk (?masuk=1). Tidak menghalangi klik, hilang sendiri, animasi hanya transform/opacity. */
export default function Sambutan({ nama, peran }: { nama: string; peran: string }) {
  const ada = useSearchParams().get("masuk") === "1";
  const [tampil, setTampil] = useState(false);
  const [salam, setSalam] = useState("Selamat datang");
  useEffect(() => {
    if (!ada) return;
    const j = new Date().getHours();
    setSalam(j < 11 ? "Selamat pagi" : j < 15 ? "Selamat siang" : j < 19 ? "Selamat sore" : "Selamat malam");
    setTampil(true);
  }, [ada]);
  useEffect(() => {
    if (!tampil) return;
    const t = setTimeout(() => {
      setTampil(false);
      // Hapus penanda setelah selesai, supaya memuat ulang tidak menampilkan sambutan lagi.
      const u = new URL(window.location.href);
      u.searchParams.delete("masuk");
      window.history.replaceState(window.history.state, "", u.toString());
    }, 2600);
    return () => clearTimeout(t);
  }, [tampil]);
  if (!tampil) return null;
  return (
    <div className="sambut" role="status">
      <div className="sambut-kartu">
        <span className="sambut-cek" aria-hidden="true">
          <svg viewBox="0 0 52 52" width="52" height="52"><circle cx="26" cy="26" r="23" /><path d="M15 27l8 8 15-17" /></svg>
          {Array.from({ length: 8 }, (_, i) => <i key={i} style={{ ["--a" as string]: `${i * 45}deg` }} />)}
        </span>
        <small>Berhasil masuk</small>
        <b>{salam}, {nama}</b>
        <span className="sambut-peran"><Icon name="shield" size={14} /> {peran}</span>
        <span className="sambut-jalan" aria-hidden="true"><span><Icon name="truck" size={22} /></span></span>
      </div>
    </div>
  );
}
