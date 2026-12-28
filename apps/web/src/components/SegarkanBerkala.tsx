"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Memuat ulang data halaman tiap beberapa detik selama tampilannya sedang dilihat. */
export default function SegarkanBerkala({ detik = 30 }: { detik?: number }) {
  const router = useRouter();
  useEffect(() => {
    const segarkan = () => { if (document.visibilityState === "visible") router.refresh(); };
    const t = setInterval(segarkan, detik * 1000);
    document.addEventListener("visibilitychange", segarkan);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", segarkan); };
  }, [router, detik]);
  return null;
}
