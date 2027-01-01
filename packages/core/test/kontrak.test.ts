import { describe, expect, it } from "vitest";
import { hitungKontrak, isiPenanda, rapikanRuang, beriBentuk, luasRuang, sisiRuang, putarRuang, ubahUkuran, tengahRuang, pakaiSudut, melewati, potongRuang, tanggalIndo, terbilang, uraiIsi, type IsiKontrak } from "../src/kontrak";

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
  it("bentuk bebas: luas, putar, regang, dan sudut yang digeser", () => {
    const kotak = { nama: "a", kondisi: "", x: 1, y: 1, l: 4, p: 6 };
    const L = beriBentuk(kotak, "L");
    expect(luasRuang(L)).toBe(18);
    expect(sisiRuang(L)).toEqual([2, 3, 2, 3, 4, 6]);
    expect(putarRuang(L)).toMatchObject({ l: 6, p: 4 });
    expect(luasRuang(putarRuang(L))).toBe(18);
    expect(luasRuang(ubahUkuran(L, "l", 8))).toBe(36);
    const [tx, ty] = tengahRuang(L);
    expect(tx > 3 && ty < 4).toBe(false); // bagian yang terpotong dari L
    const geser = pakaiSudut(kotak, [[0.5, 1], [5, 1], [5, 7], [1, 7]]);
    expect(geser).toMatchObject({ x: 0.5, y: 1, l: 4.5, p: 6 });
    expect(beriBentuk(L, "Kotak").titik).toBeUndefined();
    expect(rapikanRuang(L, 2, 15).titik![3]).toEqual([2, 3]);
  });
  it("bangunan diperkecil: bilik penghalang disebut lalu dipotong", () => {
    const parkir = { nama: "Parkir", kondisi: "", x: 0, y: 14.4, l: 9.7, p: 7.6 };
    expect(melewati([parkir], "panjang", 20.4)).toHaveLength(1);
    expect(potongRuang(parkir, "panjang", 20.4)).toMatchObject({ y: 14.4, p: 6 });
    expect(potongRuang(beriBentuk(parkir, "L"), "panjang", 20.4)).toMatchObject({ y: 14.4, p: 6 });
    expect(potongRuang({ ...parkir, y: 21, p: 1 }, "panjang", 20.4)).toMatchObject({ y: 19.4, p: 1 });
    expect(potongRuang(parkir, "lebar", 12)).toBe(parkir);
  });
  it("mengurai isi pasal", () => {
    expect(uraiIsi("Halo\n- a\n- b\n1. c\n|x|y|\n|1|2|\n{denah}").map((b) => b.jenis)).toEqual(["p", "ul", "ol", "tabel", "khusus"]);
  });
});
