import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CAN_PRINT_LABEL, MASUK_LABEL, MODA_LABEL, parseResi, type AnyStatus } from "@kamil/core";
import LabelStudio, { type LabelData } from "@/components/LabelStudio";
import { barcodeSvg, qrSvg } from "@/lib/barcode";
import { getMe, staffRpc } from "@/lib/supabase/server";
import { abs } from "@/lib/site";
import Icon from "@/components/Icon";
import { labelSkema, labelMuatan, labelKontainer } from "@/lib/logistik";
import { topengNama, topengHp } from "@/lib/topeng";
import { DASAR_LABEL, TIPE_LABEL, type Tagihan } from "@/lib/tagihan";
import BackLink from "@/components/BackLink";

export const metadata: Metadata = { title: "Cetak Label Resi" };
export const dynamic = "force-dynamic";

type D = {
  id: string; resiNo: string; status: AnyStatus; pickupType: "PICKUP" | "DROPOFF"; mode: "LAUT" | "DARAT" | "UDARA";
  origin: { code: string; city: string; name: string }; dest: { code: string; city: string; name: string };
  senderName: string; senderPhone: string | null; receiverName: string; receiverPhone: string | null; receiverAddress: string | null; details?: { contents: string | null; fragile: boolean; extra?: { skema?: string; muatan?: string; kontainer?: string; tipePelanggan?: string; tagihan?: Tagihan; biayaLain?: { ket: string; jumlah: number }[] } } | null; manifest?: { code: string } | null; area?: { district: string; regency: string; province: string; village: string } | null;
  segment: string; company: string | null;
  items: { barcode: string; weightKg: number | null; lCm?: number | null; wCm?: number | null; hCm?: number | null }[];
};

const HALAMAN = 200;
export default async function Cetak({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ dari?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const me = (await getMe()).data;
  if (!me || !CAN_PRINT_LABEL.includes(me.role)) redirect(`/app/resi/${id}?e=${encodeURIComponent("Label resi hanya dicetak oleh Kasir di gudang atau gerai.")}`);
  const r = await staffRpc<D>("staff_get_shipment", { p_id: id });
  if (r.error || !r.data) return <main className="wrap section stack"><BackLink href="/app" /><div className="err">{r.error ?? "Resi tidak ditemukan."}</div></main>;
  const s = r.data, p = parseResi(s.resiNo);
  const tgl = p ? `${String(p.tanggal.dd).padStart(2, "0")}/${String(p.tanggal.mm).padStart(2, "0")}/20${String(p.tanggal.yy).padStart(2, "0")}${p.jam ? ` ${String(p.jam.hh).padStart(2, "0")}.${String(p.jam.mi).padStart(2, "0")} WITA` : ""}` : "";
  const labelPelanggan = (tipe: string | undefined, segment: string, company: string | null) => {
    const t = tipe ?? (segment === "B2B" ? "KORPORAT" : "BIASA");
    const nama = (company ?? "").trim();
    if (t === "MITRA") return nama ? `MITRA · ${nama}` : "MITRA";
    if (t === "KORPORAT") return nama ? `KORPORAT · ${nama}` : "KORPORAT";
    return "RETAIL";
  };
  const base = {
    resi: s.resiNo, asal: s.origin.code, tujuan: s.dest.code, kotaAsal: s.origin.city, kotaTujuan: s.dest.city,
    moda: MODA_LABEL[s.mode].toUpperCase(), modaKode: s.mode, masuk: s.pickupType, masukLabel: MASUK_LABEL[s.pickupType],
    // Privasi wajib: semua data pelanggan di resi cetak ditutup bintang. Alamat jalan tidak dicetak, hanya wilayah.
    penerima: topengNama(s.receiverName), hpPenerima: s.receiverPhone ? topengHp(s.receiverPhone) : null, alamat: s.area ? `${s.area.district}, ${s.area.regency}, ${s.area.province}` : null, pengirim: topengNama(s.senderName), hpPengirim: s.senderPhone ? topengHp(s.senderPhone) : null,
    tanggal: tgl, korporat: s.segment === "B2B" ? s.company : null, pelanggan: labelPelanggan(s.details?.extra?.tipePelanggan, s.segment, s.company), lacak: abs("/lacak"), isi: s.details?.contents ?? null, rapuh: !!s.details?.fragile,
  };
  const total = s.items.length;
  const layanan = [s.details?.extra?.skema && labelSkema(s.details.extra.skema).split(" · ")[0], s.details?.extra?.muatan && labelMuatan(s.details.extra.muatan).split(" · ")[0], s.details?.extra?.kontainer && labelKontainer(s.details.extra.kontainer)].filter(Boolean).join(" · ") || null;
  const adaUkuran = s.items.length > 0 && s.items.every((i) => i.lCm && i.wCm && i.hCm);
  const cbm = adaUkuran ? Math.round(s.items.reduce((a, i) => a + (Number(i.lCm) * Number(i.wCm) * Number(i.hCm)) / 1e6, 0) * 1000) / 1000 : null;
  const tg = s.details?.extra?.tagihan;
  const biayaLain = (s.details?.extra?.biayaLain ?? []).reduce((a, b) => a + (Number(b.jumlah) || 0), 0);
  const tagihan = tg ? { tipe: TIPE_LABEL[s.details?.extra?.tipePelanggan ?? "BIASA"] ?? "Biasa", dasar: DASAR_LABEL[tg.dasar] ?? tg.dasar, rumus: `${tg.qty.toLocaleString("id-ID", { maximumFractionDigits: 3 })} ${tg.satuan === "M3" ? "m³" : "kg"} × Rp${tg.tarif.toLocaleString("id-ID")}`, biayaLain, total: tg.ongkos + biayaLain } : null;
  const tambahan = { manifest: s.manifest?.code ?? null, layanan, cbm, tagihan };
  const besar = total > HALAMAN;
  const dari = Math.min(Math.max(1, Math.floor(Number(sp.dari)) || 1), Math.max(1, total));
  const labels: LabelData[] = [
    { ...base, ...tambahan, kode: s.resiNo, jenis: "induk", item: null, total, berat: s.items.every((i) => i.weightKg != null) ? s.items.reduce((a, i) => a + Number(i.weightKg), 0) : null, beratTotal: s.items.every((i) => i.weightKg != null) ? Math.round(s.items.reduce((a, i) => a + Number(i.weightKg), 0) * 100) / 100 : null, bar: barcodeSvg(s.resiNo), qr: qrSvg(s.resiNo) },
    ...s.items.slice(dari - 1, dari - 1 + HALAMAN).map((it, k): LabelData => { const i = dari - 1 + k; return ({ ...base, ...tambahan, kode: it.barcode, jenis: "barang", item: i + 1, total, berat: it.weightKg != null ? Number(it.weightKg) : null, bar: barcodeSvg(it.barcode), qr: qrSvg(it.barcode) }); }),
  ];
  return (
    <main className="wrap section stack cetakpage">
      <BackLink href={`/app/resi/${id}`} ke="detail resi" />
      {besar && (
        <nav className="card" aria-label="Rentang koli" style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
          <b>Resi besar ({total} koli).</b> <span className="muted">Cetak Resi induk (1 label) untuk seluruh muatan, atau cetak koli per rentang agar printer tidak macet:</span>
          {Array.from({ length: Math.ceil(total / HALAMAN) }, (_, k) => k * HALAMAN + 1).map((a) => (
            <a key={a} className={`kchip ${a === dari ? "on" : ""}`} href={`?dari=${a}`}>{a}–{Math.min(a + HALAMAN - 1, total)}</a>
          ))}
        </nav>
      )}
      <LabelStudio labels={labels} resiId={s.id} jenisAwal={besar ? "induk" : undefined} />
    </main>
  );
}
