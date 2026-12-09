/** Kompres foto di peramban sampai <= batas (default 400 KB). Mengecilkan sisi terpanjang lalu menurunkan kualitas JPEG. */
export async function kompresFoto(file: Blob, batasKb = 400, sisiMaks = 1600): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const skala = Math.min(1, sisiMaks / Math.max(bmp.width, bmp.height));
  let w = Math.round(bmp.width * skala), h = Math.round(bmp.height * skala);
  const kanvas = document.createElement("canvas");
  let kualitas = 0.82;
  for (let i = 0; i < 8; i++) {
    kanvas.width = w; kanvas.height = h;
    kanvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
    const blob: Blob | null = await new Promise((r) => kanvas.toBlob(r, "image/jpeg", kualitas));
    if (!blob) break;
    if (blob.size <= batasKb * 1024 || i === 7) { bmp.close?.(); return blob; }
    if (kualitas > 0.5) kualitas -= 0.12; else { w = Math.round(w * 0.85); h = Math.round(h * 0.85); }
  }
  bmp.close?.();
  return file;
}
