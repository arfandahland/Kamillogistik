"use client";
import { useRouter } from "next/navigation";

/** Kotak cek resi mini di landing profil: langsung menuju halaman pelacakan. */
export default function CekResiMini({ base = "" }: { base?: string }) {
  const router = useRouter();
  return (
    <form data-cek onSubmit={(e) => { e.preventDefault(); const v = String(new FormData(e.currentTarget).get("resi") ?? "").trim(); if (v) { const u = `${base}/lacak/${encodeURIComponent(v)}`; if (base) location.href = u; else router.push(u); } }}>
      <input name="resi" placeholder="Masukkan nomor resi" aria-label="Nomor resi" autoComplete="off" required />
      <button className="lp-btn utama" type="submit">Lacak resi</button>
    </form>
  );
}
