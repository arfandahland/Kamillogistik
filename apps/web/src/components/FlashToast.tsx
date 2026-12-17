"use client";
import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useToast } from "./Toast";

/** Menampilkan pesan hasil aksi (?ok= atau ?e= di alamat) sebagai toast mengambang. Kotak pesan di halaman tetap ada untuk pembaca layar. */
export default function FlashToast() {
  const sp = useSearchParams();
  const toast = useToast();
  const terakhir = useRef("");
  const ok = sp.get("ok"), e = sp.get("e");
  useEffect(() => {
    const kunci = `${ok ?? ""}|${e ?? ""}`;
    if (kunci === "|" || kunci === terakhir.current) return;
    terakhir.current = kunci;
    if (e) toast.err(e); else if (ok) toast.ok(ok);
  }, [ok, e, toast]);
  return null;
}
