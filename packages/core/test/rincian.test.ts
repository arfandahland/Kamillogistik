import { describe, expect, it } from "vitest";
import { rapikanRincian } from "../src";

const r = (nama: string, qty = 0) => ({ nama, qty });

describe("rincian barang", () => {
  it("boleh kosong", () => expect(rapikanRincian([r(""), r("  ")], 500).rincian).toEqual([]));
  it("nama tanpa jumlah mengambil sisa koli", () => {
    expect(rapikanRincian([r("Kain")], 500).rincian).toEqual([r("Kain", 500)]);
    expect(rapikanRincian([r("TV", 20), r("Kain")], 500).rincian).toEqual([r("TV", 20), r("Kain", 480)]);
  });
  it("yang kurang dicatat belum dirinci", () => expect(rapikanRincian([r("Kain", 300)], 500).rincian).toEqual([r("Kain", 300), r("Belum dirinci", 200)]));
  it("pas tidak ditambah apa pun", () => expect(rapikanRincian([r("Kain", 700)], 700).rincian).toEqual([r("Kain", 700)]));
  it("menolak yang pasti salah", () => {
    expect(rapikanRincian([r("Kain", 501)], 500).error).toMatch(/lebih banyak/);
    expect(rapikanRincian([r("Kain"), r("TV")], 500).error).toMatch(/satu baris/);
    expect(rapikanRincian([r("", 5)], 500).error).toMatch(/nama barang/);
    expect(rapikanRincian([r("Kain", 500), r("TV")], 500).error).toMatch(/sudah 500/);
    expect(rapikanRincian([r("Kain", 2.5)], 5).error).toMatch(/bulat/);
  });
});
