"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Mengirim satu catatan ringan tiap pindah halaman (alamat dengan id diganti [id]). Dipakai untuk menilai fitur yang jarang dipakai. */
export default function PakaiHalaman() {
  const path = usePathname();
  useEffect(() => {
    if (!path.startsWith("/app")) return;
    const bentuk = path.split("/").map((s) => (/^[0-9a-f]{8}-[0-9a-f-]{20,}$/i.test(s) || /^\d+$/.test(s) ? "[id]" : s)).join("/").slice(0, 120);
    try { fetch("/api/pakai", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ path: bentuk }), keepalive: true }).catch(() => {}); } catch { /* abaikan */ }
  }, [path]);
  return null;
}
