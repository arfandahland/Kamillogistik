/** Batas waktu panggilan ke layanan login. Tanpa ini server bisa menunggu sampai dihentikan (25 detik) dan halaman tampak macet. */
export const BATAS_PANGGILAN_MS = 8000;

/** Hanya panggilan login yang dibatasi. Panggilan data dibiarkan: memutusnya bisa membuat penyimpanan yang sudah masuk terlihat gagal lalu diulang (data ganda). */
export const fetchBerbatas: typeof fetch = (input, init) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const login = /\/auth\/v1\/|\/rpc\/login_guard_/.test(url);
  return fetch(input, login && !init?.signal ? { ...init, signal: AbortSignal.timeout(BATAS_PANGGILAN_MS) } : init);
};
