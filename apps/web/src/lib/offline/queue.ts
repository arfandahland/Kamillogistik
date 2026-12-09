import { openDB, type DBSchema, type IDBPDatabase } from "idb";

/** Antrean offline: scan bongkar, bypass, foto POD, tanda tangan. Disimpan di IndexedDB, dikirim ulang saat online. */
export type JenisAntrean = "scan_bongkar" | "bypass" | "foto_pod" | "tanda_tangan";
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
};
interface Skema extends DBSchema { antrean: { key: number; value: ItemAntrean } }

let dbp: Promise<IDBPDatabase<Skema>> | null = null;
const db = () => (dbp ??= openDB<Skema>("kamil-offline", 1, { upgrade(d) { d.createObjectStore("antrean", { keyPath: "id", autoIncrement: true }); } }));

export async function tambahAntrean(i: Omit<ItemAntrean, "id" | "dibuat" | "percobaan">): Promise<number> {
  return (await db()).add("antrean", { ...i, dibuat: Date.now(), percobaan: 0 });
}
export async function jumlahAntrean(): Promise<number> { return (await db()).count("antrean"); }
export async function jumlahAntreanJenis(j: JenisAntrean): Promise<number> { return (await (await db()).getAll("antrean")).filter((x) => x.jenis === j).length; }

/** Kirim semua item; yang gagal (jaringan) tetap di antrean. Server error 4xx dibuang setelah 5 percobaan. */
export async function sinkronkan(): Promise<{ terkirim: number; sisa: number }> {
  const d = await db();
  let terkirim = 0;
  for (const it of await d.getAll("antrean")) {
    try {
      const fd = new FormData();
      for (const [k, v] of Object.entries(it.fields)) fd.append(k, v);
      for (const [k, v] of Object.entries(it.files ?? {})) fd.append(k, v, `${k}.jpg`);
      const r = await fetch(it.url, { method: "POST", body: fd, credentials: "same-origin" });
      if (r.ok) { await d.delete("antrean", it.id!); terkirim++; }
      else if (r.status >= 400 && r.status < 500 && it.percobaan >= 4) await d.delete("antrean", it.id!);
      else await d.put("antrean", { ...it, percobaan: it.percobaan + 1 });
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
