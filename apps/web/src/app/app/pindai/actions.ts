"use server";
import { isManifestCode, MANIFEST_STATUS_LABEL, normalizeResi, statusLabel, type AnyStatus } from "@kamil/core";
import { getMe, staffRpc } from "@/lib/supabase/server";
import type { HasilCari, Posisi } from "@/components/Pemindai";
import { isSjDriver } from "@/lib/sjDriver";

type Pintar = { ok: false; pesan: string } | { ok: true; id: string; resiNo: string; status: AnyStatus; item: string | null; tombol: string | null; href: string; ket: string | null; awas: string[] };

/** Mencari resi dari kode hasil pindai (kode resi atau kode barang). Hanya resi yang boleh dilihat petugas ini. */
export async function cariKode(kode: string, pos?: Posisi): Promise<HasilCari> {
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
  // Resi atau barang: database memberi satu saran langkah sesuai peran, gudang, dan status, lalu mencatat pindaian.
  const r = await staffRpc<Pintar>("pindai_pintar", { p_code: k, p_lat: pos?.lat ?? null, p_lng: pos?.lng ?? null, p_akurasi: pos?.akurasi ?? null });
  if (r.error || !r.data) return { ok: false, error: r.error ?? "Kode tidak dikenali." };
  const d = r.data;
  if (!d.ok) return { ok: false, error: d.pesan };
  const item = d.item ? ` · barang ${Number(d.item.split("-").pop())}` : "";
  return { ok: true, judul: d.resiNo, sub: `${statusLabel(d.status)}${item}`, href: d.href, ket: d.ket ?? undefined, tombol: d.tombol ?? undefined, awas: d.awas };
}
