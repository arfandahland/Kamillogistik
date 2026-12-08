import { describe, expect, it } from "vitest";
import { createSeedRepo } from "../src/service/seed";
import { handleQuote } from "../src/service/handlers";
import { DAFTAR_HARGA, cariHarga, cariHargaBalik, kodeHarga } from "../src/service/daftarHarga";

describe("daftar harga sementara (hanya cek ongkir)", () => {
  it("data harga v2: ribuan baris, kode tujuan unik per asal, tarif dan minimal berat wajar", () => {
    expect(DAFTAR_HARGA.length).toBeGreaterThan(1000);
    expect(new Set(DAFTAR_HARGA.map((h) => `${h.asal}|${kodeHarga(h)}`)).size).toBe(DAFTAR_HARGA.length);
    expect(DAFTAR_HARGA.every((h) => h.rate > 0 && h.minKg >= 50 && h.eta.length > 0)).toBe(true);
  });
  it("Jakarta ke Maros: Rp4.000 per kg, minimal 50 kg", async () => {
    const h = DAFTAR_HARGA.find((x) => x.asal === "JKT" && x.kota === "Maros")!;
    const r = await handleQuote(createSeedRepo(), { origin: "JKT", dest: kodeHarga(h), pieces: [{ weightKg: 20 }] });
    expect(r.status).toBe(200);
    const b = r.body as any;
    expect(b.total).toBe(200_000);          // 20 kg dinaikkan ke 50 kg x 4.000
    expect(b.etaText).toBe("4 sampai 6 hari");
    expect(b.catatan.length).toBeGreaterThan(3);
  });
  it("berat di atas minimal mengikuti berat asli tanpa pembulatan", async () => {
    const h = DAFTAR_HARGA.find((x) => x.asal === "JKT" && x.kota === "Palu")!;
    const b = (await handleQuote(createSeedRepo(), { origin: "JKT", dest: kodeHarga(h), pieces: [{ weightKg: 51 }] })).body as any;
    expect(b.total).toBe(280_500);   // 51 kg x 5.500
  });
  it("minimal 100 kg untuk Selayar dan Makassar ke Papua memakai asal Makassar", async () => {
    const s = DAFTAR_HARGA.find((x) => x.asal === "JKT" && x.kota === "Selayar")!;
    expect(((await handleQuote(createSeedRepo(), { origin: "JKT", dest: kodeHarga(s), pieces: [{ weightKg: 60 }] })).body as any).total).toBe(800_000);   // 60 kg dinaikkan ke 100 kg x 8.000
    const j = DAFTAR_HARGA.find((x) => x.asal === "MKS" && x.kota === "Jayapura")!;
    expect(cariHarga("MKS", kodeHarga(j))?.rate).toBe(7000);
    expect(cariHarga("BDG", kodeHarga(j))).toBeUndefined();   // asal harus cocok
  });
  it("arah sebaliknya: Palu ke Jakarta dan Jayapura ke Makassar memakai tarif yang sama dengan catatan konfirmasi", async () => {
    const palu = DAFTAR_HARGA.find((x) => x.asal === "JKT" && x.kota === "Palu")!;
    const r = await handleQuote(createSeedRepo(), { origin: kodeHarga(palu), dest: "JKT", pieces: [{ weightKg: 60 }] });
    const b = r.body as any;
    expect(r.status).toBe(200);
    expect(b.total).toBe(330_000);   // 60 kg x 5.500
    expect(b.route).toEqual({ origin: "Palu", dest: "Jakarta" });
    expect(b.catatan[0]).toMatch(/arah sebaliknya/i);
    const jay = DAFTAR_HARGA.find((x) => x.asal === "MKS" && x.kota === "Jayapura")!;
    expect(((await handleQuote(createSeedRepo(), { origin: kodeHarga(jay), dest: "MKS", pieces: [{ weightKg: 10 }] })).body as any).total).toBe(350_000);
    expect(cariHargaBalik(kodeHarga(jay), "BDG")).toBeUndefined();   // tujuan harus asal yang cocok
  });
});
