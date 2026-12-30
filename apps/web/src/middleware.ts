import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { fetchBerbatas } from "@/lib/supabase/tenggat";

/** Batas seluruh pemeriksaan sesi, termasuk percobaan ulang bawaan Supabase (bisa sampai 30 detik). */
const BATAS_SESI_MS = 10000;

/** Layanan login lambat atau putus: sesi JANGAN dianggap habis. Tampilkan halaman coba lagi. */
function sedangLambat() {
  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Koneksi lambat</title></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;box-sizing:border-box;background:#062c26;color:#fff;font:16px/1.5 system-ui,sans-serif;text-align:center">
<main><h1 style="font-size:22px;margin:0 0 8px">Koneksi sedang lambat</h1><p style="margin:0 0 20px">Anda masih masuk. Tunggu sebentar lalu coba lagi.</p>
<a href="" style="display:inline-block;padding:14px 28px;border-radius:12px;background:#fff;color:#062c26;font-weight:700;text-decoration:none">Coba lagi</a></main></body></html>`;
  return new NextResponse(html, { status: 503, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "retry-after": "5" } });
}

/** Menyegarkan sesi login dan menjaga halaman /app: tanpa login → halaman masuk. */
export async function middleware(req: NextRequest) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  const toLogin = () => NextResponse.redirect(new URL("/masuk", req.url));
  if (!url || !key) return req.nextUrl.pathname.startsWith("/app") ? toLogin() : NextResponse.next();

  let res = NextResponse.next({ request: req });
  const sb = createServerClient(url, key, {
    global: { fetch: fetchBerbatas },
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list: { name: string; value: string; options: CookieOptions }[]) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, { ...options, httpOnly: true, sameSite: "lax", secure: process.env.VERCEL === "1" }));
      },
    },
  });
  // getClaims memeriksa tanda tangan token di server ini (tanpa perjalanan ke Supabase); bila proyek memakai kunci lama, otomatis kembali ke getUser.
  let timer: ReturnType<typeof setTimeout> | undefined;
  const hasil = await Promise.race([
    sb.auth.getClaims().catch(() => null),
    new Promise<null>((ok) => { timer = setTimeout(() => ok(null), BATAS_SESI_MS); }),
  ]);
  clearTimeout(timer);
  if (!hasil || (hasil.error && isAuthRetryableFetchError(hasil.error))) return req.nextUrl.pathname.startsWith("/app") ? sedangLambat() : res;
  const user = hasil.data?.claims ?? null;
  if (!user && req.nextUrl.pathname.startsWith("/app")) return toLogin();
  if (user && req.nextUrl.pathname === "/masuk") return NextResponse.redirect(new URL("/app", req.url));
  res.headers.set("cache-control", "private, no-store");
  return res;
}
export const config = { matcher: ["/app/:path*", "/masuk"] };
