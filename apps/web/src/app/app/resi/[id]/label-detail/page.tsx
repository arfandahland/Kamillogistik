import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CAN_PRINT_LABEL } from "@kamil/core";
import LabelDetail from "@/components/LabelDetail";
import LabelDetailCetak from "@/components/LabelDetailCetak";
import { labelsResi, type DetailResi } from "@/lib/labelResi";
import { getMe, staffRpc } from "@/lib/supabase/server";
import BackLink from "@/components/BackLink";

export const metadata: Metadata = { title: "Label Rinci 150×100" };
export const dynamic = "force-dynamic";

export default async function LabelRinci({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = (await getMe()).data;
  if (!me || !CAN_PRINT_LABEL.includes(me.role)) redirect(`/app/resi/${id}?e=${encodeURIComponent("Label resi hanya dicetak oleh Kasir di gudang atau gerai.")}`);
  const r = await staffRpc<DetailResi>("staff_get_shipment", { p_id: id });
  if (r.error || !r.data) return <main className="wrap section stack"><BackLink href="/app" /><div className="err">{r.error ?? "Resi tidak ditemukan."}</div></main>;
  const s = r.data;
  const induk = labelsResi(s, 1, 1)[0]!;
  return (
    <main className="wrap section stack cetakpage">
      <BackLink href={`/app/resi/${id}/cetak`} ke="cetak label" />
      <div className="pghead"><div><h1>Label rinci 150 × 100 mm</h1><p className="muted">Satu label per resi: rute, kode, pihak, isi, ukuran dan volume tiap koli, serta berat tagih. Tanpa stempel dan merek Kamil.</p></div></div>
      <LabelDetailCetak><LabelDetail induk={induk} items={s.items} mode={s.mode} /></LabelDetailCetak>
    </main>
  );
}
