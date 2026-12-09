import type { ComponentProps } from "react";
import Daftar from "../Daftar";

/**
 * Daftar baku semua halaman: cari, saringan status, rentang tanggal, paginasi.
 * Tabel otomatis menjadi kartu bertumpuk di HP (PolesUI, lewat data-label) dan tabel di komputer.
 */
export default function StandardList(props: ComponentProps<typeof Daftar>) {
  return <Daftar {...props} />;
}
