"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isManifestCode, normalizeResi } from "@kamil/core";
import { staffRpc } from "@/lib/supabase/server";
import type { HasilCari } from "@/components/Pemindai";

const num = (v: FormDataEntryValue | null) => { const s = String(v ?? "").trim().replace(",", "."); return s === "" ? null : Number(s); };

/** Hasil pindai di halaman Timbang: langsung membuka layar timbang barang itu. */
export async function cariBarangTimbang(kode: string): Promise<HasilCari> {
  const k = normalizeResi(String(kode ?? "").slice(0, 80));
  if (isManifestCode(k)) return { ok: false, error: "Ini kode manifest. Pindai label barang (berakhiran -01, -02, dan seterusnya)." };
  const r = await staffRpc<{ resiNo: string; index: number; total: number }>("item_for_weighing", { p_code: k });
  if (r.error || !r.data) return { ok: false, error: r.error ?? "Kode barang tidak dikenali." };
  return { ok: true, judul: r.data.resiNo, sub: `Barang ${r.data.index} dari ${r.data.total}`, href: `/app/timbang?kode=${encodeURIComponent(k)}` };
}

export async function timbangBarang(fd: FormData) {
  const kode = String(fd.get("kode") ?? "");
  const l = num(fd.get("l")), w = num(fd.get("w")), h = num(fd.get("h"));
  const jumlah = Math.max(1, Math.floor(Number(num(fd.get("jumlah")) ?? 1)));
  const r = jumlah > 1
    ? await staffRpc<{ resiNo: string; index: number; total: number; remaining: number; totalKg: number; selesai: boolean; count?: number; batchKg?: number; batchCbm?: number; beratMinKg?: number; beratTagihKg?: number; dibulatkan?: boolean }>("measure_items_bulk", {
      p_code: kode, p_count: jumlah, p_weight: num(fd.get("berat")), p_l: l, p_w: w, p_h: h })
    : await staffRpc<{ resiNo: string; index: number; total: number; remaining: number; totalKg: number; selesai: boolean; count?: number; batchKg?: number; batchCbm?: number; beratMinKg?: number; beratTagihKg?: number; dibulatkan?: boolean }>("measure_item", {
      p_code: kode, p_weight: num(fd.get("berat")), p_l: l, p_w: w, p_h: h });
  revalidatePath("/app");
  if (r.error || !r.data) redirect(`/app/timbang?kode=${encodeURIComponent(kode)}&e=${encodeURIComponent(r.error ?? "Gagal menyimpan")}`);
  const d = r.data!;
  const m3 = Number(d.totalKg ?? 0) === 0; // akun kubikasi tidak mencatat berat
  const pesan = d.selesai && m3
    ? `Semua ${d.total} barang resi ${d.resiNo} sudah diukur. Data masuk ke Kasir untuk dibuatkan invoice per m³.`
    : d.selesai
    ? `Semua ${d.total} barang resi ${d.resiNo} sudah ditimbang (${Number(d.totalKg).toLocaleString("id-ID")} kg).${d.dibulatkan ? ` Di bawah batas minimal tujuan ini, jadi berat tagih otomatis dibulatkan menjadi ${Number(d.beratMinKg).toLocaleString("id-ID")} kg.` : ""} Data masuk ke Kasir untuk dibuatkan invoice.`
    : jumlah > 1
      ? `${jumlah} barang sekaligus tersimpan (total ${Number(d.batchKg ?? 0).toLocaleString("id-ID")} kg${d.batchCbm ? `, ${Number(d.batchCbm).toLocaleString("id-ID", { maximumFractionDigits: 4 })} m³` : ""}). Tinggal ${d.remaining} barang lagi untuk resi ${d.resiNo}.`
      : `Barang ${d.index} dari ${d.total} tersimpan. Tinggal ${d.remaining} barang lagi untuk resi ${d.resiNo}.`;
  if (!d.selesai && String(fd.get("lanjut") ?? "") === "1") {
    // Hanya bila petugas memilih "langsung ke barang berikutnya". Standarnya pindai barcode tiap barang supaya data cocok dengan barang fisik.
    // Buka koli berikutnya yang belum ditimbang pada resi yang sama, supaya tidak perlu memindai ulang tiap koli.
    const n = await staffRpc<{ items: { barcode: string; weightKg: number | null }[] }>("item_for_weighing", { p_code: kode });
    const next = n.data?.items.find((x) => x.weightKg == null)?.barcode;
    if (next) redirect(`/app/timbang?kode=${encodeURIComponent(next)}&ok=${encodeURIComponent(pesan)}`);
  }
  redirect(`/app/timbang?ok=${encodeURIComponent(pesan)}`);
}

/** Timbang banyak kelompok sekaligus (mis. barang A 200 koli, barang B 300 koli). Tiap baris mengambil barang berikutnya yang belum ditimbang. */
export async function timbangKelompok(fd: FormData) {
  const kode = String(fd.get("kode") ?? "");
  let baris: { jumlah: number; berat: number | null; l: number | null; w: number | null; h: number | null }[] = [];
  try { const a = JSON.parse(String(fd.get("baris") ?? "[]")); if (Array.isArray(a)) baris = a.slice(0, 50); } catch { /* kosong */ }
  const e = (m: string) => redirect(`/app/timbang?kode=${encodeURIComponent(kode)}&e=${encodeURIComponent(m)}`);
  if (baris.length === 0) e("Isi minimal satu kelompok barang.");
  let selesaiKoli = 0, totalKg = 0, totalM3 = 0, terakhir: { resiNo: string; selesai: boolean; total: number } | null = null;
  for (const [i, b] of baris.entries()) {
    const n = Math.max(1, Math.floor(Number(b.jumlah)) || 1);
    const r = await staffRpc<{ resiNo: string; total: number; selesai: boolean; batchKg?: number; batchCbm?: number; weightKg?: number }>(n > 1 ? "measure_items_bulk" : "measure_item",
      n > 1 ? { p_code: kode, p_count: n, p_weight: b.berat, p_l: b.l, p_w: b.w, p_h: b.h } : { p_code: kode, p_weight: b.berat, p_l: b.l, p_w: b.w, p_h: b.h });
    if (r.error || !r.data) {
      revalidatePath("/app");
      e(`${selesaiKoli > 0 ? `Kelompok 1 sampai ${i} tersimpan (${selesaiKoli} koli). ` : ""}Kelompok ${i + 1} gagal: ${r.error ?? "tidak diketahui"}`);
    }
    selesaiKoli += n; totalKg += Number(r.data!.batchKg ?? (b.berat ?? 0) * n);
    totalM3 += Number(r.data!.batchCbm ?? (b.l && b.w && b.h ? (b.l * b.w * b.h * n) / 1e6 : 0));
    terakhir = r.data!;
  }
  revalidatePath("/app");
  redirect(`/app/timbang?ok=${encodeURIComponent(`${baris.length} kelompok tersimpan: ${selesaiKoli} koli, ${totalKg.toLocaleString("id-ID")} kg, ${totalM3.toLocaleString("id-ID", { maximumFractionDigits: 3 })} m³.${terakhir?.selesai ? ` Semua barang resi ${terakhir.resiNo} sudah ditimbang.` : ""}`)}`);
}

/** Timbang banyak resi dengan data sama sekaligus, satu foto dipakai bersama. */
export async function timbangBanyak(fd: FormData) {
  const resi = String(fd.get("resi") ?? "").split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 200);
  const num = (k: string) => { const v = String(fd.get(k) ?? "").trim().replace(",", "."); return v === "" ? null : Number(v); };
  const foto = String(fd.get("foto") ?? "") || null;
  const gagal = (m: string) => redirect(`/app/timbang/banyak?e=${encodeURIComponent(m)}`);
  if (resi.length === 0) gagal("Pilih minimal satu resi.");
  const r = await staffRpc<{ resi: number; koli: number; totalKg: number; selesai: number; foto: boolean }>("timbang_banyak_resi", { p_resi: resi, p_weight: num("berat") ?? 0, p_l: num("l"), p_w: num("w"), p_h: num("h"), p_foto: foto, p_catatan: null });
  revalidatePath("/app");
  if (r.error || !r.data) gagal(r.error ?? "Gagal menyimpan.");
  redirect(`/app/timbang/banyak?ok=${encodeURIComponent(`${r.data!.resi} resi tersimpan: ${r.data!.koli} koli, ${Number(r.data!.totalKg).toLocaleString("id-ID")} kg${r.data!.foto ? ", foto tercatat di tiap resi" : ""}. ${r.data!.selesai} resi selesai ditimbang.`)}`);
}
