"use client";
import { useEffect } from "react";

/** Mewajibkan kolom "Dibayar ke" di form pengeluaran untuk kategori tertentu, supaya galat tidak baru muncul setelah simpan (yang menghapus isian). */
export default function VendorWajib({ kategoriId, vendorId, kategori }: { kategoriId: string; vendorId: string; kategori: string[] }) {
  useEffect(() => {
    const k = document.getElementById(kategoriId) as HTMLSelectElement | null, v = document.getElementById(vendorId) as HTMLInputElement | null;
    if (!k || !v) return;
    const pasang = () => { v.required = kategori.includes(k.value); v.minLength = v.required ? 2 : 0; };
    pasang(); k.addEventListener("change", pasang);
    return () => k.removeEventListener("change", pasang);
  }, [kategoriId, vendorId, kategori]);
  return null;
}
