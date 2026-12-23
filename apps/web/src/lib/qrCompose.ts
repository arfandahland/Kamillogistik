/** Menyusun QR/barcode mentah (SVG dari server) menjadi gambar siap cetak: warna, logo di tengah, bingkai dan label. Jalan di peramban. */
export type Gaya = "hitam" | "eksekutif";
export type Susun = { raw: string; gaya: Gaya; logo?: string | null; label?: string; ikon?: boolean; jenis: "qr" | "barcode"; caption?: string };

const WARNA = { hitam: { fg: "#000000", bg: "#ffffff", bingkai: "#000000", band: "#000000", teks: "#ffffff" }, eksekutif: { fg: "#041219", bg: "#ffffff", bingkai: "#d4af37", band: "#0d9488", teks: "#ffffff" } } as const;

const lum = (hex: string) => { const n = parseInt(hex.slice(1), 16), f = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255); };
/** Rasio kontras modul gelap terhadap latar (minimal 7 supaya cepat terbaca kamera HP di cahaya buruk). */
export const kontras = (gaya: Gaya) => { const a = lum(WARNA[gaya].bg), b = lum(WARNA[gaya].fg); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };

const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function susunSvg(o: Susun): { svg: string; w: number; h: number } {
  const w = WARNA[o.gaya];
  const vb = o.raw.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
  const rw = vb ? Number(vb[1]) : 264, rh = vb ? Number(vb[2]) : 264;
  const isi = Array.from(o.raw.matchAll(/<path[^>]*\sd="([^"]+)"/g)).map((m) => `<path fill="${w.fg}" d="${m[1]}"/>`).join("");
  const pad = o.jenis === "qr" ? 16 : 24; // zona tenang QR: 4 modul x skala 4
  const cw = rw + pad * 2, ch = rh + pad * 2 + (o.jenis === "barcode" && o.caption ? 34 : 0);
  const bingkai = o.label !== undefined && o.label !== "" || o.ikon;
  const m = bingkai ? 28 : 0, band = o.label ? 62 : 0, ikon = o.ikon ? 76 : 0;
  const W = cw + m * 2, H = ch + m * 2 + band + ikon;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">`;
  s += bingkai ? `<rect width="${W}" height="${H}" rx="22" fill="${w.bingkai}"/><rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="17" fill="${w.bg}"/>` : `<rect width="${W}" height="${H}" fill="${w.bg}"/>`;
  if (o.label) s += `<rect x="6" y="6" width="${W - 12}" height="${band}" rx="17" fill="${w.band}"/><rect x="6" y="${band - 14}" width="${W - 12}" height="20" fill="${w.band}"/><text x="${W / 2}" y="${6 + band / 2 + 7}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="${Math.min(24, Math.floor((W - 40) / (o.label.length * 0.62)))}" letter-spacing="1" fill="${w.teks}">${esc(o.label)}</text>`;
  const ox = m + pad, oy = m + band + pad;
  s += `<g transform="translate(${ox} ${oy})">${isi}</g>`;
  if (o.jenis === "barcode" && o.caption) s += `<text x="${W / 2}" y="${m + band + ch - 10}" text-anchor="middle" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="20" font-weight="700" fill="${w.fg}">${esc(o.caption)}</text>`;
  if (o.logo && o.jenis === "qr") {
    const ls = rw * 0.2, cx = m + pad + rw / 2, cy = m + band + pad + rh / 2, bs = ls + rw * 0.04;
    s += `<rect x="${cx - bs / 2}" y="${cy - bs / 2}" width="${bs}" height="${bs}" rx="${bs * 0.18}" fill="#ffffff"/><image href="${o.logo}" xlink:href="${o.logo}" x="${cx - ls / 2}" y="${cy - ls / 2}" width="${ls}" height="${ls}" preserveAspectRatio="xMidYMid meet"/>`;
  }
  if (o.ikon) {
    const y0 = H - 6 - ikon + 14, ik = [["IG", "#c13584"], ["FB", "#1877f2"], ["TT", "#111111"], ["YT", "#ff0000"]];
    s += ik.map(([t, c], i) => { const x = W / 2 + (i - 1.5) * 52; return `<circle cx="${x}" cy="${y0 + 22}" r="20" fill="${c}"/><text x="${x}" y="${y0 + 28}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="15" fill="#fff">${t}</text>`; }).join("");
  }
  return { svg: s + "</svg>", w: W, h: H };
}

export async function svgKePng(svg: string, w: number, h: number, lebar = 2000): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = new Image(); img.decoding = "async";
    await new Promise<void>((ok, err) => { img.onload = () => ok(); img.onerror = () => err(new Error("Gambar tidak bisa dibuat")); img.src = url; });
    const c = document.createElement("canvas"); c.width = lebar; c.height = Math.round(lebar * h / w);
    const x = c.getContext("2d")!; x.fillStyle = "#ffffff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise<Blob>((ok, err) => c.toBlob((b) => (b ? ok(b) : err(new Error("PNG gagal dibuat"))), "image/png"));
  } finally { URL.revokeObjectURL(url); }
}

export async function urlKeDataUrl(u: string): Promise<string> {
  const r = await fetch(u); if (!r.ok) throw new Error("Logo tidak bisa dimuat");
  const b = await r.blob();
  return await new Promise<string>((ok, err) => { const f = new FileReader(); f.onload = () => ok(String(f.result)); f.onerror = () => err(new Error("Logo tidak terbaca")); f.readAsDataURL(b); });
}
