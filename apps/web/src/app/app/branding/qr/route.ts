import bwipjs from "bwip-js/node";
import { getMe } from "@/lib/supabase/server";

/** SVG mentah QR (koreksi galat tinggi, supaya logo di tengah tetap terbaca) atau Code128. Hanya Super Admin dan Konten. */
export async function GET(req: Request) {
  const me = (await getMe()).data;
  if (!me || !["SUPER_ADMIN", "KONTEN"].includes(me.role)) return new Response("Dilarang", { status: 403 });
  const u = new URL(req.url), t = (u.searchParams.get("t") ?? "").slice(0, 1500), k = u.searchParams.get("k") === "barcode" ? "barcode" : "qr";
  if (!t.trim()) return new Response("Isi kosong", { status: 400 });
  try {
    const svg = k === "qr"
      ? bwipjs.toSVG({ bcid: "qrcode", text: t, scale: 4, eclevel: "H", paddingwidth: 0, paddingheight: 0 } as never)
      : bwipjs.toSVG({ bcid: "code128", text: t.slice(0, 80), height: 18, scale: 3, includetext: false, paddingwidth: 0, paddingheight: 0 });
    return new Response(svg, { headers: { "content-type": "image/svg+xml", "cache-control": "no-store" } });
  } catch { return new Response("Isi tidak bisa dijadikan kode", { status: 422 }); }
}
