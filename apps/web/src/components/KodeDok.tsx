import { barcodeSvg, qrSvg } from "@/lib/barcode";

/** Kode QR + barcode dokumen cetak. Ukuran tetap (mm) di semua dokumen supaya hasil cetak dan PDF selalu sama dan terbaca pemindai. */
export function QrDok({ kode }: { kode: string }) {
  return <div className="dok-qr" role="img" aria-label={`QR ${kode}`} dangerouslySetInnerHTML={{ __html: qrSvg(kode).replace("<svg ", '<svg style="width:100%;height:100%" preserveAspectRatio="xMidYMid meet" ') }} />;
}
export function BarDok({ kode }: { kode: string }) {
  return <div className="dok-bar" role="img" aria-label={`Barcode ${kode}`} dangerouslySetInnerHTML={{ __html: barcodeSvg(kode).replace("<svg ", '<svg style="width:100%;height:100%" preserveAspectRatio="none" ') }} />;
}
