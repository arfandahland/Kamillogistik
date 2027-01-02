import { jatuhTempo, type DaftarArmada } from "./armada";
import { staffRpc } from "@/lib/supabase/server";
import type { KasirData } from "@/components/PeranDashboard";
import type { HubData } from "@/components/HubDashboard";

export type Tugas = { n: number; teks: string; href: string; ikon: string; mendesak?: boolean };

const angka = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

/**
 * Kotak Tugas: angka "yang menunggu Anda", dihitung langsung dari antrean yang sudah ada
 * (tanpa tabel baru, jadi selalu sama dengan isi halaman tujuan). Galat satu antrean tidak menggagalkan yang lain.
 */
export async function ambilTugas(role: string): Promise<Tugas[]> {
  const aman = async <T,>(p: Promise<{ data: T | null; error?: string | null }>): Promise<T | null> => { try { const r = await p; return r.error ? null : r.data; } catch { return null; } };
  const kasir = role === "MITRA_POS", hub = role === "HUB_MANAGER", fin = role === "FINANCE";
  const lihatInv = fin || role === "OWNER" || role === "SUPER_ADMIN";
  const [serah, tindak, kendala, kd, hd, intake, unbilled, pks, inv, ajuan, kasR, armada, tahan] = await Promise.all([
    aman(staffRpc<unknown[]>("my_pending_handovers")),
    ["MITRA_POS", "HUB_MANAGER", "CS_SALES"].includes(role) ? aman(staffRpc<{ count: number }>("followup_queue", { p_only_count: true })) : null,
    ["MITRA_POS", "HUB_MANAGER", "SUPER_ADMIN", "CS_SALES", "KEPALA_CABANG"].includes(role) ? aman(staffRpc<number>("issue_count")) : null,
    kasir ? aman(staffRpc<KasirData>("kasir_dashboard")) : null,
    hub ? aman(staffRpc<HubData>("hub_dashboard", {})) : null,
    kasir ? aman(staffRpc<{ counts: Record<string, number> }>("depo_intake_list", { p_status: "BARU" })) : null,
    fin ? aman(staffRpc<{ siap: boolean }[]>("invoice_unbilled", { p_q: null, p_limit: 200 })) : null,
    fin ? aman(staffRpc<{ siap: unknown[] }>("pks_antrean")) : null,
    lihatInv ? aman(staffRpc<{ status?: string }[]>("staff_list_invoices", { p_q: null, p_limit: 200 })) : null,
    fin || role === "SUPER_ADMIN" ? aman(staffRpc<unknown[]>("pengeluaran_menunggu")) : null,
    ["MITRA_POS", "FINANCE", "SUPER_ADMIN", "OWNER"].includes(role) ? aman(staffRpc<{ selisih: number; ba: number; baDaftar: { closingId: string }[] }>("kas_ringkas")) : null,
    ["KEPALA_OPS", "SUPER_ADMIN", "OWNER"].includes(role) ? aman(staffRpc<DaftarArmada>("armada_daftar")) : null,
    ["KEPALA_OPS", "MV", "DEPO", "HUB_MANAGER", "MITRA_POS", "SUPER_ADMIN", "OWNER"].includes(role) ? aman(staffRpc<{ telat: boolean }[]>("manifest_belum_berangkat")) : null,
  ]);
  const t: Tugas[] = [];
  const tambah = (n: number, teks: string, href: string, ikon: string, mendesak = false) => { if (n > 0) t.push({ n, teks, href, ikon, mendesak }); };
  tambah(Array.isArray(serah) ? serah.length : 0, "serah terima menunggu Anda terima", "/app/serah", "swap", true);
  if (Array.isArray(tahan)) {
    const telat = tahan.filter((x) => x.telat).length;
    tambah(tahan.length, telat ? `manifest disegel belum berangkat (${telat} sudah terlambat)` : "manifest disegel belum berangkat", "/app/manifest", "ship", telat > 0);
  }
  if (kd) {
    // Kasir tidak menimbang (itu tugas gudang): satu resi langsung dibuka, beberapa resi lewat Cari. Jemput online sudah ditiadakan.
    const pt = kd.perluTimbang ?? [];
    tambah(pt.length, "resi menunggu gudang menimbang", pt.length === 1 ? `/app/resi/${pt[0]!.id}` : "/app/cari", "scale");
    tambah(angka(kd.belumTutup?.jumlah), "transaksi kas belum ditutup", "/app/kas", "cash");
  }
  if (intake?.counts) tambah(angka(intake.counts.BARU), "kiriman dari depo menunggu dibuatkan resi", "/app/dari-depo", "store");
  if (hd) {
    tambah(hd.mengendap?.length ?? 0, "barang diam di gudang lebih lama dari batas", "/app/gudang", "clock", true);
    tambah(hd.selisih?.length ?? 0, "selisih manifest belum ditutup", "/app/manifest", "shield", true);
  }
  tambah(Array.isArray(ajuan) ? ajuan.length : 0, "pengeluaran cabang menunggu persetujuan", "/app/pengeluaran", "cash", true);
  tambah(angka(kasR?.selisih), kasir ? "selisih kas menunggu jawaban Anda" : "selisih kas perlu diperiksa", "/app/kas?s=SELISIH", "lock", true);
  tambah(angka(kasR?.ba), "berita acara selisih kas menunggu persetujuan", kasR?.baDaftar[0] ? `/app/kas/${kasR.baDaftar[0].closingId}` : "/app/kas?s=SELISIH", "file", true);
  tambah(armada ? armada.items.filter((k) => jatuhTempo(k, armada.hariIni).length > 0).length : 0, "kendaraan dengan surat atau servis jatuh tempo", "/app/armada", "truck", true);
  tambah(angka(kendala), "kendala pengiriman belum selesai", "/app/kendala", "shield", true);
  tambah(angka(tindak?.count), "pelanggan perlu dihubungi", "/app/tindak-lanjut", "chat");
  if (Array.isArray(unbilled)) tambah(unbilled.filter((x) => x.siap).length, "resi siap ditagih (belum ada invoice)", "/app/keuangan/belum-ditagih", "file");
  tambah(Array.isArray(pks?.siap) ? pks.siap.length : 0, "tagihan PKS siap terbit", "/app/keuangan/belum-ditagih", "file");
  if (Array.isArray(inv)) tambah(inv.filter((x) => x.status === "OVERDUE").length, "invoice lewat jatuh tempo", "/app/tagihan", "cash", true);
  return t;
}
