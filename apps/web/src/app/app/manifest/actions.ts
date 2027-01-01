"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRpc } from "@/lib/supabase/server";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const waktu = (fd: FormData, k: string) => { const v = str(fd, k); if (!v) return null; const d = new Date(v + (v.length === 16 ? ":00+08:00" : "")); return Number.isNaN(d.getTime()) ? null : d.toISOString(); };
const back = (id: string, kind: "e" | "ok", msg: string): never => redirect(`/app/manifest/${id}?${kind}=${encodeURIComponent(msg)}`);
const hasil = async (id: string, fn: string, args: Record<string, unknown>, okMsg: string) => {
  const r = await staffRpc(fn, args);
  revalidatePath("/app/manifest"); revalidatePath(`/app/manifest/${id}`); revalidatePath("/app");
  if (r.error) back(id, "e", r.error);
  back(id, "ok", okMsg);
};

export async function buatManifest(fd: FormData) {
  const r = await staffRpc<{ id: string; code: string }>("manifest_create", {
    p_dest: str(fd, "tujuan"), p_mode: str(fd, "jalur") || "LAUT", p_container: str(fd, "kontainer") || null, p_carrier: str(fd, "pengangkut") || null,
    p_departure: waktu(fd, "berangkat"), p_eta: waktu(fd, "tiba"), p_note: str(fd, "catatan") || null,
  });
  if (r.error || !r.data) redirect(`/app/manifest/baru?e=${encodeURIComponent(r.error ?? "Gagal membuat manifest")}`);
  revalidatePath("/app/manifest");
  const j = str(fd, "jadwal");
  if (/^[0-9a-f-]{36}$/i.test(j) && str(fd, "jalur") !== "UDARA" && str(fd, "jalur") !== "DARAT") {
    const t = await staffRpc("manifest_set_jadwal", { p_manifest: r.data.id, p_schedule: j });
    if (t.error) back(r.data.id, "e", `Manifest ${r.data.code} dibuat, tetapi belum terikat ke jadwal: ${t.error}`);
  }
  back(r.data.id, "ok", `Manifest ${r.data.code} dibuat. Sekarang tambahkan resi yang akan dimuat.`);
}
export async function ubahManifest(fd: FormData) {
  const id = str(fd, "id");
  await hasil(id, "manifest_update", { p_id: id, p_container: str(fd, "kontainer") || null, p_carrier: str(fd, "pengangkut") || null, p_departure: waktu(fd, "berangkat"), p_eta: waktu(fd, "tiba"), p_note: str(fd, "catatan") || null }, "Data manifest disimpan.");
}
export async function bukaSegel(fd: FormData) {
  const id = str(fd, "id");
  await hasil(id, "manifest_unseal", { p_id: id }, "Segel dibuka. Manifest bisa diubah lagi: tambah atau keluarkan resi, lalu segel ulang.");
}
export async function hapusManifest(fd: FormData) {
  const id = str(fd, "id");
  const r = await staffRpc("manifest_cancel", { p_id: id });
  revalidatePath("/app/manifest"); revalidatePath("/app");
  if (r.error) back(id, "e", r.error);
  redirect(`/app/manifest?ok=${encodeURIComponent("Manifest kosong dihapus.")}`);
}
export async function tambahResiForm(fd: FormData) {
  const id = str(fd, "id");
  const jumlah = Number(str(fd, "jumlah")) || null;
  await hasil(id, "manifest_add", { p_id: id, p_code: str(fd, "kode"), p_qty: jumlah }, jumlah ? `${jumlah} koli ditambahkan ke manifest.` : "Resi ditambahkan ke manifest.");
}
export async function keluarkanResi(fd: FormData) {
  const id = str(fd, "id");
  await hasil(id, "manifest_remove", { p_id: id, p_shipment: str(fd, "resi") }, "Resi dikeluarkan dari manifest.");
}
export async function segelManifest(fd: FormData) {
  const id = str(fd, "id");
  await hasil(id, "manifest_seal", { p_id: id, p_seal: str(fd, "segel") }, "Manifest terikat dan sudah masuk daftar Siap berangkat Kepala Operasional. Semua resi tercatat sudah dimuat.");
}
export async function serahkanManifest(fd: FormData) {
  const id = str(fd, "id");
  await hasil(id, "manifest_handover_start", { p_id: id, p_to_user: str(fd, "ke") }, "Manifest diserahkan. Menunggu penerima menekan tombol terima.");
}
export async function terimaManifest(fd: FormData) {
  const id = str(fd, "id");
  await hasil(id, "manifest_handover_accept", { p_id: id }, "Manifest sudah Anda terima. Seluruh barang di dalamnya kini tanggung jawab Anda.");
}
export async function terimaPic(fd: FormData) {
  const id = str(fd, "id");
  await hasil(id, "pic_terima_manifest", { p_id: id, p_foto: str(fd, "foto") || null, p_catatan: str(fd, "catatan") || null }, "Manifest diterima. Sortir barang sesuai surat jalan, lalu tekan Berlayar.");
}
export async function sortirPic(fd: FormData) {
  const id = str(fd, "id");
  const kode = str(fd, "kode");
  if (!kode) return back(id, "e", "Pindai atau ketik kode resi atau barcode barang.");
  const r = await staffRpc<{ disortir?: number; total?: number; asing?: boolean; resi?: string | null; manifestLain?: string | null; perluHitung?: boolean; koli?: number; sudah?: number }>("pic_sortir_scan", { p_id: id, p_code: kode });
  revalidatePath(`/app/manifest/${id}`);
  if (r.error) back(id, "e", r.error);
  if (r.data?.perluHitung) redirect(`/app/manifest/${id}?hitung=${encodeURIComponent(r.data.resi ?? "")}&koli=${r.data.koli}&sudah=${r.data.sudah}`);
  if (r.data?.asing) back(id, "e", `PERINGATAN: ${r.data.resi ? `barang resi ${r.data.resi}` : "kode ini"} TIDAK ada di manifest ini${r.data.manifestLain ? ` (tercatat di manifest ${r.data.manifestLain})` : ""}. Barang tetap boleh diangkut; sudah dilaporkan ke Kepala Operasional dan Pemilik untuk ditindaklanjuti.`);
  back(id, "ok", `Tersortir ${r.data?.disortir ?? 0} dari ${r.data?.total ?? 0} barang.`);
}
export async function sortirPicHitung(fd: FormData) {
  const id = str(fd, "id");
  const r = await staffRpc<{ resi: string; jumlah: number; koli: number; disortir: number; total: number }>("pic_sortir_hitung", { p_id: id, p_resi: str(fd, "resi"), p_qty: Number(str(fd, "jumlah")) });
  revalidatePath(`/app/manifest/${id}`);
  if (r.error || !r.data) back(id, "e", r.error ?? "Gagal menyimpan hitungan.");
  const d = r.data!;
  back(id, "ok", `${d.resi}: ${d.jumlah} dari ${d.koli} koli tercatat${d.jumlah < d.koli ? `, masih kurang ${d.koli - d.jumlah}` : ""}. Tersortir ${d.disortir} dari ${d.total} barang.`);
}
export async function sortirPicSemua(fd: FormData) {
  const id = str(fd, "id");
  await hasil(id, "pic_sortir_semua", { p_id: id, p_alasan: str(fd, "alasan") }, "Semua barang tercatat sudah disortir sesuai surat jalan, beserta alasan Anda. Silakan tekan Berlayar.");
}
export async function kunciKontainer(fd: FormData) {
  const id = str(fd, "id");
  await hasil(id, "pic_kunci_kontainer", { p_id: id, p_kontainer: str(fd, "kontainer"), p_segel: str(fd, "segel"), p_foto: str(fd, "foto") || null }, "Kontainer dikunci. Nomor kontainer dan segel tercatat. Sekarang bisa menekan Berlayar.");
}
export async function pindahCurah(fd: FormData) {
  const id = str(fd, "id");
  await hasil(id, "pic_pindah_curah", { p_id: id, p_resi: str(fd, "resi"), p_alasan: str(fd, "alasan") || null, p_qty: Number(str(fd, "jumlah")) || null }, "Barang dipindah ke kapal curah dan kembali ke stok siap muat Kasir.");
}
export async function bukaKunciKontainer(fd: FormData) {
  const id = str(fd, "id");
  await hasil(id, "pic_buka_kunci", { p_id: id, p_alasan: str(fd, "alasan") }, "Kunci dibuka. Koreksi isi kontainer, lalu kunci ulang sebelum Berlayar.");
}
export async function berangkatManifest(fd: FormData) {
  const id = str(fd, "id");
  await hasil(id, "manifest_depart", { p_id: id, p_carrier: str(fd, "pengangkut") || null, p_departure: waktu(fd, "berangkat"), p_eta: waktu(fd, "tiba"), p_confirm: fd.get("lanjut") === "on" }, "Tercatat: manifest sudah berangkat. Pelanggan melihat perkiraan tibanya.");
}
export async function serahkanKurirSemua(fd: FormData) {
  const id = str(fd, "id");
  const r = await staffRpc<{ diserahkan: number; terkunci?: number }>("handover_bulk", { p_manifest: id, p_to_user: str(fd, "kurir") });
  revalidatePath(`/app/manifest/${id}`);
  if (r.error) back(id, "e", r.error);
  back(id, "ok", `${r.data?.diserahkan ?? ""} resi diserahkan ke driver. Driver tinggal menerima semuanya di menu Serah terima.${r.data?.terkunci ? ` ${r.data.terkunci} resi TIDAK diserahkan karena belum lunas.` : ""}`);
}
export async function tibaManifest(fd: FormData) {
  const id = str(fd, "id");
  await hasil(id, "manifest_arrive", { p_id: id }, "Tercatat: manifest sudah tiba di kota tujuan.");
}
export async function selesaiBongkar(fd: FormData) {
  const id = str(fd, "id");
  const r = await staffRpc<{ selisih: boolean; found: number; expected: number }>("manifest_finish_unload", { p_id: id, p_note: str(fd, "catatan") || null });
  revalidatePath("/app/manifest"); revalidatePath(`/app/manifest/${id}`); revalidatePath("/app");
  if (r.error) back(id, "e", r.error);
  back(id, "ok", r.data?.selisih ? `Pembongkaran selesai, tetapi ada selisih (${r.data.found} dari ${r.data.expected} barang). Kasus selisih dicatat untuk kepala gudang.` : "Pembongkaran selesai. Semua barang cocok dan sudah tercatat di gudang tujuan.");
}
export async function koliDitemukan(fd: FormData) {
  const id = str(fd, "id");
  const kode = fd.getAll("koli").map((x) => String(x)).filter(Boolean);
  if (kode.length === 0) back(id, "e", "Centang koli yang ditemukan.");
  await hasil(id, "manifest_koli_ditemukan", { p_case: str(fd, "kasus"), p_barcodes: kode, p_note: str(fd, "catatan") }, `${kode.length} koli ditandai sudah ditemukan.`);
}
export async function selesaikanSelisih(fd: FormData) {
  const id = str(fd, "mid");
  await hasil(id, "manifest_resolve_discrepancy", { p_case: str(fd, "kasus"), p_found: str(fd, "hasil") === "ditemukan", p_note: str(fd, "catatan") }, "Kasus selisih diselesaikan.");
}

/** Dipakai pemindai kamera di halaman manifest: tambah resi (saat mengisi) atau cocokkan barang (saat membongkar). */
export async function pindaiManifest(id: string, mode: "tambah" | "bongkar", kode: string, perKoli = false): Promise<{ ok: boolean; pesan: string; arah?: "LOKAL" | "TRANSIT"; kota?: string | null; tujuan?: string; resi?: string }> {
  const r = mode === "tambah"
    ? await staffRpc<{ resiNo: string; items: number; kg: number; sisa?: number; total?: number }>("manifest_add", { p_id: id, p_code: kode, p_per_koli: perKoli })
    : await staffRpc<{ scanned: number; expected: number; arah?: "LOKAL" | "TRANSIT"; kota?: string | null; tujuan?: string; resi?: string }>("manifest_scan_unload", { p_id: id, p_code: kode });
  if (r.error || !r.data) return { ok: false, pesan: r.error ?? "Gagal." };
  revalidatePath(`/app/manifest/${id}`);
  if (mode === "tambah") { const d = r.data as { resiNo: string; items: number; kg: number; sisa?: number; total?: number }; return { ok: true, pesan: `${d.resiNo} masuk (${d.items} barang, ${Number(d.kg).toLocaleString("id-ID")} kg)${d.sisa ? `, sisa ${d.sisa} dari ${d.total} koli belum dimuat` : ""}` }; }
  const d = r.data as { scanned: number; expected: number; arah?: "LOKAL" | "TRANSIT"; kota?: string | null; tujuan?: string; resi?: string };
  return { ok: true, pesan: `Cocok. ${d.scanned} dari ${d.expected} barang sudah dipindai.`, arah: d.arah, kota: d.kota, tujuan: d.tujuan, resi: d.resi };
}
/** Terima gudang: tetapkan berapa koli satu resi yang masuk gudang. */
export async function hitungGudang(id: string, resi: string, qty: number): Promise<{ ok: boolean; pesan: string }> {
  const r = await staffRpc<{ resi: string; jumlah: number; koli: number; scanned: number; expected: number }>("manifest_gudang_hitung", { p_id: id, p_resi: resi, p_qty: qty });
  if (r.error || !r.data) return { ok: false, pesan: r.error ?? "Gagal." };
  revalidatePath(`/app/manifest/${id}`);
  const d = r.data;
  return { ok: true, pesan: `${d.resi}: ${d.jumlah} dari ${d.koli} koli masuk gudang. ${d.scanned} dari ${d.expected} barang.` };
}
export type InfoBongkar = { resi: string; penerima: string | null; koli: number; turun: number; scanned: number; expected: number; kota: string | null; tujuan: string; arah: "LOKAL" | "TRANSIT" };
/** Balon bongkar: lihat resi dari label yang dipindai (qty kosong) atau tetapkan berapa koli yang benar-benar turun. */
export async function bongkarResi(id: string, kode: string, qty?: number): Promise<{ ok: true; d: InfoBongkar } | { ok: false; pesan: string }> {
  const r = await staffRpc<InfoBongkar>("manifest_unload_resi", { p_id: id, p_code: kode, p_qty: qty ?? null });
  if (r.error || !r.data) return { ok: false, pesan: r.error ?? "Gagal." };
  if (qty !== undefined) { revalidatePath(`/app/manifest/${id}`); revalidatePath("/app"); }
  return { ok: true, d: r.data };
}
export async function revisiEta(fd: FormData) {
  const id = str(fd, "id");
  await hasil(id, "manifest_revise_eta", { p_id: id, p_eta: waktu(fd, "tiba"), p_reason: str(fd, "alasan") }, "Perkiraan tiba diperbarui untuk semua resi di manifest ini.");
}
export async function isiVoyage(fd: FormData) {
  const id = str(fd, "id");
  await hasil(id, "manifest_voyage_set", { p_id: id, p_voyage: str(fd, "voyage") || null, p_load: str(fd, "muat") || null, p_unload: str(fd, "bongkar") || null }, "Data voyage dan pelabuhan disimpan.");
}

export async function isiModa(fd: FormData) {
  const id = str(fd, "id");
  const data: Record<string, string> = {};
  for (const k of ["sopir", "sopirHp", "segelBox", "hubTransit", "smu", "maskapai", "penerbangan", "xray", "berbahaya", "reroute"]) data[k] = str(fd, k);
  await hasil(id, "manifest_moda_set", { p_id: id, p_data: data }, "Data moda disimpan.");
}

export async function isiCurah(fd: FormData) {
  const id = str(fd, "id");
  const tonase = Number(str(fd, "tonase").replace(",", "."));
  await hasil(id, "manifest_curah_set", { p_id: id, p_kapal: str(fd, "kapal"), p_tonase: Number.isFinite(tonase) ? tonase : null }, "Tonase dan nama kapal tersimpan.");
}

/** Satu tombol: semua barang lengkap dan baik sesuai daftar manifest. Menandai semua diterima lalu menyelesaikan pembongkaran. */
export async function bongkarSemuaLengkap(fd: FormData) {
  const id = str(fd, "id");
  const a = await staffRpc<{ scanned: number }>("manifest_accept_all", { p_id: id, p_alasan: str(fd, "alasan") || null });
  if (a.error) { revalidatePath(`/app/manifest/${id}`); back(id, "e", a.error); }
  const f = await staffRpc<{ resiSelesai: number }>("manifest_finish_unload", { p_id: id, p_note: null });
  revalidatePath("/app/manifest"); revalidatePath(`/app/manifest/${id}`); revalidatePath("/app");
  if (f.error) back(id, "e", f.error);
  back(id, "ok", `Pembongkaran selesai: ${a.data?.scanned ?? ""} barang diterima lengkap sesuai manifest, ${f.data?.resiSelesai ?? ""} resi sudah tercatat di gudang.`);
}

export async function ikatJadwal(fd: FormData) {
  const id = str(fd, "id"), j = str(fd, "jadwal");
  await hasil(id, "manifest_set_jadwal", { p_manifest: id, p_schedule: /^[0-9a-f-]{36}$/i.test(j) ? j : null }, j ? "Manifest terikat ke jadwal kapal." : "Manifest dilepas dari jadwal kapal.");
}
const backJ = (kind: "e" | "ok", msg: string): never => redirect(`/app/manifest/jadwal?${kind}=${encodeURIComponent(msg)}`);
export async function simpanJadwal(fd: FormData) {
  const id = str(fd, "id");
  const r = await staffRpc("jadwal_kapal_save", {
    p_vessel: str(fd, "kapal"), p_voyage: str(fd, "voyage") || null, p_dest: str(fd, "tujuan"), p_etd: waktu(fd, "etd"), p_eta: waktu(fd, "eta"), p_closing: waktu(fd, "tutup"),
    p_port_load: str(fd, "muat") || null, p_port_unload: str(fd, "bongkar") || null, p_note: str(fd, "catatan") || null, p_id: id || null, p_origin: str(fd, "asal") || null,
  });
  revalidatePath("/app/manifest/jadwal"); revalidatePath("/jadwal");
  if (r.error) backJ("e", r.error);
  backJ("ok", id ? "Jadwal diperbarui. Manifest yang terikat ikut diperbarui." : "Jadwal kapal ditambahkan.");
}
export async function statusJadwal(fd: FormData) {
  const r = await staffRpc("jadwal_kapal_status", { p_id: str(fd, "id"), p_status: str(fd, "status") });
  revalidatePath("/app/manifest/jadwal"); revalidatePath("/jadwal");
  if (r.error) backJ("e", r.error);
  backJ("ok", "Status jadwal diperbarui.");
}

export async function buatManifestOtomatis(fd: FormData) {
  const r = await staffRpc<{ id: string; code: string; ditambah: number; dilewati: number; jumlahManifest?: number }>("manifest_otomatis", { p_dest: str(fd, "tujuan"), p_mode: str(fd, "jalur"),
    ...(fd.get("lewatHub") === "1" ? { p_lewat_hub: true } : {}) });
  revalidatePath("/app/manifest");
  if (r.error || !r.data) redirect(`/app/manifest?e=${encodeURIComponent(r.error ?? "Gagal membuat manifest")}`);
  const lewat = r.data.dilewati > 0 ? `, ${r.data.dilewati} resi dilewati (periksa kendalanya)` : "";
  const banyak = (r.data.jumlahManifest ?? 1) > 1 ? ` Resi dipisah ${r.data.jumlahManifest} manifest sesuai jenis kapal (kontainer dan curah); manifest lainnya ada di daftar.` : "";
  back(r.data.id, "ok", `Manifest ${r.data.code}: ${r.data.ditambah} resi sudah dimasukkan${lewat}.${banyak} Periksa muatan lalu segel.`);
}

export async function gudangTerimaManifest(fd: FormData) {
  const id = str(fd, "id");
  await hasil(id, "manifest_gudang_terima", { p_id: id, p_catatan: str(fd, "catatan") || null }, "Barang sudah diterima gudang. Tercatat atas nama Anda beserta waktunya.");
}
export async function setDriverTujuan(fd: FormData) {
  const id = str(fd, "id");
  const drv = str(fd, "driver");
  await hasil(id, "manifest_set_driver_tujuan", { p_id: id, p_driver: /^[0-9a-f-]{36}$/i.test(drv) ? drv : null }, "Driver pengantar tercatat.");
}
export async function setUkuranKontainer(fd: FormData) {
  const id = str(fd, "id");
  await hasil(id, "manifest_set_ukuran", { p_id: id, p_ukuran: str(fd, "ukuran") }, "Ukuran kontainer tersimpan.");
}

export async function tundaBelumTersortir(fd: FormData) {
  const id = str(fd, "id");
  const r = await staffRpc<{ resiDitunda: number; koliDitunda: number }>("pic_tunda_belum_tersortir", { p_id: id, p_alasan: str(fd, "alasan") });
  revalidatePath("/app/manifest"); revalidatePath(`/app/manifest/${id}`); revalidatePath("/app");
  if (r.error) back(id, "e", r.error);
  back(id, "ok", `${r.data?.resiDitunda ?? 0} resi ditandai tertunda dan dilepas dari manifest. Kasir dan Owner melihatnya di daftar barang tertunda. Sisanya siap Berlayar.`);
}
/** Kepala Gudang tujuan memindai barang yang turun dari mobil (stok siap distribusi). */
export async function pindaiGudang(id: string, kode: string): Promise<{ ok: boolean; pesan: string }> {
  const r = await staffRpc<{ scanned: number; expected: number }>("manifest_gudang_scan", { p_id: id, p_code: kode });
  if (r.error || !r.data) return { ok: false, pesan: r.error ?? "Gagal." };
  revalidatePath(`/app/manifest/${id}`);
  return { ok: true, pesan: `Cocok. ${r.data.scanned} dari ${r.data.expected} barang sudah terpindai di gudang.` };
}

/** Driver: barang untuk kota tanpa cabang sudah dimuat ke kapal; tugas Driver selesai. */
export async function muatKapal(fd: FormData) {
  const r = await staffRpc("driver_muat_kapal", { p_manifest: str(fd, "manifest") });
  revalidatePath("/app", "layout");
  redirect(r.error ? `/app?e=${encodeURIComponent(r.error)}` : `/app?ok=${encodeURIComponent("Dicatat: barang sudah dimuat ke kapal. Tugas Anda selesai, selanjutnya diurus Divisi MV.")}`);
}

/** Divisi MV menutup manifest ke kota yang tidak punya petugas gudang. */
export async function tutupManifestMv(fd: FormData) {
  const id = str(fd, "id");
  await hasil(id, "mv_manifest_tutup", { p_id: id, p_note: str(fd, "catatan") || null }, "Manifest ditutup. Resi tercatat tiba; lanjutkan di menu Alokasi MV.");
}
