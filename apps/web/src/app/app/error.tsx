"use client";
import Link from "next/link";
import Icon from "@/components/Icon";

/** Galat di aplikasi petugas: menu tetap ada, pesan ramah, tombol coba lagi. Detail teknis tidak ditampilkan. */
export default function Galat({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 24 }}>
      <section className="card galatk" role="alert">
        <span className="galatk-ik" aria-hidden="true"><Icon name="alert" size={40} /></span>
        <h1>Halaman ini belum bisa dibuka</h1>
        <p className="muted">Periksa sinyal, lalu coba lagi. Bila Anda baru saja menyimpan sesuatu, cek dulu daftarnya sebelum mengisi ulang.</p>
        <button type="button" className="btn block" onClick={() => reset()}>Coba lagi</button>
        <Link className="btn ghost block" href="/app">Kembali ke beranda</Link>
        {error.digest && <small className="muted">Masih gagal? Kirim kode <b className="mono">{error.digest}</b> ke admin.</small>}
      </section>
    </main>
  );
}
