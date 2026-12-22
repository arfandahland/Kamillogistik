/** Unduh dokumen cetak sebagai gambar (PNG) dan Excel (.xlsx), lengkap dengan logo dan kop Kamil Logistik. Hanya dipakai di browser. */
const SEL = ".docprint, .inv-sheet, .docprint-card";
const target = () => document.querySelector<HTMLElement>(SEL);
const slug = (s: string) => s.normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 60) || "dokumen";
const nama = (el: HTMLElement) => {
  const j = (el.querySelector("h1,h2") as HTMLElement | null)?.innerText || document.title || "dokumen";
  const k = (el.querySelector(".mono, b") as HTMLElement | null)?.innerText ?? "";
  return slug(`${j}-${k}`);
};
const simpan = (blob: Blob, file: string) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = file; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};

export async function unduhGambar() {
  const el = target(); if (!el) throw new Error("Dokumen tidak ditemukan");
  const { toBlob } = await import("html-to-image");
  // Gambar selalu selebar kertas (794 px), tanpa margin tengah dan tanpa tata letak HP, supaya tidak terpotong di layar sempit maupun lebar.
  const awal = { width: el.style.width, maxWidth: el.style.maxWidth, margin: el.style.margin };
  el.classList.add("dok-tangkap");
  el.style.width = "794px"; el.style.maxWidth = "794px"; el.style.margin = "0";
  try {
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    const blob = await toBlob(el, { pixelRatio: 2, backgroundColor: "#ffffff", cacheBust: true, width: 794, filter: (n) => !(n instanceof HTMLElement && n.classList.contains("noprint")) });
    if (!blob) throw new Error("Gagal membuat gambar");
    simpan(blob, `${nama(el)}.png`);
  } finally {
    el.classList.remove("dok-tangkap");
    el.style.width = awal.width; el.style.maxWidth = awal.maxWidth; el.style.margin = awal.margin;
  }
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
