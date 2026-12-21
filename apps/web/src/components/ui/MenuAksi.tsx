"use client";
import { useState } from "react";
import Link from "next/link";
import BottomSheet from "./BottomSheet";
import Icon from "../Icon";
import TombolKonfirmasi from "./Konfirmasi";
import { useToast } from "../Toast";

export type ItemAksi = { t: string; d?: string; ikon?: string; href?: string; salin?: string; wa?: string; bahaya?: boolean; baru?: boolean; hapus?: { judul: string; pesan?: string; aksi: (fd: FormData) => void | Promise<void>; nilai: Record<string, string>; labelYa?: string } };

/** Tombol "…" yang membuka lembar daftar aksi: tautan, salin ke papan klip, atau bagikan ke WhatsApp. */
export default function MenuAksi({ judul = "Aksi", aksi, label = "Aksi lainnya", teks, ringkas }: { judul?: string; aksi: ItemAksi[]; label?: string; teks?: string; ringkas?: [string, string][] }) {
  const [buka, setBuka] = useState(false);
  const toast = useToast();
  const salin = async (s: string) => {
    try { await navigator.clipboard.writeText(s); toast.ok("Tersalin."); } catch { toast.err("Tidak bisa menyalin. Tekan lama untuk menyalin manual."); }
    setBuka(false);
  };
  return (
    <>
      <button type="button" className={teks ? "btn ghost sm" : "iconbtn"} aria-label={label} aria-haspopup="dialog" onClick={() => setBuka(true)}><Icon name="more" size={22} />{teks}</button>
      <BottomSheet open={buka} onClose={() => setBuka(false)} judul={judul}>
        {ringkas && ringkas.length > 0 && <dl className="ringkas-dl">{ringkas.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        <ul className="aksilist">
          {aksi.map((a, i) => {
            const isi = <><span className="aksiico"><Icon name={a.ikon ?? (a.salin ? "copy" : a.wa ? "share" : "arrow")} size={20} /></span><span className="aksitx"><b>{a.t}</b>{a.d && <small>{a.d}</small>}</span></>;
            const kelas = `aksiitem${a.bahaya ? " bahaya" : ""}`;
            if (a.hapus) {
              const h = a.hapus;
              return (
                <li key={i}>
                  <form action={h.aksi}>
                    {Object.entries(h.nilai).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
                    <TombolKonfirmasi bahaya className={kelas} judul={h.judul} pesan={h.pesan ?? "Tindakan ini tidak bisa dibatalkan."} labelYa={h.labelYa ?? "Ya, hapus"} steps={["Menghapus…"]}>{isi}</TombolKonfirmasi>
                  </form>
                </li>
              );
            }
            return (
              <li key={i}>
                {a.href ? <Link href={a.href} className={kelas} target={a.baru ? "_blank" : undefined} onClick={() => setBuka(false)}>{isi}</Link>
                  : a.salin !== undefined ? <button type="button" className={kelas} onClick={() => salin(a.salin!)}>{isi}</button>
                  : a.wa !== undefined ? <a className={kelas} href={`https://wa.me/?text=${encodeURIComponent(a.wa)}`} target="_blank" rel="noopener noreferrer" onClick={() => setBuka(false)}>{isi}</a>
                  : null}
              </li>
            );
          })}
        </ul>
      </BottomSheet>
    </>
  );
}
