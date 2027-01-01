import { buatPdf } from "@/lib/unduhDok";

/** Cari tempat memotong halaman pada gambarnya sendiri: hanya di jalur yang benar-benar kosong, supaya baris dan kartu tidak terbelah. */
function cariPotong(g: CanvasRenderingContext2D, lebar: number, dari: number, sampai: number, minimal: number) {
  const tinggi = sampai - dari, data = g.getImageData(0, dari, lebar, tinggi).data;
  let kosong = 0;
  for (let y = tinggi - 1; y >= 0; y--) {
    let putih = true;
    for (let x = y * lebar * 4, akhir = x + lebar * 4; x < akhir; x += 4) if (data[x]! < 250 || data[x + 1]! < 250 || data[x + 2]! < 250) { putih = false; break; }
    kosong = putih ? kosong + 1 : 0;
    if (kosong >= minimal) return dari + y + Math.floor(minimal / 2);
  }
  return null;
}

/** Berkas PDF A4 sungguhan dari dokumen yang tampil, selalu dengan tata letak kertas (bukan tata letak HP). */
export async function unduhKontrak(nama: string) {
  const el = document.querySelector<HTMLElement>(".kk-kertas");
  if (!el) throw new Error("Dokumen tidak ditemukan");
  const { toCanvas } = await import("html-to-image");
  el.classList.add("kk-tangkap");
  window.dispatchEvent(new CustomEvent("kk-cetak", { detail: true }));
  let kanvas: HTMLCanvasElement;
  try {
    // Beri waktu maket 3D menggambar ulang dalam warna cetak.
    await new Promise((r) => setTimeout(r, 120));
    const tinggi = el.scrollHeight;
    // Kanvas HP dibatasi sekitar 16 juta titik.
    const rasio = Math.min(2, Math.sqrt(14_000_000 / (794 * tinggi)));
    kanvas = await toCanvas(el, { pixelRatio: rasio, backgroundColor: "#ffffff", width: 794, height: tinggi, skipFonts: true });
  } finally { el.classList.remove("kk-tangkap"); window.dispatchEvent(new CustomEvent("kk-cetak", { detail: false })); }

  const skala = kanvas.width / 794;
  const tinggiHal = Math.floor(kanvas.width * ((841.89 - 56) / (595.28 - 56)));
  const baca = kanvas.getContext("2d", { willReadFrequently: true })!;
  const hal: Parameters<typeof buatPdf>[0] = [];
  for (let y = 0; y < kanvas.height - 4;) {
    let ujung = kanvas.height;
    if (y + tinggiHal < kanvas.height) {
      // Utamakan jarak antarpasal di seperempat bawah halaman; bila tidak ada, sela antarbaris.
      ujung = cariPotong(baca, kanvas.width, y + Math.floor(tinggiHal * 0.72), y + tinggiHal, Math.round(24 * skala))
        ?? cariPotong(baca, kanvas.width, y + Math.floor(tinggiHal * 0.4), y + tinggiHal, Math.max(3, Math.round(4 * skala)))
        ?? y + tinggiHal;
    }
    const c = document.createElement("canvas"); c.width = kanvas.width; c.height = ujung - y;
    const g = c.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(kanvas, 0, y, c.width, c.height, 0, 0, c.width, c.height);
    const jpg = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", 0.92));
    if (!jpg) throw new Error("Gagal membuat PDF");
    hal.push({ jpeg: new Uint8Array(await jpg.arrayBuffer()), pxW: c.width, pxH: c.height });
    y = ujung;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(buatPdf(hal)); a.download = `${nama.replace(/[^\w-]+/g, "-")}.pdf`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30_000);
}
