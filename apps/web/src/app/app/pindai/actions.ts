"use server";
import { isManifestCode, MANIFEST_STATUS_LABEL, normalizeResi, statusLabel, type AnyStatus } from "@kamil/core";
import { getMe, staffRpc } from "@/lib/supabase/server";
import type { HasilCari } from "@/components/Pemindai";
import { isSjDriver } from "@/lib/sjDriver";

/** Mencari resi dari kode hasil pindai (kode resi atau kode barang). Hanya resi yang boleh dilihat petugas ini. */
export async function cariKode(kode: string): Promise<HasilCari> {
  const k = normalizeResi(String(kode ?? "").slice(0, 80));
  if (isSjDriver(k)) {
    const s = await staffRpc<{ id: string; nomor: string; status: string }>("sj_cari", { p_nomor: k });
    if (s.error || !s.data) return { ok: false, error: s.error ?? "Nomor surat jalan tidak dikenali." };
    return { ok: true, judul: s.data.nomor, sub: s.data.status === "BATAL" ? "Surat jalan Driver · dibatalkan" : "Surat jalan Driver · daftar muatan", href: `/app/sj-driver/${s.data.id}` };
  }
  if (isManifestCode(k)) {
    const m = await staffRpc<{ id: string; code: string; status: string }>("manifest_find", { p_code: k });
    if (m.error || !m.data) return { ok: false, error: m.error ?? "Kode manifest tidak dikenali." };
    let langkah = "";
    if ((await getMe()).data?.role === "DEPO" && m.data.status === "SEALED") {
      const s = await staffRpc<{ disortir: number; total: number }>("pic_sortir_status", { p_id: m.data.id });
      if (s.data) langkah = ` · tersortir ${s.data.disortir} dari ${s.data.total} barang`;
    }
    return { ok: true, judul: m.data.code, sub: `Surat jalan · ${MANIFEST_STATUS_LABEL[m.data.status] ?? m.data.status}${langkah}`, href: `/app/manifest/${m.data.id}` };
  }
  const r = await staffRpc<{ id: string; resiNo: string; status: AnyStatus; item: string | null; perluProses?: boolean }>("staff_find_shipment", { p_code: k });
  if (r.error || !r.data) return { ok: false, error: r.error ?? "Kode tidak dikenali." };
  const item = r.data.item ? ` · barang ${Number(r.data.item.split("-").pop())}` : "";
  // Kepala gudang yang memindai resi atau barang yang perlu diproses langsung dibawa ke layar satu alur (terima, ukur, QC, tempatkan).
  if (r.data.perluProses && (await getMe()).data?.role === "HUB_MANAGER") {
    return { ok: true, judul: r.data.resiNo, sub: `${statusLabel(r.data.status)}${item} · terima, ukur, QC, tempatkan`, href: `/app/terima/${r.data.id}` };
  }
  return { ok: true, judul: r.data.resiNo, sub: `${statusLabel(r.data.status)}${item}`, href: `/app/resi/${r.data.id}` };
}
