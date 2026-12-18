import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CAN_PRINT_LABEL } from "@kamil/core";
import LabelStudio from "@/components/LabelStudio";
import PilihResiCetak from "@/components/PilihResiCetak";
import BackLink from "@/components/BackLink";
import { labelsResi, type DetailResi } from "@/lib/labelResi";
import { getMe, staffRpc } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Cetak Gabungan" };
export const dynamic = "force-dynamic";

const MAKS_RESI = 30, MAKS_KOLI = 1000;
type Row = { id: string; resiNo: string; senderName: string; receiverName: string; dest: string };

/** Cetak label beberapa resi sekaligus: pilih resi, lalu semua labelnya muncul dalam satu antrean cetak (lembar potong, 76×100, dst). */
export default async function CetakGabungan({ searchParams }: { searchParams: Promise<{ ids?: string | string[] }> }) {
  const sp = await searchParams;
  const me = (await getMe()).data;
  if (!me || !CAN_PRINT_LABEL.includes(me.role)) redirect(`/app?e=${encodeURIComponent("Label resi hanya dicetak oleh Kasir di gudang atau gerai.")}`);
  const ids = Array.from(new Set((Array.isArray(sp.ids) ? sp.ids : sp.ids ? sp.ids.split(",") : []).filter((x) => /^[0-9a-f-]{36}$/i.test(x)))).slice(0, MAKS_RESI);
  if (ids.length === 0) {
    const list = await staffRpc<Row[]>("staff_list_shipments", { p_q: null, p_limit: 100 });
    return (
      <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
        <BackLink href="/app/baru" ke="resi baru" />
        <h1>Cetak gabungan</h1>
        <p className="muted" style={{ marginTop: -6 }}>Pilih beberapa resi (sampai {MAKS_RESI}), lalu cetak semua labelnya sekaligus, misalnya dalam satu lembar potong.</p>
        {list.error && <div className="err" role="alert">{list.error}</div>}
        <PilihResiCetak resi={list.data ?? []} />
      </main>
    );
  }
  const hasil = await Promise.all(ids.map((id) => staffRpc<DetailResi>("staff_get_shipment", { p_id: id })));
  const ada = hasil.filter((h) => h.data).map((h) => h.data!);
  if (ada.length === 0) return <main className="wrap section stack"><BackLink href="/app/cetak-gabungan" /><div className="err">{hasil[0]?.error ?? "Resi tidak ditemukan."}</div></main>;
  const koli = ada.reduce((a, s) => a + s.items.length, 0);
  if (koli > MAKS_KOLI) return <main className="wrap section stack"><BackLink href="/app/cetak-gabungan" /><div className="err">Total {koli} koli terlalu banyak untuk satu antrean (maksimal {MAKS_KOLI}). Pilih lebih sedikit resi, atau cetak resi besar satu per satu per rentang 200 koli.</div></main>;
  const per = ada.map((s) => labelsResi(s, 1, MAKS_KOLI));
  const induks = per.map((l) => l[0]!);
  const labels = [induks[0]!, ...per.flatMap((l) => l.slice(1))];
  return (
    <main className="wrap section stack cetakpage">
      <BackLink href="/app/cetak-gabungan" ke="pilihan resi" />
      {ada.length < ids.length && <div className="err" role="alert">{ids.length - ada.length} resi tidak bisa dibuka dan dilewati.</div>}
      <LabelStudio labels={labels} induks={induks} resiId={ada[0]!.id} />
    </main>
  );
}
