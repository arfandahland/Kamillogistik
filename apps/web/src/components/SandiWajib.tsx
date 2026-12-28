"use client";
import { useActionState } from "react";
import SubmitButton from "@/components/SubmitButton";
import { keluar } from "@/app/app/actions";
import { simpanSandiWajib } from "@/app/app/sandi-wajib-aksi";

/** Menggantikan seluruh aplikasi sampai sandi buatan admin diganti oleh pemilik akunnya. */
export default function SandiWajib({ nama }: { nama: string }) {
  const [galat, aksi] = useActionState(simpanSandiWajib, "");
  return (
    <main className="wrap narrow section">
      <form className="card" action={aksi}>
        <h1>Buat kata sandi Anda sendiri</h1>
        <p className="muted">Halo {nama}. Kata sandi dari admin harus diganti dulu sebelum aplikasi bisa dipakai.</p>
        {galat && <div className="err" role="alert">{galat}</div>}
        <label className="f" htmlFor="baru">Kata sandi baru</label>
        <input id="baru" name="baru" type="password" autoComplete="new-password" minLength={8} required />
        <label className="f" htmlFor="ulang">Ketik sekali lagi</label>
        <input id="ulang" name="ulang" type="password" autoComplete="new-password" minLength={8} required />
        <p className="hint">Minimal 8 karakter, ada huruf dan angka. Catat di tempat aman dan jangan beri tahu siapa pun.</p>
        <SubmitButton className="btn green" style={{ marginTop: 16 }} steps={["Menyimpan kata sandi baru…"]}>Simpan dan masuk</SubmitButton>
      </form>
      <form action={keluar} style={{ marginTop: 12 }}><button className="btn ghost" type="submit">Keluar</button></form>
    </main>
  );
}
