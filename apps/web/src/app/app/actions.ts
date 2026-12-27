"use server";
import { hitungTagihan, TIPE_SAH } from "@/lib/tagihan";
import { skemaSah, muatanSah, kontainerSah } from "@/lib/logistik";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabaseServer, staffRpc } from "@/lib/supabase/server";
import { normalizePhone } from "@kamil/core";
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
  const sumber = String(fd.get("sumber") ?? ""), mkt = String(fd.get("marketing") ?? "");
  if (!["OWNER", "MARKETING", "LANGSUNG"].includes(sumber)) redirect(`/app/baru?e=${encodeURIComponent("Pilih sumber pelanggan: Dari Owner, Marketing, atau Datang langsung.")}`);
  if (sumber === "MARKETING" && !/^[0-9a-f-]{36}$/i.test(mkt)) redirect(`/app/baru?e=${encodeURIComponent("Pilih nama marketing yang menangani pelanggan.")}`);
  const hpS = normalizePhone(String(fd.get("hp_pengirim") ?? "")), hpP = normalizePhone(String(fd.get("hp_penerima") ?? ""));
  if (!hpS.ok) redirect(`/app/baru?e=${encodeURIComponent("Pengirim: " + hpS.error)}`);
  if (!hpP.ok) redirect(`/app/baru?e=${encodeURIComponent("Penerima: " + hpP.error)}`);
  let area: unknown = null;
  try { area = JSON.parse(String(fd.get("area") ?? "")); } catch { area = null; }
  if (!area || typeof area !== "object") redirect(`/app/baru?e=${encodeURIComponent("Pilih alamat tujuan sampai kelurahan atau desa (provinsi, kabupaten atau kota, kecamatan, kelurahan atau desa).")}`);
  if (!TIPE_SAH.includes(String(fd.get("tipePelanggan") ?? ""))) redirect(`/app/baru?e=${encodeURIComponent("Pilih jenis pelanggan: Retail, Korporat, atau Mitra.")}`);
  const kd = (k: string) => String(fd.get(`kd_${k}`) ?? "").trim().slice(0, 80);
  const kategori = ["KENDARAAN", "ALAT_BERAT"].includes(String(fd.get("kategori"))) ? String(fd.get("kategori")) : "UMUM";
  // Tagihan perkiraan dihitung ulang di server dari isian Kasir; angka dari layar tidak dipercaya.
  const nf = (k: string) => Number(String(fd.get(k) ?? "").replace(",", ".")) || 0;
  const tg = hitungTagihan({ dasar: String(fd.get("tgDasar") ?? ""), moda: String(fd.get("moda") ?? "LAUT"), beratKg: nf("tgBerat"), p: nf("tgP"), l: nf("tgL"), t: nf("tgT"), m3Total: nf("tgM3"), koli: nf("jumlah") || 1, tarif: nf("tgTarif") });
  const tagihanResi = tg ? { dasar: tg.dasar, satuan: tg.satuan, qty: tg.qty, tarif: tg.tarif, ongkos: tg.ongkos } : null;
  const kendaraan = kategori === "UMUM" ? {} : { kategori, ...Object.fromEntries(["jenis", "merek", "nopol", "rangka", "mesin", "stnk", "bpkb", "catatan"].map((k) => [k, kd(k)]).filter(([, v]) => v)) };
  if (kategori !== "UMUM" && !kd("jenis")) redirect(`/app/baru?e=${encodeURIComponent(kategori === "ALAT_BERAT" ? "Isi jenis alat berat, misalnya excavator." : "Isi jenis kendaraan, misalnya motor.")}`);
  // Tambahan penawaran packing kayu (opsional): biaya masuk ke Biaya lain-lain, jenis dan keterangan masuk ke catatan kondisi barang.
  const pkYa = String(fd.get("packing") ?? "") === "YA";
  const pkJenis = pkYa ? String(fd.get("packing_jenis") ?? "").trim().slice(0, 60) : "", pkKet = pkYa ? String(fd.get("packing_ket") ?? "").trim().slice(0, 120) : "";
  const pkBiaya = pkYa ? Math.round(Number(String(fd.get("packing_biaya") ?? "").replace(/\D/g, "")) || 0) : 0;
  const packingBiaya = pkBiaya > 0 ? [{ ket: `Packing kayu${pkJenis ? ` (${pkJenis})` : ""}`.slice(0, 80), jumlah: pkBiaya }] : [];
  const catatanPacking = [pkJenis && `Jenis: ${pkJenis}`, pkKet].filter(Boolean).join(". ");
  const isiBarang = kategori === "UMUM" ? String(fd.get("isi") ?? "").trim() : [kd("jenis"), kd("merek")].filter(Boolean).join(" ");
  const { data, error } = await staffRpc<{ id: string }>("create_shipment_full", {
    p_dest_id: /^[0-9a-f-]{36}$/i.test(String(fd.get("tujuan") ?? "")) ? String(fd.get("tujuan")) : null,
    p_mode: ["LAUT", "UDARA", "DARAT"].includes(String(fd.get("moda"))) ? String(fd.get("moda")) : "LAUT",
    p_sender_name: String(fd.get("pengirim") ?? ""),
    p_sender_phone: hpS.ok ? hpS.wa : "",
    p_receiver_name: String(fd.get("penerima") ?? ""),
    p_receiver_phone: hpP.ok ? hpP.wa : "",
    p_receiver_address: String(fd.get("alamat") ?? ""),
    p_area: area,
    p_piece_count: Number(fd.get("jumlah") ?? 1) || 1,
    p_condition_note: [String(fd.get("catatan") ?? "").trim(), catatanPacking && `Packing kayu: ${catatanPacking}`].filter(Boolean).join(" | ") || null,
    p_client_ref: /^[0-9a-f-]{36}$/i.test(String(fd.get("ref") ?? "")) ? String(fd.get("ref")) : null,
    // Resi dicatat setelah barang ada (di depo atau gudang), jadi selalu tanpa penjemputan.
    p_pickup_type: "DROPOFF",
    p_company_id: fd.get("jenis") === "B2B" && /^[0-9a-f-]{36}$/i.test(String(fd.get("company") ?? "")) ? String(fd.get("company")) : null,
    p_vehicle: kategori !== "UMUM" ? kendaraan : null,
    p_details: {
      contents: isiBarang,
      declaredValue: String(fd.get("nilai") ?? "").replace(/\D/g, ""),
      packaging: kategori === "UMUM" ? String(fd.get("kemasan") ?? "").trim() : "",
      fragile: fd.get("rapuh") === "on",
      extra: {
        asuransi: fd.get("asuransi") === "ya" ? true : fd.get("asuransi") === "tidak" ? false : undefined,
        jenisKapal: String(fd.get("moda")) === "LAUT" ? (["KONTAINER", "CURAH"].includes(String(fd.get("jenis_kapal"))) ? String(fd.get("jenis_kapal")) : kategori === "UMUM" ? "KONTAINER" : "CURAH") : undefined,
        tipePelanggan: TIPE_SAH.includes(String(fd.get("tipePelanggan"))) ? String(fd.get("tipePelanggan")) : undefined,
        tagihan: tagihanResi ?? undefined,
        kodePt: String(fd.get("kodePt") ?? "").trim().slice(0, 40) || undefined, berbahaya: fd.get("berbahaya") === "true" ? true : undefined, skema: skemaSah(fd.get("skema")) ? String(fd.get("skema")) : undefined, muatan: muatanSah(fd.get("muatan")) ? String(fd.get("muatan")) : undefined, kontainer: muatanSah(fd.get("muatan")) && fd.get("muatan") === "FCL" && kontainerSah(fd.get("kontainer")) ? String(fd.get("kontainer")) : undefined,
        packingKayu: String(fd.get("packing") ?? ""), ketentuanVer: KETENTUAN_AKTIF, ketentuanSetuju: fd.get("setuju") === "on",
        caraBayar: String(fd.get("bayar") ?? ""), refPelanggan: String(fd.get("refpel") ?? "").trim(),
        ...(fd.get("sj") === "ya" ? { suratJalanKembali: true } : fd.get("sj") === "tidak" ? { suratJalanKembali: false } : {}),
        biayaLain: [...packingBiaya, ...fd.getAll("bl_ket").map((k, i) => ({ ket: String(k ?? "").trim().slice(0, 80), jumlah: Math.round(Number(String(fd.getAll("bl_jml")[i] ?? "").replace(/\D/g, "")) || 0) }))].map((b) => b).filter((b) => b.ket && b.jumlah > 0 && b.jumlah <= 1e9).slice(0, 8),
        rincian: kategori !== "UMUM" ? [] : fd.getAll("rin_nama").map((n, i) => ({ nama: String(n ?? "").trim(), qty: Number(fd.getAll("rin_qty")[i] ?? 0) || 0 })).filter((r) => r.nama || r.qty),
      },
    },
  });
  if (error || !data) redirect(`/app/baru?e=${encodeURIComponent(error ?? "Gagal membuat resi")}`);
  revalidatePath("/app");
  // FCL: berangkat langsung ke tujuan, tidak dibelokkan ke gudang hub.
  let galatFcl = "";
  if (String(fd.get("fcl") ?? "") === "1") { const f = await staffRpc("resi_set_fcl", { p_id: data.id }); if (f.error) galatFcl = `Resi sudah dibuat, tetapi pilihan FCL langsung belum tersimpan: ${f.error}`; }
  // Kendaraan dan alat berat: tagihan langsung per unit dari harga yang diisi Kasir (tanpa timbang dan ukuran).
  let galatUnit = "";
  if (kategori !== "UMUM") {
    const hargaUnit = Math.round(Number(String(fd.get("harga_unit") ?? "").replace(/\D/g, "")) || 0);
    const lain = fd.getAll("bl_ket").map((k, i) => ({ label: String(k ?? "").trim().slice(0, 80), amount: Math.round(Number(String(fd.getAll("bl_jml")[i] ?? "").replace(/\D/g, "")) || 0) })).concat(packingBiaya.map((b) => ({ label: b.ket, amount: b.jumlah }))).filter((b) => b.label.length >= 2 && b.amount > 0).slice(0, 10);
    const u = await staffRpc("resi_set_tagihan_unit", { p_id: data.id, p_harga: hargaUnit, p_lines: lain, p_ppn: String(fd.get("ppn_unit") ?? "") === "1" });
    if (u.error) galatUnit = `Resi sudah dibuat, tetapi tagihan per unit belum tersimpan: ${u.error} Isi lewat kartu "Tagih per unit" di halaman resi.`;
  }
  // Tanggal resi manual (barang menyusul): hanya diterapkan bila diisi dan bukan hari ini.
  const tgl = String(fd.get("tgl_resi") ?? "");
  let galatTgl = "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(tgl)) {
    const hari = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar" }).format(new Date());
    if (tgl !== hari) { const t = await staffRpc("resi_set_tanggal", { p_id: data.id, p_tanggal: tgl }); if (t.error) galatTgl = t.error; }
  }
  // Sumber pelanggan (wajib): Owner, Marketing (dengan nama), atau datang langsung.
  { const m = await staffRpc("resi_set_sumber", { p_id: data.id, p_sumber: sumber, p_marketing: sumber === "MARKETING" ? mkt : null }); if (m.error) galatTgl = galatTgl || m.error; }
  // Catatan driver: tandai sudah diproses dan tautkan ke resi baru.
  const drv = String(fd.get("drv") ?? "");
  if (/^[0-9a-f-]{36}$/i.test(drv)) { const g = await staffRpc("driver_intake_set", { p_id: drv, p_action: "RESI", p_shipment: data.id }); if (g.error) galatTgl = galatTgl || `Resi dibuat, tetapi belum tertaut ke catatan driver: ${g.error}`; revalidatePath("/app/dari-driver"); }
  // Barang dari depo: hubungkan catatan Admin depo dengan resi yang baru dibuat (jejaknya tercatat di catatan itu).
  const depo = String(fd.get("depo") ?? "");
  if (/^[0-9a-f-]{36}$/i.test(depo)) { const g = await staffRpc("depo_intake_set", { p_id: depo, p_action: "RESI", p_shipment: data.id, p_note: null }); if (g.error) galatTgl = galatTgl || `Resi dibuat, tetapi belum tertaut ke pesanan: ${g.error}. Tautkan manual lewat menu Barang dari depo.`; revalidatePath("/app/dari-depo"); }
  if (galatFcl) back(data.id, "e", galatFcl);
  if (galatUnit) back(data.id, "e", galatUnit);
  if (galatTgl) back(data.id, "e", /tertaut/.test(galatTgl) ? galatTgl : `Resi sudah dibuat, tetapi tanggalnya belum bisa diubah: ${galatTgl}`);
  back(data.id, "ok", "Resi sudah dibuat. Berikan nomor resinya ke pengirim.");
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
