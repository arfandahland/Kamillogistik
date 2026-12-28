"use client";
import { useActionState } from "react";
import { lihatBukti, type BuktiHasil } from "@/app/(publik)/lacak/aksi";

/** Verifikasi penerima/pengirim sebelum foto serah terima ditampilkan. */
export default function BuktiTerima({ resi, nama }: { resi: string; nama: string }) {
  const [h, kirim, proses] = useActionState<BuktiHasil, FormData>(lihatBukti, {});
  if (h.foto) return <figure style={{ marginTop: 12 }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={h.foto} alt={`Foto barang diterima oleh ${nama}`} style={{ maxWidth: "100%", borderRadius: 12 }} /><figcaption className="muted">Foto serah terima</figcaption></figure>;
  return (
    <form action={kirim} style={{ marginTop: 12 }}>
      <input type="hidden" name="resi" value={resi} />
      <label className="field">Lihat foto serah terima: isi 4 angka terakhir nomor HP pengirim atau penerima
        <input name="hp" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="off" required />
      </label>
      {h.error && <p className="err" role="alert">{h.error}</p>}
      <button type="submit" className="btn ghost" disabled={proses}>{proses ? "Memeriksa…" : "Tampilkan foto"}</button>
    </form>
  );
}
