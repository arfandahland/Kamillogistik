import { openDB, type DBSchema, type IDBPDatabase } from "idb";

/** Antrean offline: scan bongkar, bypass, foto POD, tanda tangan. Disimpan di IndexedDB, dikirim ulang saat online. */
export type JenisAntrean = "resi" | "scan_bongkar" | "bypass" | "foto_pod" | "tanda_tangan";
export type ItemAntrean = {
  id?: number;
  jenis: JenisAntrean;
  /** Alamat route handler / server action tujuan (same-origin). */
  url: string;
  /** Kolom teks (JSON) dan berkas (foto/tanda tangan) yang dikirim sebagai FormData. */
  fields: Record<string, string>;
  files?: Record<string, Blob>;
  dibuat: number;
  percobaan: number;
  /** Pesan penolakan server. Data tetap disimpan sampai petugas mengirim ulang atau menghapusnya sendiri. */
  gagal?: string;
};
interface Skema extends DBSchema { antrean: { key: number; value: ItemAntrean } }

let dbp: Promise<IDBPDatabase<Skema>> | null = null;
const db = () => (dbp ??= openDB<Skema>("kamil-offline", 1, { upgrade(d) { d.createObjectStore("antrean", { keyPath: "id", autoIncrement: true }); } }));

export async function tambahAntrean(i: Omit<ItemAntrean, "id" | "dibuat" | "percobaan">): Promise<number> {
  return (await db()).add("antrean", { ...i, dibuat: Date.now(), percobaan: 0 });
}
export async function jumlahAntrean(): Promise<number> { return (await db()).count("antrean"); }
export async function jumlahAntreanJenis(j: JenisAntrean): Promise<number> { return (await (await db()).getAll("antrean")).filter((x) => x.jenis === j).length; }

export async function daftarAntrean(): Promise<ItemAntrean[]> { return (await db()).getAll("antrean"); }
export async function hapusAntrean(id: number): Promise<void> { await (await db()).delete("antrean", id); }

let berjalan: Promise<{ terkirim: number; sisa: number }> | null = null;
/**
 * Kirim semua item. Data hanya dihapus dari HP bila server menyatakan berhasil; yang ditolak disimpan
 * beserta alasannya, tidak pernah dibuang otomatis. Panggilan yang bersamaan memakai satu pengiriman.
 */
export function sinkronkan(): Promise<{ terkirim: number; sisa: number }> {
  return (berjalan ??= kirimSemua().finally(() => { berjalan = null; }));
}

async function kirimSemua(): Promise<{ terkirim: number; sisa: number }> {
  const d = await db();
  let terkirim = 0;
  for (const it of await d.getAll("antrean")) {
    try {
      const fd = new FormData();
      // Formulir panjang disimpan utuh (termasuk isian berulang) di kolom `__form`.
      for (const [k, v] of new URLSearchParams(it.fields.__form ?? "")) fd.append(k, v);
      for (const [k, v] of Object.entries(it.fields)) if (k !== "__form" && !fd.has(k)) fd.append(k, v);
      for (const [k, v] of Object.entries(it.files ?? {})) fd.append(k, v, `${k}.jpg`);
      const r = await fetch(it.url, { method: "POST", body: fd, credentials: "same-origin" });
      const isi = (await r.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (r.ok && isi?.ok) { await d.delete("antrean", it.id!); terkirim++; continue; }
      // Gangguan server: coba lagi nanti tanpa menandai ditolak.
      const gagal = r.status >= 500 ? it.gagal : r.status === 401 ? "Sesi berakhir. Masuk lagi lalu kirim ulang." : isi?.error ?? "Server menolak data ini.";
      await d.put("antrean", { ...it, percobaan: it.percobaan + 1, gagal });
    } catch { break; /* offline: berhenti, coba lagi nanti */ }
  }
  return { terkirim, sisa: await d.count("antrean") };
}

/** Pasang sinkronisasi otomatis saat peramban kembali online. Kembalikan fungsi pembersih. */
export function mulaiSinkronOtomatis(onHasil?: (h: { terkirim: number; sisa: number }) => void): () => void {
  const jalan = () => { if (navigator.onLine) sinkronkan().then((h) => onHasil?.(h)).catch(() => {}); };
  window.addEventListener("online", jalan);
  jalan();
  return () => window.removeEventListener("online", jalan);
}
