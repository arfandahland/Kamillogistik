/** Unduh dokumen cetak sebagai gambar (PNG) dan Excel (.xlsx), lengkap dengan logo dan kop Kamil Logistik. Hanya dipakai di browser. */
const SEL = ".docprint, .inv-sheet, .docprint-card";
const target = () => document.querySelector<HTMLElement>(SEL);
const slug = (s: string) => s.normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 60) || "dokumen";
const nama = (el: HTMLElement) => {
  const j = (el.querySelector("h1,h2") as HTMLElement | null)?.innerText || document.title || "dokumen";
  const k = (el.querySelector(".mono, b") as HTMLElement | null)?.innerText ?? "";
  return slug(`${j}-${k}`);
};
type Jembatan = { simpan: (nama: string, jenis: string, base64: string) => void };
const simpan = (blob: Blob, file: string) => {
  // Aplikasi Android Driver tidak bisa mengunduh lewat tautan blob: berkas diserahkan ke aplikasinya.
  const app = (window as unknown as { KamilAndroid?: Jembatan }).KamilAndroid;
  if (app) {
    const r = new FileReader();
    r.onload = () => app.simpan(file, blob.type, String(r.result).split(",")[1] ?? "");
    r.readAsDataURL(blob);
    return;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = file; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};

/** Menangkap dokumen sebagai kanvas selebar kertas (794 px), lepas dari margin tengah dan tata letak HP. */
async function tangkap<T>(buat: (el: HTMLElement, opsi: { pixelRatio: number; backgroundColor: string; cacheBust: boolean; width: number; filter: (n: Node) => boolean }) => Promise<T>): Promise<{ hasil: T; el: HTMLElement }> {
  const el = target(); if (!el) throw new Error("Dokumen tidak ditemukan");
  const awal = { width: el.style.width, maxWidth: el.style.maxWidth, margin: el.style.margin };
  el.classList.add("dok-tangkap");
  el.style.width = "794px"; el.style.maxWidth = "794px"; el.style.margin = "0";
  try {
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    const hasil = await buat(el, { pixelRatio: el.scrollHeight > 6000 ? 1 : 2, backgroundColor: "#ffffff", cacheBust: true, width: 794, filter: (n) => !(n instanceof HTMLElement && n.classList.contains("noprint")) });
    return { hasil, el };
  } finally {
    el.classList.remove("dok-tangkap");
    el.style.width = awal.width; el.style.maxWidth = awal.maxWidth; el.style.margin = awal.margin;
  }
}

/** Di atas batas ini kanvas peramban mengecilkan paksa gambarnya sampai tidak terbaca. */
const TERLALU_PANJANG = 14000;
const panjang = () => (target()?.scrollHeight ?? 0) > TERLALU_PANJANG;
export class DokumenPanjang extends Error {}

export async function unduhGambar() {
  if (panjang()) throw new DokumenPanjang("Dokumen terlalu panjang untuk gambar. Pakai Unduh PDF atau Unduh Excel.");
  const { toBlob } = await import("html-to-image");
  const { hasil: blob, el } = await tangkap((e, o) => toBlob(e, o));
  if (!blob) throw new Error("Gagal membuat gambar");
  simpan(blob, `${nama(el)}.png`);
}

const enc = new TextEncoder();
type Halaman = { jpeg: Uint8Array; pxW: number; pxH: number };
/** PDF sungguhan (A4) berisi dokumen sebagai gambar JPEG tajam; dokumen panjang dipotong per halaman. Tanpa pustaka tambahan. */
export function buatPdf(hal: Halaman[]): Blob {
  const W = 595.28, H = 841.89, M = 28;
  const bagian: Uint8Array[] = []; const ofs: number[] = []; let n = 0;
  const tulis = (b: Uint8Array | string) => { const u = typeof b === "string" ? enc.encode(b) : b; bagian.push(u); n += u.length; };
  const obj = (i: number, f: () => void) => { ofs[i] = n; tulis(`${i} 0 obj\n`); f(); tulis("\nendobj\n"); };
  const idHal = (i: number) => 3 + i * 3;
  tulis("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  obj(1, () => tulis("<< /Type /Catalog /Pages 2 0 R >>"));
  obj(2, () => tulis(`<< /Type /Pages /Kids [${hal.map((_, i) => `${idHal(i)} 0 R`).join(" ")}] /Count ${hal.length} >>`));
  hal.forEach((h, i) => {
    const sk = (W - 2 * M) / h.pxW, w = h.pxW * sk, ht = h.pxH * sk, y = H - M - ht;
    const isi = `q ${w.toFixed(2)} 0 0 ${ht.toFixed(2)} ${M.toFixed(2)} ${y.toFixed(2)} cm /Im0 Do Q`;
    obj(idHal(i), () => tulis(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${idHal(i) + 1} 0 R >> >> /Contents ${idHal(i) + 2} 0 R >>`));
    obj(idHal(i) + 1, () => { tulis(`<< /Type /XObject /Subtype /Image /Width ${h.pxW} /Height ${h.pxH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${h.jpeg.length} >>\nstream\n`); tulis(h.jpeg); tulis("\nendstream"); });
    obj(idHal(i) + 2, () => tulis(`<< /Length ${isi.length} >>\nstream\n${isi}\nendstream`));
  });
  const total = 3 + hal.length * 3, xref = n;
  tulis(`xref\n0 ${total}\n0000000000 65535 f \n` + Array.from({ length: total - 1 }, (_, i) => String(ofs[i + 1]).padStart(10, "0") + " 00000 n \n").join(""));
  tulis(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(bagian as BlobPart[], { type: "application/pdf" });
}

export async function unduhPdf() {
  if (panjang()) { window.print(); throw new DokumenPanjang("Dokumen panjang: di jendela cetak pilih tujuan \"Simpan sebagai PDF\"."); }
  const { toCanvas } = await import("html-to-image");
  const { hasil: kanvas, el } = await tangkap((e, o) => toCanvas(e, o));
  // Satu halaman A4 memuat tinggi tertentu pada lebar kanvas; sisanya masuk halaman berikutnya.
  const tinggiHal = Math.floor(kanvas.width * ((841.89 - 56) / (595.28 - 56)));
  const hal: Halaman[] = [];
  for (let y = 0; y < kanvas.height; y += tinggiHal) {
    const h = Math.min(tinggiHal, kanvas.height - y);
    const c = document.createElement("canvas"); c.width = kanvas.width; c.height = h;
    const g = c.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, h); g.drawImage(kanvas, 0, y, kanvas.width, h, 0, 0, kanvas.width, h);
    const jpg = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", 0.92));
    if (!jpg) throw new Error("Gagal membuat PDF");
    hal.push({ jpeg: new Uint8Array(await jpg.arrayBuffer()), pxW: c.width, pxH: h });
  }
  simpan(buatPdf(hal), `${nama(el)}.pdf`);
}

const teks = (e: Element) => ((e as HTMLElement).innerText ?? e.textContent ?? "").replace(/\s+/g, " ").trim();

export async function unduhExcel() {
  const el = target(); if (!el) throw new Error("Dokumen tidak ditemukan");
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = "Kamil Logistik Express";
  const ws = wb.addWorksheet("Dokumen", { pageSetup: { paperSize: 9, orientation: "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
  const LEBAR = 8;
  ws.columns = Array.from({ length: LEBAR }, (_, i) => ({ width: i === 1 ? 30 : i === 2 ? 30 : 16 }));
  const tipis = { style: "thin" as const, color: { argb: "FF555555" } };
  const garis = { top: tipis, left: tipis, bottom: tipis, right: tipis };
  let r = 1;

  // Kop: logo + identitas perusahaan
  const kop = el.querySelector(".dok-kop");
  try {
    // Logo berlatar transparan: taruh di atas kotak hijau tua (sama seperti kop cetak) agar terbaca.
    const img = new Image(); img.src = "/logo-sm.png"; await img.decode();
    const cv = document.createElement("canvas"); cv.width = 252; cv.height = 198;
    const g = cv.getContext("2d")!; g.fillStyle = "#0b4d42"; g.beginPath(); g.roundRect(0, 0, 252, 198, 24); g.fill(); g.drawImage(img, 12, 10, 228, 178);
    const buf = await (await new Promise<Blob>((ok, no) => cv.toBlob((b) => (b ? ok(b) : no()), "image/png"))).arrayBuffer();
    const id = wb.addImage({ buffer: buf, extension: "png" });
    ws.addImage(id, { tl: { col: 0, row: 0 }, ext: { width: 96, height: 75 } });
  } catch { /* logo gagal dimuat: lanjut tanpa logo */ }
  const barisKop = kop ? Array.from(kop.querySelectorAll(".dok-kop-teks > *")).map(teks) : ["Kamil Logistik Express"];
  barisKop.forEach((t, i) => {
    ws.mergeCells(r, 2, r, LEBAR);
    const c = ws.getCell(r, 2); c.value = t;
    c.font = i === 0 ? { bold: true, size: 14, color: { argb: "FF0D5246" } } : { size: 10, color: { argb: "FF444444" } };
    ws.getRow(r).height = i === 0 ? 22 : 16; r++;
  });
  r = Math.max(r, 5);
  for (let c = 1; c <= LEBAR; c++) ws.getCell(r, c).border = { bottom: { style: "medium", color: { argb: "FF0D5246" } } };
  r += 2;

  const baris = (vals: (string | number)[], opt: { tebal?: boolean; bg?: string; border?: boolean; kolom?: number[] } = {}) => {
    let c = 1;
    vals.forEach((v, i) => {
      const span = opt.kolom?.[i] ?? 1;
      if (span > 1) ws.mergeCells(r, c, r, c + span - 1);
      const cell = ws.getCell(r, c);
      cell.value = v; cell.alignment = { vertical: "top", wrapText: true, horizontal: typeof v === "number" ? "right" : "left" };
      if (opt.tebal) cell.font = { bold: true };
      for (let k = c; k < c + span; k++) {
        const cc = ws.getCell(r, k);
        if (opt.bg) cc.fill = { type: "pattern", pattern: "solid", fgColor: { argb: opt.bg } };
        if (opt.border) cc.border = garis;
      }
      c += span;
    });
    r++;
  };
  const angka = (s: string): string | number => (/^-?\d+([.,]\d+)?$/.test(s.replace(/\./g, "")) && s.length < 12 && !/^0\d/.test(s) ? Number(s.replace(/\./g, "").replace(",", ".")) : s);

  const proses = (n: Element) => {
    const cls = n.classList;
    if (cls.contains("dok-kop") || cls.contains("dok-qr") || cls.contains("dok-bar") || cls.contains("noprint") || n.tagName === "SVG" || n.tagName === "svg" || n.tagName === "IMG") return;
    if (n.tagName === "TABLE") {
      let nomor = 0;
      n.querySelectorAll("tr").forEach((tr) => {
        const cells = Array.from(tr.children).filter((x) => x.tagName === "TD" || x.tagName === "TH");
        if (!cells.length) return;
        const sub = cells.some((x) => x.classList.contains("sub"));
        const kepala = cells.every((x) => x.tagName === "TH") || tr.classList.contains("hd");
        const span = cells.map((x) => Number((x as HTMLTableCellElement).colSpan) || 1);
        const vals = cells.map((x) => { const t = teks(x).replace(/☐/g, ""); return x.classList.contains("num") ? angka(t) : t; });
        baris(vals, { tebal: kepala, bg: cells.every((x) => x.tagName === "TH") ? "FFE9EDF0" : tr.classList.contains("hd") ? "FFF3F5F7" : undefined, border: true, kolom: span });
        if (sub) ws.getRow(r - 1).font = { size: 10 };
        nomor++;
      });
      r++; return;
    }
    if (cls.contains("stats")) {
      n.querySelectorAll(".stat").forEach((st) => {
        const nilai = st.querySelector("b"), label = st.querySelector("span");
        baris([label ? teks(label) : "", nilai ? teks(nilai) : teks(st)], { border: true, kolom: [4, 4] });
      });
      r++; return;
    }
    if (cls.contains("sign")) { baris(Array.from(n.children).map(teks)); r++; return; }
    if (/^H[1-6]$/.test(n.tagName)) { ws.mergeCells(r, 1, r, LEBAR); const c = ws.getCell(r, 1); c.value = teks(n); c.font = { bold: true, size: n.tagName === "H1" ? 14 : 12 }; r++; return; }
    if (n.children.length && !["P", "SMALL", "SPAN", "B", "LABEL"].includes(n.tagName) && Array.from(n.children).some((x) => ["TABLE", "DIV", "H1", "H2", "H3", "P", "DL", "SECTION", "HEADER", "UL"].includes(x.tagName))) { Array.from(n.children).forEach(proses); return; }
    if (n.tagName === "DL") { n.querySelectorAll("dt").forEach((dt) => { baris([teks(dt), teks(dt.nextElementSibling ?? dt)], { tebal: false, border: true, kolom: [2, 4] }); }); r++; return; }
    if (n.tagName === "UL") { n.querySelectorAll("li").forEach((li) => baris([teks(li)], { kolom: [LEBAR] })); return; }
    const t = teks(n); if (t) { baris([t], { kolom: [LEBAR] }); }
  };
  Array.from(el.children).forEach(proses);

  r++;
  ws.mergeCells(r, 1, r, LEBAR);
  ws.getCell(r, 1).value = `Dicetak dari aplikasi Kamil Logistik · ${new Date().toLocaleString("id-ID")}`;
  ws.getCell(r, 1).font = { italic: true, size: 9, color: { argb: "FF666666" } };

  const out = await wb.xlsx.writeBuffer();
  simpan(new Blob([out], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), `${nama(el)}.xlsx`);
}
