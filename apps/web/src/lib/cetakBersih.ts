/**
 * Cetak satu elemen lewat dokumen bersih (iframe tersembunyi) yang hanya berisi elemen itu dan stylesheet situs.
 * Tanpa cangkang aplikasi (header, menu, animasi, overflow), jadi halaman cetak selalu mulai dari pojok kiri atas
 * dan ukuran kertas (`@page`) berlaku apa adanya. Bila gagal, jatuh ke window.print() biasa.
 */
export function cetakBersih(el: HTMLElement | null, page: string, margin = "0"): void {
  try {
    if (!el) throw new Error("tidak ada isi");
    const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')).map((l) => `<link rel="stylesheet" href="${l.href}">`).join("");
    const gaya = `@page { size: ${page}; margin: ${margin}; }
html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; color: #000 !important; height: auto !important; min-height: 0 !important; overflow: visible !important; display: block !important; }
body::before, body::after { content: none !important; display: none !important; }
html body .sheet.printonly > :last-child, html body .sheet.printonly > :last-child .lbl:last-child { break-after: auto !important; page-break-after: auto !important; }
/* Tinggi label dikurangi 0,6 mm supaya pembulatan printer tidak mendorong sisa ke halaman kedua (penyebab label kosong ekstra di printer thermal). */
html body .sheet.printonly .lbl:not(.lhalf) { height: calc(var(--lh) - 0.6mm) !important; max-height: calc(var(--lh) - 0.6mm) !important; }
html body .sheet.printonly .lpair { height: calc(var(--lh) - 0.6mm) !important; }
html body .sheet.printonly { display: grid !important; position: static !important; visibility: visible !important; transform: none !important; gap: 0 !important; margin: 0 !important; padding: 0 !important; }`;
    const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${document.title.replace(/[<>&]/g, "")}</title><base href="${location.origin}/">${links}<style>${gaya}</style></head><body>${el.outerHTML}</body></html>`;
    const f = document.createElement("iframe");
    f.setAttribute("aria-hidden", "true"); f.setAttribute("tabindex", "-1"); f.setAttribute("data-cetak-bersih", "1");
    f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;";
    document.body.appendChild(f);
    const w = f.contentWindow;
    if (!w) throw new Error("iframe tidak tersedia");
    let jalan = false;
    const mulai = async () => {
      if (jalan) return; jalan = true;
      try {
        const d = w.document;
        await Promise.race([Promise.all([d.fonts ? d.fonts.ready : Promise.resolve(), ...Array.from(d.images).map((i) => (i.complete ? Promise.resolve() : new Promise<void>((r) => { i.onload = () => r(); i.onerror = () => r(); })))]), new Promise((r) => setTimeout(r, 4000))]);
        w.addEventListener("afterprint", () => setTimeout(() => f.remove(), 800));
        w.focus(); w.print();
        setTimeout(() => f.remove(), 5 * 60 * 1000);
      } catch { f.remove(); window.print(); }
    };
    f.addEventListener("load", () => { void mulai(); }, { once: true });
    const d = w.document; d.open(); d.write(html); d.close();
    setTimeout(() => { void mulai(); }, 6000);
  } catch {
    window.print();
  }
}
