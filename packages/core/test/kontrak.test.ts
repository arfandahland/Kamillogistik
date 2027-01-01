import { describe, expect, it } from "vitest";
import { hitungKontrak, isiPenanda, rapikanRuang, tanggalIndo, terbilang, uraiIsi, type IsiKontrak } from "../src/kontrak";

const k = { tanggal: "2027-01-05", harga: 55_000_000, dpPersen: 25, renovasiBulan: 1, sewaBulan: 12, rekening: "", meter: "" } as IsiKontrak;

describe("kontrak sewa", () => {
  it("menghitung uang dan tanggal", () => {
    const h = hitungKontrak(k);
    expect([h.dp, h.pelunasan, h.perBulan, h.hari]).toEqual([13_750_000, 41_250_000, 4_583_333, "Selasa"]);
    expect([h.akhirRenovasi, h.mulaiSewa, h.akhirSewa].map(tanggalIndo)).toEqual(["4 Februari 2027", "5 Februari 2027", "4 Februari 2028"]);
  });
  it("akhir bulan tidak melompat", () => {
    expect(tanggalIndo(hitungKontrak({ ...k, tanggal: "2027-01-31" }).mulaiSewa)).toBe("28 Februari 2027");
  });
  it("terbilang", () => {
    expect(terbilang(55_000_000)).toBe("lima puluh lima juta");
    expect(terbilang(1_111_000)).toBe("satu juta seratus sebelas ribu");
    expect(terbilang(0)).toBe("nol");
  });
  it("mengisi penanda dan membiarkan yang tidak dikenal", () => {
    expect(isiPenanda("{harga} {rekening} {lain}", k)).toBe("Rp55.000.000 …………… {lain}");
  });
  it("ruang tidak keluar dari bangunan", () => {
    expect(rapikanRuang({ nama: "a", kondisi: "", x: 9, y: -2, l: 3.1, p: 99 }, 7, 15)).toMatchObject({ x: 3.9, y: 0, l: 3.1, p: 15 });
    expect(rapikanRuang({ nama: "b", kondisi: "", x: 0.333, y: 1, l: 1.93, p: 2.351 }, 7, 15)).toMatchObject({ x: 0.33, l: 1.93, p: 2.35 });
  });
  it("mengurai isi pasal", () => {
    expect(uraiIsi("Halo\n- a\n- b\n1. c\n|x|y|\n|1|2|\n{denah}").map((b) => b.jenis)).toEqual(["p", "ul", "ol", "tabel", "khusus"]);
  });
});
