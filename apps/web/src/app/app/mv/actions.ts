"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

/** Pindah halaman dengan pesan berhasil (?ok=) atau galat (?e=). Pesan galat dari server ditampilkan apa adanya. */
const go = (path: string, kind: "ok" | "e", msg: string): never => redirect(`${path}${path.includes("?") ? "&" : "?"}${kind}=${encodeURIComponent(msg)}`);
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const flag = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "1";
const uuid = (v: string) => (/^[0-9a-f-]{36}$/i.test(v) ? v : null);
const angka = (fd: FormData, k: string): number | null => { const s = str(fd, k).replace(/[.\s]/g, "").replace(",", "."); return s === "" ? null : Number(s); };
const desimal = (fd: FormData, k: string): number | null => { const s = str(fd, k); if (!s) return null; const n = Number(s); return Number.isFinite(n) ? n : null; };
const waktu = (fd: FormData, k: string): string | null => { const s = str(fd, k); return s && !Number.isNaN(Date.parse(s)) ? s : null; };

/** Alamat kembali dari formulir: hanya halaman MV, tanpa pesan lama. */
function balik(fd: FormData, cadangan: string): string {
  const b = str(fd, "back");
  if (!b.startsWith("/app/mv") || b.startsWith("//")) return cadangan;
  const u = new URL(b, "http://x");
  u.searchParams.delete("ok"); u.searchParams.delete("e");
  return u.pathname + u.search;
}
const segar = () => revalidatePath("/app/mv", "layout");

/* ---------- Vendor ---------- */
export async function simpanVendor(fd: FormData) {
  const back = balik(fd, "/app/mv/vendor"), id = uuid(str(fd, "id"));
  const { error } = await staffRpc("mv_vendor_save", {
    p_id: id, p_name: str(fd, "nama"), p_kind: str(fd, "jenis"), p_contact: str(fd, "kontak") || null, p_phone: str(fd, "telepon") || null, p_email: str(fd, "email") || null,
    p_address: str(fd, "alamat") || null, p_bank: str(fd, "bank") || null, p_account: str(fd, "rekening") || null, p_note: str(fd, "catatan") || null,
  });
  segar();
  if (error) go(back, "e", error);
  go(back, "ok", id ? "Perubahan vendor tersimpan." : "Vendor tersimpan dan sudah bisa dipakai di alokasi.");
}
export async function ubahStatusVendor(fd: FormData) {
  const back = balik(fd, "/app/mv/vendor"), status = str(fd, "status");
  const { error } = await staffRpc("mv_vendor_set_status", { p_id: uuid(str(fd, "id")), p_status: status, p_note: str(fd, "alasan") || null });
  segar();
  if (error) go(back, "e", error);
  go(back, "ok", status === "AKTIF" ? "Vendor diaktifkan." : status === "NONAKTIF" ? "Vendor dinonaktifkan." : "Vendor ditolak.");
}
export async function tambahRute(fd: FormData) {
  const back = balik(fd, "/app/mv/vendor");
  const { error } = await staffRpc("mv_vendor_route_save", { p_vendor: uuid(str(fd, "vendor")), p_mode: str(fd, "moda"), p_origin: uuid(str(fd, "asal")), p_region: str(fd, "wilayah") || null, p_vehicle: str(fd, "armada") || null });
  segar();
  if (error) go(back, "e", error);
  go(back, "ok", "Rute ditambahkan.");
}
export async function hapusRute(fd: FormData) {
  const back = balik(fd, "/app/mv/vendor");
  const { error } = await staffRpc("mv_vendor_route_delete", { p_id: uuid(str(fd, "id")) });
  segar();
  if (error) go(back, "e", error);
  go(back, "ok", "Rute dihapus.");
}

/* ---------- Alokasi dan HPP ---------- */
export async function simpanAlokasi(fd: FormData) {
  const back = balik(fd, "/app/mv/alokasi"), internal = flag(fd, "internal");
  const shipment = uuid(str(fd, "shipment")), darat = str(fd, "moda") === "DARAT";
  const { data, error } = await staffRpc<{ id: string }>("mv_alloc_save", {
    p_shipment: shipment, p_vendor: null, p_vendor_name: internal ? null : (str(fd, "vendor_nama") || null), p_internal: internal,
    p_driver: str(fd, "sopir") || null, p_plate: str(fd, "plat") || null, p_note: str(fd, "catatan") || null,
  });
  segar();
  if (error || !data) go(back, "e", error ?? "Pilihan vendor gagal disimpan.");
  const hpp = angka(fd, "hpp");
  const buka = shipment && !/[?&]r=/.test(back) ? `${back}${back.includes("?") ? "&" : "?"}r=${shipment}` : back;
  if (darat && !internal) {
    if (hpp == null) return go(buka, "ok", "Vendor tersimpan. Isi HPP-nya di bawah supaya tagihan vendor tercatat.");
    if (!Number.isInteger(hpp) || hpp <= 0) return go(buka, "e", "Vendor tersimpan, tetapi HPP harus berupa angka rupiah lebih dari nol, tanpa koma.");
    const h = await staffRpc("mv_alloc_set_hpp", { p_alloc: data!.id, p_hpp: hpp, p_reason: null });
    segar();
    if (h.error) go(buka, "e", `Vendor tersimpan, tetapi HPP belum tersimpan: ${h.error}`);
    go(buka, "ok", "Vendor dan HPP tersimpan. Nominalnya sudah masuk tagihan vendor yang belum lunas.");
  }
  go(back, "ok", "Pilihan vendor tersimpan.");
}
/** Resi yang lewat hub transit: tambah leg berikutnya dengan vendor dan HPP sendiri. */
export async function tambahLeg(fd: FormData) {
  const back = balik(fd, "/app/mv/alokasi"), internal = flag(fd, "internal");
  const shipment = uuid(str(fd, "shipment")), vendor = uuid(str(fd, "vendor"));
  const { data, error } = await staffRpc<{ id: string; leg: number }>("mv_alloc_add_leg", { p_shipment: shipment, p_vendor: internal ? null : vendor, p_internal: internal, p_note: str(fd, "catatan") || null });
  segar();
  if (error || !data) go(back, "e", error ?? "Leg gagal ditambahkan.");
  const hpp = angka(fd, "hpp");
  if (hpp != null) {
    if (!Number.isInteger(hpp) || hpp <= 0) go(back, "e", `Leg ${data!.leg} tersimpan, tetapi HPP harus berupa angka rupiah lebih dari nol, tanpa koma.`);
    const h = await staffRpc("mv_alloc_set_hpp", { p_alloc: data!.id, p_hpp: hpp, p_reason: "HPP leg " + data!.leg });
    segar();
    if (h.error) go(back, "e", `Leg ${data!.leg} tersimpan, tetapi HPP belum tersimpan: ${h.error}`);
  }
  go(back, "ok", `Leg ${data!.leg} tersimpan${hpp != null ? " beserta HPP-nya" : ""}.`);
}
export async function tandaiLunasVendor(fd: FormData) {
  const back = balik(fd, "/app/mv/vendor"), lunas = str(fd, "lunas") !== "0";
  const { error } = await staffRpc("mv_vendor_pay", { p_alloc: uuid(str(fd, "alloc")), p_paid: lunas, p_ref: str(fd, "ref") || null });
  segar();
  if (error) go(back, "e", error);
  go(back, "ok", lunas ? "Pembayaran ke vendor ditandai lunas." : "Tanda lunas dibatalkan.");
}
export async function simpanHpp(fd: FormData) {
  const back = balik(fd, "/app/mv/alokasi"), n = angka(fd, "hpp");
  if (n == null || !Number.isInteger(n) || n <= 0) go(back, "e", "Isi HPP dengan angka rupiah lebih dari nol, tanpa koma.");
  const { error } = await staffRpc("mv_alloc_set_hpp", { p_alloc: uuid(str(fd, "alloc")), p_hpp: n, p_reason: str(fd, "alasan") || null });
  segar();
  if (error) go(back, "e", error);
  go(back, "ok", "HPP tersimpan.");
}
export async function ubahStatusAlokasi(fd: FormData) {
  const back = balik(fd, "/app/mv/alokasi"), status = str(fd, "status");
  const { error } = await staffRpc("mv_alloc_status", { p_alloc: uuid(str(fd, "alloc")), p_status: status });
  segar();
  if (error) go(back, "e", error);
  go(back, "ok", status === "BERANGKAT" ? "Dicatat: barang berangkat." : status === "TIBA" ? "Dicatat: barang tiba." : "Pengiriman ditandai selesai.");
}
/** Kiriman lewat mitra vendor sudah sampai: MV mengunggah foto penerima (dari surat jalan balik/vendor) dan menyelesaikan resi. */
export async function selesaikanVendor(fd: FormData) {
  const back = balik(fd, "/app/mv/alokasi");
  const foto = String(fd.get("foto") ?? "");
  if (!foto) go(back, "e", "Ambil atau pilih foto penerima barang dulu.");
  const { error } = await staffRpc("mv_selesai_terima", { p_alloc: uuid(str(fd, "alloc")), p_receiver: str(fd, "penerima"), p_photo: foto, p_note: str(fd, "catatan") || null });
  segar(); revalidatePath("/app", "layout");
  if (error) go(back, "e", error);
  go(back, "ok", "Resi selesai: barang diterima, foto penerima tersimpan.");
}
export async function kunciHpp(fd: FormData) {
  const back = balik(fd, "/app/mv/alokasi"), kunci = str(fd, "kunci") === "1";
  const { error } = await staffRpc("hpp_match", { p_alloc: uuid(str(fd, "alloc")), p_locked: kunci, p_reason: str(fd, "alasan") || null });
  segar();
  if (error) go(back, "e", error);
  go(back, "ok", kunci ? "HPP sudah dicocokkan dan dikunci." : "Kunci HPP dibuka.");
}
export async function tambahDokumen(fd: FormData) {
  const back = balik(fd, "/app/mv/alokasi");
  const foto = str(fd, "foto"), sumber = str(fd, "sumber");
  if (!foto) go(back, "e", "Ambil foto dulu sebelum menyimpan.");
  const { error } = await staffRpc("mv_doc_add", {
    p_shipment: uuid(str(fd, "shipment")), p_kind: str(fd, "jenis"), p_source: sumber || "KAMERA", p_photo: foto,
    p_captured_at: waktu(fd, "diambil_pada"), p_lat: desimal(fd, "lat"), p_lng: desimal(fd, "lng"), p_reason: str(fd, "alasan") || null,
  });
  segar();
  if (error) go(back, "e", error);
  go(back, "ok", "Dokumen tersimpan.");
}

/* ---------- SJ balik ---------- */
export async function ubahStatusSJ(fd: FormData) {
  const back = balik(fd, "/app/mv/sj"), status = str(fd, "status");
  const { error } = await staffRpc("mv_sj_set", { p_sj: uuid(str(fd, "sj")), p_status: status, p_note: str(fd, "catatan") || null });
  segar();
  if (error) go(back, "e", error);
  go(back, "ok", status === "DALAM_PERJALANAN_BALIK" ? "SJ ditandai dalam perjalanan balik." : status === "BERMASALAH" ? "SJ ditandai bermasalah." : status === "HILANG" ? "SJ ditandai hilang." : "Status SJ diperbarui.");
}
function daftarSJ(fd: FormData): string[] { return fd.getAll("sj").map((v) => String(v)).filter((v) => uuid(v)); }
export async function terimaSJ(fd: FormData) {
  const back = balik(fd, "/app/mv/sj"), ids = daftarSJ(fd);
  if (ids.length === 0) go(back, "e", "Centang dulu SJ yang diterima.");
  const { data, error } = await staffRpc<{ receiptId: string; number: string; jumlah: number }>("mv_sj_receive", { p_sj: ids, p_signed_by: str(fd, "nama"), p_note: str(fd, "catatan") || null, p_photo: str(fd, "foto") || null });
  segar();
  if (error || !data) go(back, "e", error ?? "SJ belum bisa diterima.");
  go(`/app/mv/tanda-terima/${data!.receiptId}`, "ok", `${data!.jumlah} SJ diterima. Nomor tanda terima ${data!.number}.`);
}
export async function serahSJ(fd: FormData) {
  const back = balik(fd, "/app/mv/sj"), ids = daftarSJ(fd);
  if (ids.length === 0) go(back, "e", "Centang dulu SJ yang diserahkan.");
  const { data, error } = await staffRpc<{ receiptId: string; number: string; jumlah: number }>("mv_sj_handover", { p_sj: ids, p_finance_name: str(fd, "nama"), p_note: str(fd, "catatan") || null, p_photo: str(fd, "foto") || null });
  segar();
  if (error || !data) go(back, "e", error ?? "SJ belum bisa diserahkan.");
  go(`/app/mv/tanda-terima/${data!.receiptId}`, "ok", `${data!.jumlah} SJ diserahkan ke Finance. Nomor tanda terima ${data!.number}.`);
}

/* ---------- Manifest udara ---------- */
export async function terimaManifestUdara(fd: FormData) {
  const back = balik(fd, "/app/mv/udara");
  const { error } = await staffRpc("mv_air_accept", { p_id: uuid(str(fd, "id")) });
  segar();
  if (error) go(back, "e", error);
  go(back, "ok", "Manifest udara diterima.");
}

/* ---------- Link vendor (tanpa akun) ---------- */
export async function buatLinkVendor(fd: FormData) {
  const back = balik(fd, "/app/mv/alokasi");
  const { error } = await staffRpc("mv_vendor_link_create", { p_alloc: uuid(str(fd, "alloc")), p_days: Number(str(fd, "hari")) || 7 });
  segar();
  if (error) go(back, "e", error);
  go(back, "ok", "Link vendor dibuat. Salin atau kirim lewat WhatsApp.");
}
export async function cabutLinkVendor(fd: FormData) {
  const back = balik(fd, "/app/mv/alokasi");
  const { error } = await staffRpc("mv_vendor_link_revoke", { p_alloc: uuid(str(fd, "alloc")) });
  segar();
  if (error) go(back, "e", error);
  go(back, "ok", "Link vendor dicabut. Link lama tidak bisa dipakai lagi.");
}
export async function tandaiBacaVendor(fd: FormData) {
  const back = balik(fd, "/app/mv/kiriman");
  const { error } = await staffRpc("mv_vendor_mark_read", { p_id: uuid(str(fd, "id")) });
  segar();
  if (error) go(back, "e", error);
  redirect(back);
}

/** MV memotret lembar BAST bertanda tangan penerima (barang yang dibawa vendor mitra). Foto sudah dikecilkan di peramban. */
export async function unggahLembarMv(fd: FormData) {
  const back = balik(fd, "/app/mv/mitra");
  const foto = String(fd.get("foto") ?? "");
  if (!foto) go(back, "e", "Pilih atau ambil foto lembarnya dulu.");
  const { error } = await staffRpc("pod_lembar_simpan", { p_id: uuid(str(fd, "id")), p_foto: foto });
  segar();
  if (error) go(back, "e", error);
  go(back, "ok", "Foto lembar BAST bertanda tangan tersimpan.");
}

/* ---------- Serah surat jalan ke vendor mitra ---------- */
export async function serahSjVendor(fd: FormData) {
  const back = balik(fd, "/app/mv/mitra");
  const { error } = await staffRpc("mv_sj_serah", { p_alloc: uuid(str(fd, "alloc")), p_ke: str(fd, "ke") });
  segar();
  if (error) go(back, "e", error);
  go(back, "ok", "Surat jalan tercatat sudah diserahkan ke vendor. Pantau sampai surat jalan kembali.");
}

/* ---------- Kota tanpa cabang: vendor mengambil di pelabuhan ---------- */
const PELABUHAN = "/app/mv/pelabuhan";
export async function vendorAmbil(fd: FormData) {
  const ids = fd.getAll("resi").map((x) => uuid(String(x))).filter(Boolean);
  const { error } = await staffRpc("mv_pelabuhan_ambil", { p_shipments: ids, p_vendor_name: str(fd, "vendor") || null });
  segar(); revalidatePath("/app", "layout");
  if (error) go(PELABUHAN, "e", error);
  go(PELABUHAN, "ok", "Dicatat: vendor sudah mengambil barang di pelabuhan.");
}
export async function kabarVendor(fd: FormData) {
  const { error } = await staffRpc("mv_pelabuhan_kabar", { p_shipment: uuid(str(fd, "shipment")), p_lokasi: str(fd, "lokasi"), p_catatan: str(fd, "catatan") || null });
  segar();
  if (error) go(PELABUHAN, "e", error);
  go(PELABUHAN, "ok", "Kabar perjalanan tersimpan dan tampil di lacak pelanggan.");
}
