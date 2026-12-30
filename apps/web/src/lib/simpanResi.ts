import "server-only";
import { revalidatePath } from "next/cache";
import { normalizePhone, rapikanRincian } from "@kamil/core";
import { staffRpc } from "@/lib/supabase/server";
import { hitungTagihan, TIPE_SAH } from "@/lib/tagihan";
import { skemaSah, muatanSah, kontainerSah } from "@/lib/logistik";
import { KETENTUAN_AKTIF } from "@/lib/ketentuan";

export type HasilResi = { error: string; id?: undefined; peringatan?: undefined } | { id: string; peringatan: string; error?: undefined };

/** Inti pembuatan resi, dipakai formulir dan pengiriman ulang dari antrean tanpa sinyal (aman diulang: kunci `ref`). */
export async function simpanResi(fd: FormData): Promise<HasilResi> {
  const sumber = String(fd.get("sumber") ?? ""), mkt = String(fd.get("marketing") ?? "");
  if (!["OWNER", "MARKETING", "LANGSUNG"].includes(sumber)) return { error: "Pilih sumber pelanggan: Dari Owner, Marketing, atau Datang langsung." };
  if (sumber === "MARKETING" && !/^[0-9a-f-]{36}$/i.test(mkt)) return { error: "Pilih nama marketing yang menangani pelanggan." };
  const hpS = normalizePhone(String(fd.get("hp_pengirim") ?? "")), hpP = normalizePhone(String(fd.get("hp_penerima") ?? ""));
  if (!hpS.ok) return { error: "Pengirim: " + hpS.error };
  if (!hpP.ok) return { error: "Penerima: " + hpP.error };
  let area: unknown = null;
  try { area = JSON.parse(String(fd.get("area") ?? "")); } catch { area = null; }
  if (!area || typeof area !== "object") return { error: "Pilih alamat tujuan sampai kelurahan atau desa (provinsi, kabupaten atau kota, kecamatan, kelurahan atau desa)." };
  if (!TIPE_SAH.includes(String(fd.get("tipePelanggan") ?? ""))) return { error: "Pilih jenis pelanggan: Retail, Korporat, atau Mitra." };
  const kd = (k: string) => String(fd.get(`kd_${k}`) ?? "").trim().slice(0, 80);
  const kategori = ["KENDARAAN", "ALAT_BERAT"].includes(String(fd.get("kategori"))) ? String(fd.get("kategori")) : "UMUM";
  // Tagihan perkiraan dihitung ulang di server dari isian Kasir; angka dari layar tidak dipercaya.
  const nf = (k: string) => Number(String(fd.get(k) ?? "").replace(",", ".")) || 0;
  const tg = hitungTagihan({ dasar: String(fd.get("tgDasar") ?? ""), moda: String(fd.get("moda") ?? "LAUT"), beratKg: nf("tgBerat"), p: nf("tgP"), l: nf("tgL"), t: nf("tgT"), m3Total: nf("tgM3"), koli: nf("jumlah") || 1, tarif: nf("tgTarif") });
  const tagihanResi = tg ? { dasar: tg.dasar, satuan: tg.satuan, qty: tg.qty, tarif: tg.tarif, ongkos: tg.ongkos } : null;
  const kendaraan = kategori === "UMUM" ? {} : { kategori, ...Object.fromEntries(["jenis", "merek", "nopol", "rangka", "mesin", "stnk", "bpkb", "catatan"].map((k) => [k, kd(k)]).filter(([, v]) => v)) };
  if (kategori !== "UMUM" && !kd("jenis")) return { error: kategori === "ALAT_BERAT" ? "Isi jenis alat berat, misalnya excavator." : "Isi jenis kendaraan, misalnya motor." };
  // Tambahan penawaran packing kayu (opsional): biaya masuk ke Biaya lain-lain, jenis dan keterangan masuk ke catatan kondisi barang.
  const pkYa = String(fd.get("packing") ?? "") === "YA";
  const pkJenis = pkYa ? String(fd.get("packing_jenis") ?? "").trim().slice(0, 60) : "", pkKet = pkYa ? String(fd.get("packing_ket") ?? "").trim().slice(0, 120) : "";
  const pkBiaya = pkYa ? Math.round(Number(String(fd.get("packing_biaya") ?? "").replace(/\D/g, "")) || 0) : 0;
  const packingBiaya = pkBiaya > 0 ? [{ ket: `Packing kayu${pkJenis ? ` (${pkJenis})` : ""}`.slice(0, 80), jumlah: pkBiaya }] : [];
  const catatanPacking = [pkJenis && `Jenis: ${pkJenis}`, pkKet].filter(Boolean).join(". ");
  const isiBarang = kategori === "UMUM" ? String(fd.get("isi") ?? "").trim() : [kd("jenis"), kd("merek")].filter(Boolean).join(" ");
  const rin = rapikanRincian(kategori !== "UMUM" ? [] : fd.getAll("rin_nama").map((n, i) => ({ nama: String(n ?? ""), qty: Number(fd.getAll("rin_qty")[i] ?? 0) || 0 })), Number(fd.get("jumlah") ?? 1) || 1);
  if (rin.error !== undefined) return { error: rin.error };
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
        rincian: rin.rincian,
      },
    },
  });
  if (error || !data) return { error: error ?? "Gagal membuat resi" };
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
  const peringatan = galatFcl || galatUnit || (galatTgl ? (/tertaut/.test(galatTgl) ? galatTgl : `Resi sudah dibuat, tetapi tanggalnya belum bisa diubah: ${galatTgl}`) : "");
  return { id: data.id, peringatan };
}
