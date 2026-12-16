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
import BackLink from "@/components/BackLink";

export const metadata: Metadata = { title: "Cetak Label Resi" };
export const dynamic = "force-dynamic";

type D = {
  id: string; resiNo: string; status: AnyStatus; pickupType: "PICKUP" | "DROPOFF"; mode: "LAUT" | "DARAT" | "UDARA";
  origin: { code: string; city: string; name: string }; dest: { code: string; city: string; name: string };
  senderName: string; senderPhone: string | null; receiverName: string; receiverPhone: string | null; receiverAddress: string | null; details?: { contents: string | null; fragile: boolean; extra?: { skema?: string; muatan?: string; kontainer?: string } } | null; manifest?: { code: string } | null; area?: { district: string; regency: string; province: string; village: string } | null;
  segment: string; company: string | null;
  items: { barcode: string; weightKg: number | null; lCm?: number | null; wCm?: number | null; hCm?: number | null }[];
};

export default async function Cetak({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = (await getMe()).data;
  if (!me || !CAN_PRINT_LABEL.includes(me.role)) redirect(`/app/resi/${id}?e=${encodeURIComponent("Label resi hanya dicetak oleh Kasir di gudang atau gerai.")}`);
  const r = await staffRpc<D>("staff_get_shipment", { p_id: id });
  if (r.error || !r.data) return <main className="wrap section stack"><BackLink href="/app" /><div className="err">{r.error ?? "Resi tidak ditemukan."}</div></main>;
  const s = r.data, p = parseResi(s.resiNo);
  const tgl = p ? `${String(p.tanggal.dd).padStart(2, "0")}/${String(p.tanggal.mm).padStart(2, "0")}/20${String(p.tanggal.yy).padStart(2, "0")}${p.jam ? ` ${String(p.jam.hh).padStart(2, "0")}.${String(p.jam.mi).padStart(2, "0")} WITA` : ""}` : "";
  const base = {
    resi: s.resiNo, asal: s.origin.code, tujuan: s.dest.code, kotaAsal: s.origin.city, kotaTujuan: s.dest.city,
    moda: MODA_LABEL[s.mode].toUpperCase(), modaKode: s.mode, masuk: s.pickupType, masukLabel: MASUK_LABEL[s.pickupType],
    penerima: s.receiverName, hpPenerima: s.receiverPhone, alamat: [s.receiverAddress, s.area ? `${s.area.village}, ${s.area.district}, ${s.area.regency}, ${s.area.province}` : null].filter(Boolean).join(", ") || null, pengirim: s.senderName, hpPengirim: s.senderPhone,
    tanggal: tgl, korporat: s.segment === "B2B" ? s.company : null, lacak: abs("/lacak"), isi: s.details?.contents ?? null, rapuh: !!s.details?.fragile,
  };
  const total = s.items.length;
  const layanan = [s.details?.extra?.skema && labelSkema(s.details.extra.skema).split(" · ")[0], s.details?.extra?.muatan && labelMuatan(s.details.extra.muatan).split(" · ")[0], s.details?.extra?.kontainer && labelKontainer(s.details.extra.kontainer)].filter(Boolean).join(" · ") || null;
  const adaUkuran = s.items.length > 0 && s.items.every((i) => i.lCm && i.wCm && i.hCm);
  const cbm = adaUkuran ? Math.round(s.items.reduce((a, i) => a + (Number(i.lCm) * Number(i.wCm) * Number(i.hCm)) / 1e6, 0) * 1000) / 1000 : null;
  const tambahan = { manifest: s.manifest?.code ?? null, layanan, cbm };
  const labels: LabelData[] = [
    { ...base, ...tambahan, kode: s.resiNo, jenis: "induk", item: null, total, berat: s.items.every((i) => i.weightKg != null) ? s.items.reduce((a, i) => a + Number(i.weightKg), 0) : null, beratTotal: s.items.every((i) => i.weightKg != null) ? Math.round(s.items.reduce((a, i) => a + Number(i.weightKg), 0) * 100) / 100 : null, bar: barcodeSvg(s.resiNo), qr: qrSvg(s.resiNo) },
    ...s.items.map((it, i): LabelData => ({ ...base, ...tambahan, kode: it.barcode, jenis: "barang", item: i + 1, total, berat: it.weightKg != null ? Number(it.weightKg) : null, bar: barcodeSvg(it.barcode), qr: qrSvg(it.barcode) })),
  ];
  return (
    <main className="wrap section stack cetakpage">
      <BackLink href={`/app/resi/${id}`} ke="detail resi" />
      <LabelStudio labels={labels} resiId={s.id} />
    </main>
  );
}
