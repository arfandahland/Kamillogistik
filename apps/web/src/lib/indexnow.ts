import { SITE_URL } from "./site";

/** Kunci IndexNow memang publik: hanya membuktikan bahwa kiriman berasal dari situs ini. */
export const KUNCI_INDEXNOW = "8f3b1c6a2d9e4f70b5a1c8e2d4f6a9b3";

/** Memberi tahu Bing, Yandex, dan peserta IndexNow lain bahwa halaman berubah. Google tidak ikut IndexNow. Gagal tidak menghalangi simpan. */
export async function beritahuMesinCari(paths: string[]) {
  if (!SITE_URL.startsWith("https://")) return;
  try {
    await fetch("https://api.indexnow.org/indexnow", { method: "POST", signal: AbortSignal.timeout(4000), headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(SITE_URL).host, key: KUNCI_INDEXNOW, keyLocation: `${SITE_URL}/indexnow.txt`, urlList: paths.map((p) => `${SITE_URL}${p}`) }) });
  } catch { /* mesin cari tetap menemukan lewat peta situs */ }
}
