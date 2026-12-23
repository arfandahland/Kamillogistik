import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CAN_PRINT_LABEL } from "@kamil/core";
import LabelStudio from "@/components/LabelStudio";
import { labelsResi, type DetailResi } from "@/lib/labelResi";
import { getMe, staffRpc } from "@/lib/supabase/server";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";

export const metadata: Metadata = { title: "Cetak Label Resi" };
export const dynamic = "force-dynamic";


const HALAMAN = 200;
export default async function Cetak({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ dari?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const me = (await getMe()).data;
  if (!me || !CAN_PRINT_LABEL.includes(me.role)) redirect(`/app/resi/${id}?e=${encodeURIComponent("Label resi hanya dicetak oleh Kasir di gudang atau gerai.")}`);
  const r = await staffRpc<DetailResi>("staff_get_shipment", { p_id: id });
  if (r.error || !r.data) return <main className="wrap section stack"><BackLink href="/app" /><div className="err">{r.error ?? "Resi tidak ditemukan."}</div></main>;
  const s = r.data;
  const total = s.items.length;
  const besar = total > HALAMAN;
  const dari = Math.min(Math.max(1, Math.floor(Number(sp.dari)) || 1), Math.max(1, total));
  const labels = labelsResi(s, dari, HALAMAN);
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
      <p style={{ margin: 0 }}><Link className="btn ghost" href={`/app/resi/${id}/label-detail`}>Label rinci 150×100 mm (tanpa merek)</Link></p>
      <LabelStudio labels={labels} resiId={s.id} jenisAwal={besar ? "induk" : undefined} />
    </main>
  );
}
