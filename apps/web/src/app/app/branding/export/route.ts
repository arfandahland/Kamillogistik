import { createElement } from "react";
import LandingView from "@/components/LandingView";
import { getMe, staffRpc } from "@/lib/supabase/server";
import { qrSvg } from "@/lib/barcode";
import { SITE_URL } from "@/lib/site";
import { LANDING_CSS } from "@/lib/landingCss";
import type { Landing } from "@/lib/landing";

/** Kode HTML mandiri satu berkas dari sebuah landing profil (tanpa JavaScript, kecuali kotak cek resi kecil). Hanya Super Admin. */
export async function GET(req: Request) {
  const me = (await getMe()).data;
  if (!me || me.role !== "SUPER_ADMIN") return Response.json({ error: "Dilarang" }, { status: 403 });
  const id = new URL(req.url).searchParams.get("id") ?? "";
  const r = await staffRpc<(Landing & { id: string })[]>("landing_list");
  const d = r.data?.find((x) => x.id === id);
  if (!d) return Response.json({ error: "Profil tidak ditemukan" }, { status: 404 });
  // Foto dan logo diambil lewat fungsi publik hanya bila profil aktif; untuk ekspor memakai tautan absolut ke halaman publik.
  const foto = d.adaFoto ? `${SITE_URL}/p/${d.slug}/foto` : undefined;
  const logo = d.adaLogo ? `${SITE_URL}/p/${d.slug}/logo` : `${SITE_URL}/logo.webp`;
  const { renderToStaticMarkup } = await import("react-dom/server");
  const body = renderToStaticMarkup(createElement(LandingView, { d, fotoSrc: foto, logoSrc: logo, qr: qrSvg(`${SITE_URL}/p/${d.slug}`), base: SITE_URL, statik: true }));
  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${d.nama.replace(/[<>&]/g, "")} | Kamil Logistik Express</title><style>body{margin:0;background:#041219}${LANDING_CSS}</style></head><body>${body}<script>document.querySelectorAll("form[data-cek]").forEach(function(f){f.addEventListener("submit",function(e){e.preventDefault();var v=(f.resi.value||"").trim();if(v)location.href="${SITE_URL}/lacak/"+encodeURIComponent(v)})})</script></body></html>`;
  return Response.json({ html, nama: d.slug });
}
