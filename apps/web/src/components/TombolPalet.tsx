"use client";
import Icon from "./Icon";
/** Tombol pembuka palet perintah di bilah atas komputer. */
export default function TombolPalet() {
  return <button type="button" className="palet-tbl" onClick={() => window.dispatchEvent(new Event("palet:buka"))} aria-label="Buka pencarian cepat"><Icon name="search" size={16} /> Cari cepat <kbd>Ctrl K</kbd></button>;
}
