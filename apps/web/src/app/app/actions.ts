"use server";
import { hitungTagihan, TIPE_SAH } from "@/lib/tagihan";
import { skemaSah, muatanSah, kontainerSah } from "@/lib/logistik";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabaseServer, staffRpc } from "@/lib/supabase/server";
import { normalizePhone } from "@kamil/core";
import { simpanResi } from "@/lib/simpanResi";
import { KETENTUAN_AKTIF } from "@/lib/ketentuan";

const back = (id: string, kind: "e" | "ok", msg: string): never =>
  redirect(`/app/resi/${id}?${kind}=${encodeURIComponent(msg)}`);
const num = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim().replace(",", ".");
  return s === "" ? null : Number(s);
};

export async function keluar() {
  const sb = await supabaseServer();
  await sb.auth.signOut();
  redirect("/masuk");
}

export async function buatResi(fd: FormData) {
  const h = await simpanResi(fd);
  if (h.error !== undefined) redirect(`/app/baru?e=${encodeURIComponent(h.error)}`);
  back(h.id, h.peringatan ? "e" : "ok", h.peringatan || "Resi sudah dibuat. Berikan nomor resinya ke pengirim.");
}

export async function simpanKetentuan(fd: FormData) {
  const id = String(fd.get("id"));
  const { error } = await staffRpc("resi_set_ketentuan", {
    p_id: id, p_packing: String(fd.get("packing") ?? ""), p_asuransi: fd.get("asuransi") === "ya" ? true : fd.get("asuransi") === "tidak" ? false : null,
    p_setuju: fd.get("setuju") === "on", p_ver: KETENTUAN_AKTIF,
  });
  revalidatePath(`/app/resi/${id}`);
  if (error) back(id, "e", error);
  back(id, "ok", "Pilihan packing kayu dan asuransi tersimpan.");
}

export async function lanjut(fd: FormData) {
  const id = String(fd.get("id"));
  const { error } = await staffRpc("advance_shipment", { p_id: id, p_to: String(fd.get("to")), p_client_event_id: crypto.randomUUID() });
  revalidatePath("/app");
  if (error) back(id, "e", error);
  back(id, "ok", String(fd.get("done") ?? "Tersimpan."));
}

export async function catatTerima(fd: FormData) {
  const id = String(fd.get("id"));
  const { error } = await staffRpc("record_pod", {
    p_id: id, p_receiver: String(fd.get("penerima") ?? ""), p_photo: String(fd.get("foto") ?? ""), p_signature: String(fd.get("ttd") ?? ""),
    p_lat: num(fd.get("lat")), p_lng: num(fd.get("lng")), p_client_event_id: crypto.randomUUID(),
    p_condition: String(fd.get("kondisi") ?? ""), p_condition_note: String(fd.get("kondisi_cat") ?? "") || null, p_paper: fd.get("kertas") === "on",
  });
  revalidatePath("/app");
  if (error) back(id, "e", error);
  back(id, "ok", "Bukti terima tersimpan. Pengiriman ini selesai.");
}

export async function timbang(fd: FormData) {
  const id = String(fd.get("id"));
  const n = Number(fd.get("n") ?? 0);
  const items = Array.from({ length: n }, (_, i) => {
    const w = num(fd.get(`w${i}`));
    const l = num(fd.get(`l${i}`)), wd = num(fd.get(`wd${i}`)), h = num(fd.get(`h${i}`));
    return { weightKg: w, ...(l && wd && h ? { lCm: l, wCm: wd, hCm: h } : {}) };
  });
  const { data, error } = await staffRpc<{ totalKg: number; volumeKg: number; volumeM3: number }>("measure_shipment", { p_id: id, p_items: items });
  revalidatePath("/app");
  if (error || !data) back(id, "e", error ?? "Gagal menimbang");
  back(id, "ok", `Selesai ditimbang: ${Number(data!.totalKg).toLocaleString("id-ID")} kg. Data timbang sudah masuk ke Kasir untuk dibuatkan invoice.`);
}

/** Kasir menerbitkan invoice dengan harga yang diisi sendiri (per kg, per m3, atau borongan) ditambah baris biaya bebas. */
export async function terbitkanInvoice(fd: FormData) {
  const id = String(fd.get("id"));
  let baris: { label: string; amount: number }[] = [];
  try { const j = JSON.parse(String(fd.get("baris") ?? "[]")); if (Array.isArray(j)) baris = j.filter((x) => x && String(x.label ?? "").trim() && Number(x.amount) > 0).map((x) => ({ label: String(x.label).trim().slice(0, 80), amount: Math.round(Number(x.amount)) })).slice(0, 10); } catch { /* tanpa baris */ }
  const hari = String(fd.get("tempo") ?? "").trim();
  const { data, error } = await staffRpc<{ invoiceNo: string; total: number }>("invoice_issue", {
    p_shipment: id, p_basis: String(fd.get("satuan") ?? "KG"), p_qty: num(String(fd.get("jumlah") ?? "").replace(",", ".")) ?? 0, p_unit_price: Math.round(num(String(fd.get("harga") ?? "").replace(/\D/g, "")) ?? 0),
    p_lines: String(fd.get("ppn") ?? "") === "1" ? [...baris, { code: "PPN" }] : baris, p_due_days: hari && Number(hari) > 0 ? Math.max(1, Math.min(120, Math.round(Number(hari)))) : null, p_note: String(fd.get("catatan") ?? "").trim().slice(0, 300) || null,
  });
  revalidatePath("/app"); revalidatePath(`/app/resi/${id}`);
  if (error || !data) back(id, "e", error ?? "Gagal menerbitkan invoice");
  back(id, "ok", `Invoice ${data!.invoiceNo} sebesar Rp${data!.total.toLocaleString("id-ID")} diterbitkan.`);
}

export async function simpanTagihanKasir(fd: FormData) {
  const id = String(fd.get("id"));
  let baris: { label: string; amount: number }[] = [];
  try { const j = JSON.parse(String(fd.get("baris") ?? "[]")); if (Array.isArray(j)) baris = j.filter((x) => x && String(x.label ?? "").trim() && Number(x.amount) > 0).map((x) => ({ label: String(x.label).trim().slice(0, 80), amount: Math.round(Number(x.amount)) })).slice(0, 10); } catch { /* abaikan */ }
  const satuan = ({ M3: "M3", BORONGAN: "BORONGAN" } as Record<string, string>)[String(fd.get("satuan") ?? "KG")] ?? "KG";
  const dasar = "TERBESAR"; // berat tagih selalu terbesar (aktual atau volume), minimal zona
  // Kasir boleh mengubah berat mengikuti surat jalan mitra atau korporat (hanya per kg); alasan wajib, dicek di database.
  const ikutiSj = satuan === "KG" && String(fd.get("ikuti_sj") ?? "") === "1";
  const beratSj = ikutiSj ? num(String(fd.get("berat") ?? "").replace(",", ".")) : null;
  if (ikutiSj && (beratSj == null || beratSj <= 0)) back(id, "e", "Isi berat sesuai surat jalan, atau matikan pilihan ikuti surat jalan.");
  const { data, error } = await staffRpc<{ total: number }>("resi_set_tagihan", { p_id: id, p_satuan: satuan, p_dasar: dasar, p_tarif: Math.round(num(String(fd.get("harga") ?? "").replace(",", ".")) ?? 0), p_lines: baris, p_ppn: String(fd.get("ppn") ?? "") === "1", p_berat: beratSj, p_alasan: ikutiSj ? String(fd.get("alasan_berat") ?? "").trim() : null });
  revalidatePath("/app"); revalidatePath(`/app/resi/${id}`);
  if (error || !data) back(id, "e", error ?? "Gagal menyimpan tagihan");
  back(id, "ok", `Tagihan Rp${data!.total.toLocaleString("id-ID")} disimpan. Finance memakainya untuk menerbitkan invoice.`);
}

/** Kendaraan dan alat berat: Kasir mengisi harga per unit. Tanpa timbang dan ukuran; jumlah unit = jumlah barang pada resi. */
export async function simpanTagihanUnit(fd: FormData) {
  const id = String(fd.get("id"));
  let baris: { label: string; amount: number }[] = [];
  try { const j = JSON.parse(String(fd.get("baris") ?? "[]")); if (Array.isArray(j)) baris = j.filter((x) => x && String(x.label ?? "").trim() && Number(x.amount) > 0).map((x) => ({ label: String(x.label).trim().slice(0, 80), amount: Math.round(Number(x.amount)) })).slice(0, 10); } catch { /* tanpa baris */ }
  const harga = Math.round(num(String(fd.get("harga") ?? "").replace(/\D/g, "")) ?? 0);
  const { data, error } = await staffRpc<{ total: number; qty: number }>("resi_set_tagihan_unit", { p_id: id, p_harga: harga, p_lines: baris, p_ppn: String(fd.get("ppn") ?? "") === "1" });
  revalidatePath("/app"); revalidatePath(`/app/resi/${id}`);
  if (error || !data) back(id, "e", error ?? "Gagal menyimpan tagihan per unit");
  back(id, "ok", `Tagihan ${data!.qty} unit sebesar Rp${data!.total.toLocaleString("id-ID")} disimpan tanpa timbang. Finance memakainya untuk menerbitkan invoice.`);
}

export async function serahkan(fd: FormData) {
  const id = String(fd.get("id"));
  const to = String(fd.get("ke_lain") || fd.get("ke") || "");
  if (!to) back(id, "e", "Pilih dulu siapa yang menerima barang.");
  const { error } = await staffRpc("start_handover", { p_shipment: id, p_to_user: to, p_client_event_id: crypto.randomUUID() });
  if (error) back(id, "e", error);
  back(id, "ok", "Barang diserahkan. Menunggu penerima menekan tombol terima.");
}

export async function terimaSemuaSerah() {
  const { data, error } = await staffRpc<{ diterima: number }>("accept_handover_all");
  revalidatePath("/app");
  redirect(error ? `/app/serah?e=${encodeURIComponent(error)}` : `/app/serah?ok=${encodeURIComponent(`${data?.diterima ?? ""} barang sudah Anda terima. Sekarang semuanya tanggung jawab Anda.`)}`);
}

/** Pemberi menarik kembali, atau penerima menolak, serah terima yang masih menunggu. Alasan wajib. */
export async function batalkanSerah(fd: FormData) {
  const hid = String(fd.get("hid") ?? ""), alasan = String(fd.get("alasan") ?? "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(hid)) redirect("/app/serah?e=" + encodeURIComponent("Data tidak valid."));
  const { data, error } = await staffRpc<{ state: string }>("handover_batal", { p_handover: hid, p_reason: alasan });
  revalidatePath("/app"); revalidatePath("/app/serah");
  redirect(error ? `/app/serah?e=${encodeURIComponent(error)}` : `/app/serah?ok=${encodeURIComponent(data?.state === "DITOLAK" ? "Serah terima ditolak. Barang tetap di pemberi." : "Serah terima ditarik kembali. Barang tetap di tangan Anda.")}`);
}

export async function terima(fd: FormData) {
  const id = String(fd.get("id"));
  const { error } = await staffRpc("accept_handover", { p_handover: String(fd.get("hid")) });
  revalidatePath("/app");
  if (error) back(id, "e", error);
  back(id, "ok", "Barang sudah Anda terima. Sekarang barang ini tanggung jawab Anda.");
}

/** Simpan pemeriksaan fisik barang; bila `to` diisi, lanjut menandai langkah berikutnya (jemput / terima di gudang). */
export async function periksa(fd: FormData) {
  const id = String(fd.get("id"));
  let foto: string[] = [];
  try { const j = JSON.parse(String(fd.get("foto") ?? "[]")); if (Array.isArray(j)) foto = j.filter((x) => typeof x === "string").slice(0, 4); } catch { /* kosong */ }
  const jumlah = Number(String(fd.get("jumlah_hitung") ?? "").trim());
  const r = await staffRpc("record_inspection", {
    p_id: id, p_stage: String(fd.get("stage")), p_contents: String(fd.get("isi") ?? ""), p_packaging: String(fd.get("kemasan") ?? ""),
    p_conditions: fd.getAll("kondisi").map(String), p_note: String(fd.get("catatan") ?? "") || null, p_photos: foto,
    p_pieces: Number.isFinite(jumlah) && jumlah >= 1 ? Math.round(jumlah) : null,
  });
  if (r.error) back(id, "e", r.error);
  const to = String(fd.get("to") ?? "");
  if (to) {
    const a = await staffRpc("advance_shipment", { p_id: id, p_to: to, p_client_event_id: crypto.randomUUID() });
    revalidatePath("/app");
    if (a.error) back(id, "e", a.error);
    back(id, "ok", String(fd.get("done") ?? "Tersimpan."));
  }
  revalidatePath("/app");
  back(id, "ok", "Pemeriksaan barang tersimpan.");
}

export async function tutupResi(fd: FormData) {
  const id = String(fd.get("id"));
  const { error } = await staffRpc("shipment_close", { p_id: id, p_note: String(fd.get("catatan") ?? "") || null, p_proof_url: String(fd.get("tautan") ?? "") || null });
  revalidatePath("/app");
  if (error) back(id, "e", error);
  back(id, "ok", "Resi sudah ditutup. Kasir asal bisa melihat hasilnya dan mengabari pelanggan.");
}

export async function teruskanResi(fd: FormData) {
  const id = String(fd.get("id"));
  const { error } = await staffRpc("shipment_forward", { p_id: id, p_next: String(fd.get("ke") ?? ""), p_mode: String(fd.get("moda") ?? ""), p_note: String(fd.get("catatan") ?? "") || null });
  revalidatePath("/app"); revalidatePath("/app/sortir");
  if (error) back(id, "e", error);
  back(id, "ok", "Resi diteruskan ke gudang berikutnya. Nomor resi tetap sama dan siap dimuat ke manifest.");
}

/** Resi terusan: resi baru dari cabang transit ke kota akhir, tertaut ke resi induk. Resi induk ditutup. */
export async function teruskanResiBaru(fd: FormData) {
  const id = String(fd.get("id"));
  const biaya = Math.round(num(String(fd.get("biaya") ?? "").replace(/\D/g, "")) ?? 0);
  const { data, error } = await staffRpc<{ id: string; resiNo: string }>("shipment_forward_child", { p_id: id, p_next: String(fd.get("ke") ?? ""), p_mode: String(fd.get("moda") ?? ""), p_fee: biaya, p_note: String(fd.get("catatan") ?? "") || null });
  revalidatePath("/app"); revalidatePath("/app/sortir");
  if (error || !data) back(id, "e", error ?? "Resi terusan gagal dibuat.");
  back(data!.id, "ok", `Resi terusan ${data!.resiNo} dibuat dan tertaut ke resi induk. Resi ini siap dimuat ke manifest.`);
}

/** Moda yang punya tarif resmi dari cabang saya ke tujuan itu. Kosong berarti belum ada tarif: semua moda tetap boleh dengan harga manual. */
export async function modaTersedia(dest: string): Promise<string[]> {
  if (!/^[0-9a-f-]{36}$/i.test(dest)) return [];
  const r = await staffRpc<string[]>("route_modes", { p_dest: dest });
  return Array.isArray(r.data) ? r.data : [];
}
