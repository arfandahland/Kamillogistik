import type { BarisJual } from "@/app/app/keuangan/pajak/jenis";

/**
 * Berkas impor Faktur Pajak Keluaran Coretax (TaxInvoiceBulk). Jasa pengurusan transportasi memakai kode 05
 * (PPN besaran tertentu 1,1%). Susunan elemen mengikuti contoh templat DJP; cocokkan dengan templat terbaru
 * dan konsultan pajak sebelum unggahan pertama.
 */
export const tin16 = (n: string | null | undefined) => { const d = (n ?? "").replace(/\D/g, ""); return d.length === 16 ? d : d.length === 15 ? `0${d}` : null; };

/** Alasan satu baris tidak bisa masuk berkas; null berarti lengkap. */
export function kurang(x: BarisJual): string | null {
  if (!(x.ppn > 0)) return "Tanpa PPN";
  if (!tin16(x.npwp)) return "NPWP pelanggan belum diisi";
  if (!x.alamat?.trim()) return "Alamat pajak pelanggan belum diisi";
  return null;
}

const bersih = (s: string) => Array.from(s).filter((c) => c.charCodeAt(0) >= 32).join("").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").trim();
const el = (indent: string, nama: string, isi: string | number) => { const v = bersih(String(isi)); return v === "" ? `${indent}<${nama}/>` : `${indent}<${nama}>${v}</${nama}>`; };

export function xmlCoretax(npwpPenjual: string, baris: BarisJual[], kode = "05", tarif = "1.1"): string {
  const tin = tin16(npwpPenjual);
  if (!tin) throw new Error("NPWP perusahaan belum benar.");
  const out = ['<?xml version="1.0" encoding="utf-8" ?>', '<TaxInvoiceBulk xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="TaxInvoice.xsd">', el("  ", "TIN", tin), "  <ListOfTaxInvoice>"];
  for (const x of baris.filter((b) => !kurang(b))) {
    const pembeli = tin16(x.npwp)!;
    const faktur: [string, string | number][] = [["TaxInvoiceDate", x.tgl], ["TaxInvoiceOpt", "Normal"], ["TrxCode", kode], ["AddInfo", ""], ["CustomDoc", ""], ["CustomDocMonthYear", ""],
      ["RefDesc", x.invoiceNo ?? x.resiNo], ["FacilityStamp", ""], ["SellerIDTKU", `${tin}000000`], ["BuyerTin", pembeli], ["BuyerDocument", "TIN"], ["BuyerCountry", "IDN"],
      ["BuyerDocumentNumber", "-"], ["BuyerName", x.pelanggan], ["BuyerAdress", x.alamat!], ["BuyerEmail", ""], ["BuyerIDTKU", `${pembeli}000000`]];
    const jasa: [string, string | number][] = [["Opt", "B"], ["Code", "000000"], ["Name", `Jasa pengiriman barang, resi ${x.resiNo}`], ["Unit", "UM.0033"], ["Price", x.dpp], ["Qty", 1],
      ["TotalDiscount", 0], ["TaxBase", x.dpp], ["OtherTaxBase", x.dpp], ["VATRate", tarif], ["VAT", x.ppn], ["STLGRate", 0], ["STLG", 0]];
    out.push("    <TaxInvoice>", ...faktur.map(([n, v]) => el("      ", n, v)), "      <ListOfGoodService>", "        <GoodService>",
      ...jasa.map(([n, v]) => el("          ", n, v)), "        </GoodService>", "      </ListOfGoodService>", "    </TaxInvoice>");
  }
  out.push("  </ListOfTaxInvoice>", "</TaxInvoiceBulk>", "");
  return out.join("\n");
}
