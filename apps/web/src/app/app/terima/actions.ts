"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";
import { denganFotoRusak } from "@/lib/fotoRusak";

/** Satu langkah: terima, ukur tiap barang, QC, dan tempatkan. Resi lalu otomatis menjadi stok siap muat. */
export async function prosesGudangAsal(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  const n = Math.min(1000, Math.max(0, Number(fd.get("n") ?? 0)));
  const items: Record<string, string>[] = [];
  for (let i = 0; i < n; i++) {
    const kode = String(fd.get(`k${i}`) ?? "");
    if (!kode) continue;
    items.push({ barcode: kode, berat: String(fd.get(`b${i}`) ?? "").replace(",", "."), l: String(fd.get(`l${i}`) ?? "").replace(",", "."), w: String(fd.get(`w${i}`) ?? "").replace(",", "."), h: String(fd.get(`t${i}`) ?? "").replace(",", ".") });
  }
  const qc = String(fd.get("qc") ?? "");
  const r = await denganFotoRusak(fd, id, "asal", qc, () => staffRpc<{ resiNo: string; kg: number; gudang: string | null }>("gudang_asal_proses", {
    p_id: id, p_items: items, p_gudang: String(fd.get("gudang") ?? "") || null, p_qc: qc, p_catatan: String(fd.get("catatan") ?? "").trim() || null,
  }));
  revalidatePath("/app");
  if (r.error || !r.data) redirect(`/app/terima/${id}?e=${encodeURIComponent(r.error ?? "Gagal menyimpan")}`);
  const d = r.data!;
  redirect(`/app/pindai?ok=${encodeURIComponent(`Resi ${d.resiNo} selesai: ${Number(d.kg).toLocaleString("id-ID")} kg${d.gudang ? `, ditempatkan di ${d.gudang}` : ""}. Sekarang menjadi stok siap muat untuk Kepala Operasional.`)}`);
}
