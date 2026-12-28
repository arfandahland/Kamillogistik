"use client";
import { useLayoutEffect } from "react";

/** Menandai <body> saat kerangka petugas tampil. Gaya tema memakai body.di-app (bukan body:has(.appshell)),
 *  karena :has() pada body memaksa peramban menghitung ulang seluruh halaman tiap ada perubahan kecil. */
export default function KelasApp() {
  useLayoutEffect(() => {
    document.body.classList.add("di-app");
    return () => document.body.classList.remove("di-app");
  }, []);
  return null;
}
