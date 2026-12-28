import { redirect } from "next/navigation";
import BatasData from "@/components/BatasData";
import { CAN_CREATE_ORDER, OWNER_VIEW, STATUS_GROUPS, type OwnerDashboard as OwnerData } from "@kamil/core";
import OwnerDashboard from "@/components/OwnerDashboard";
import RaporCabang, { type Rapor } from "@/components/RaporCabang";
import { KacabDash, type KacabData, type KacabOrang, type KacabTim, OwnerInsights, PenjualanOwnerKartu, type PenjualanOwner, KasirDash, SopirDash, DepoDash, type DepoData, type DepoDariOps, type OwnerInsight, type KasirData, type SopirData } from "@/components/PeranDashboard";
import HubDashboard, { type HubData } from "@/components/HubDashboard";
import Link from "next/link";
import Icon from "@/components/Icon";
import Pager from "@/components/Pager";
import { halamanDari } from "@/lib/halaman";
import DriverTugas, { type DriverTugasData, type ManifestSaya } from "@/components/DriverTugas";
import type { Tugas } from "@/components/TugasKartu";
import StaffHome, { TABS, type Pending, type Row } from "@/components/StaffHome";
import { staffRpc, getMe, getPending } from "@/lib/supabase/server";

/** Satu baris "Perlu ditindak" untuk semua hal yang menunggu petugas (kendala, barang dari depo). Tidak tampil bila kosong. */
function PerluTindak({ items }: { items: { n: number; t: string; href: string }[] }) {
  const ada = items.filter((i) => i.n > 0);
  if (!ada.length) return null;
  const total = ada.reduce((a, i) => a + i.n, 0);
  return <div className="wrap" style={{ paddingBottom: 0 }}><div className="homebadge perlu" role="status"><span className="n">{total}</span><span className="t"><b>Perlu ditindak</b><small>{ada.map((i, k) => <span key={i.href}>{k > 0 && " · "}<Link href={i.href} className="perlu-tautan">{i.n} {i.t}</Link></span>)}</small></span></div></div>;
}
const KendalaBadge = ({ n }: { n: number }) => <PerluTindak items={[{ n, t: "kendala pengiriman terbuka", href: "/app/kendala" }]} />;

export default async function Beranda({ searchParams }: { searchParams: Promise<{ s?: string; q?: string; hal?: string; a?: string; e?: string; ok?: string; t?: string; masuk?: string }> }) {
  const sp = await searchParams;
  const who = (await getMe()).data;
  if (who?.role === "HRD") redirect("/app/lamaran");
  if (who?.role === "KEPALA_OPS") redirect("/app/operasi");
  if (who?.role === "MITRA_POS" && sp.masuk) redirect("/app/baru?masuk=1");
  if (who?.role === "KONTEN") redirect("/app/konten");
  if (who?.role === "MARKETING") redirect("/app/marketing");
  if (who?.role === "FINANCE") redirect("/app/keuangan");
  if (who?.role === "MV" || who?.role === "MV_MASTER") redirect("/app/mv");
  if (who?.role === "KEPALA_CABANG") {
    const [k, h, kn, tm] = await Promise.all([staffRpc<KacabData>("kacab_dashboard", { p_days: 30 }), staffRpc<KacabOrang[]>("kacab_tim_hari_ini"), staffRpc<number>("issue_count"), staffRpc<KacabTim[]>("kacab_kinerja_tim")]);
    if (!k.data) return <main className="wrap"><div className="err" role="alert">{k.error ?? "Dashboard cabang belum tersedia."}</div></main>;
    return <><KendalaBadge n={Number(kn.data ?? 0)} /><KacabDash d={k.data} hadir={h.data ?? null} tim={tm.data ?? []} /></>;
  }
  if (OWNER_VIEW.includes(who?.role ?? "")) {
    const [o, ins, kn, po, rc] = await Promise.all([staffRpc<OwnerData>("owner_dashboard", { p_days: 30 }), staffRpc<OwnerInsight>("owner_insights"), staffRpc<number>("issue_count"), staffRpc<PenjualanOwner>("owner_penjualan_owner"), staffRpc<Rapor>("owner_rapor_cabang")]);
    return <><KendalaBadge n={Number(kn.data ?? 0)} /><OwnerDashboard initial={o.data} initialError={o.error} atas={rc.data ? <RaporCabang d={rc.data} /> : rc.error ? <div className="err" role="alert">{rc.error}</div> : null} sisip={<>{po.data ? <section className="hub stack" aria-label="Penjualan dari Owner"><PenjualanOwnerKartu d={po.data} /></section> : null}{ins.data ? <OwnerInsights d={ins.data} /> : null}</>} /></>;
  }
  if (who?.role === "DRIVER") {
    const [t, p, mf] = await Promise.all([staffRpc<DriverTugasData>("driver_tugas"), staffRpc<Tugas[]>("staff_my_pickups"), staffRpc<ManifestSaya[]>("driver_manifest_saya")]);
    return <>{t.data ? <DriverTugas d={t.data} pesanan={p.data ?? []} manifest={mf.data ?? []} galat={sp.e ?? t.error ?? p.error} ok={sp.ok} tab={["jemput", "gudang", "antar"].includes(sp.t ?? "") ? sp.t : "jemput"} hal={sp.hal} /> : <main className="wrap"><div className="err" role="alert">{t.error ?? "Tugas belum tersedia."}</div></main>}</>;
  }
  const peran = who?.role;
  const arahSel = ["MASUK", "DI_SINI", "KELUAR", "SELESAI"].includes(sp.a ?? "") ? (sp.a as string) : "";
  const tab = TABS.find((t) => t.k === sp.s)?.k ?? (arahSel ? "semua" : "aktif");
  const q = (sp.q ?? "").trim();
  const hasQueue = peran !== undefined && ["MITRA_POS", "CS_SALES"].includes(peran);
  // Semua panggilan database dijalankan bersamaan (satu putaran), bukan berurutan.
  const [me, list, pend, fq, hub, kas, kur, sop, kn, dep, dpi, srt, dop, thn] = await Promise.all([
    getMe(),
    staffRpc<Row[]>("staff_list_shipments", { p_q: q || null, p_limit: 300 }),
    getPending() as Promise<{ data: Pending[] | null; error: string | null }>,
    hasQueue ? staffRpc<{ count: number }>("followup_queue", { p_only_count: true }) : Promise.resolve(null),
    peran === "HUB_MANAGER" ? staffRpc<HubData>("hub_dashboard", {}) : Promise.resolve(null),
    peran === "MITRA_POS" ? staffRpc<KasirData>("kasir_dashboard") : Promise.resolve(null),
    Promise.resolve(null),
    peran === "CONTAINER_DRIVER" ? staffRpc<SopirData>("sopir_dashboard") : Promise.resolve(null),
    peran === "HUB_MANAGER" ? staffRpc<number>("issue_count") : Promise.resolve(null),
    peran === "DEPO" ? staffRpc<DepoData>("depo_dashboard") : Promise.resolve(null),
    peran === "MITRA_POS" ? staffRpc<{ counts: Record<string, number> }>("depo_intake_list", { p_status: "BARU" }) : Promise.resolve(null),
    peran === "HUB_MANAGER" ? staffRpc<unknown[]>("hub_sort_board") : Promise.resolve(null),
    peran === "DEPO" ? staffRpc<DepoDariOps[]>("pic_manifest_saya") : Promise.resolve(null),
    peran === "HUB_MANAGER" ? staffRpc<{ kuning: number; merah: number }>("sortir_tertahan") : Promise.resolve(null),
  ]);
  const dariDepo = Number(dpi?.data?.counts?.BARU ?? 0);
  const punyaDash = !!(hub?.data || kas?.data || sop?.data || dep?.data);
  const all = list.data ?? [];
  const aktif = (STATUS_GROUPS.aktif as readonly string[]);
  const rows = all.filter((r) => (tab === "semua" ? true : (STATUS_GROUPS[tab] as readonly string[]).includes(r.status)) && (!arahSel || r.posisi === arahSel));
  const pg = halamanDari(rows, sp.hal);
  const arahHref = (k: string) => `/app?${new URLSearchParams({ ...(k ? { a: k } : {}), ...(sp.s ? { s: sp.s } : {}), ...(q ? { q } : {}) })}`;
  return (
    <>
    <PerluTindak items={[{ n: peran === "HUB_MANAGER" ? 0 : Number(kn?.data ?? 0), t: "kendala pengiriman terbuka", href: "/app/kendala" }, { n: dariDepo, t: "barang dari depo menunggu resi (termasuk pesanan Sales)", href: "/app/dari-depo" }, { n: Number(thn?.data?.merah ?? 0), t: "resi tertahan di gudang 5 hari atau lebih", href: "/app/sortir" }, { n: Number(thn?.data?.kuning ?? 0), t: "resi tertahan 3 sampai 4 hari", href: "/app/sortir" }]} />
    {hub?.data && <div className="wrap hubwrap"><HubDashboard d={hub.data} kendala={Number(kn?.data ?? 0)} transit={(srt?.data ?? []).length} /></div>}
    {kas?.data && <KasirDash d={kas.data} />}{sop?.data && <SopirDash d={sop.data} />}{dep?.data && <DepoDash d={dep.data} dariOps={dop?.data ?? []} jenis={me.data?.depoJenis ?? null} />}
    {hub?.error && <div className="wrap"><div className="err">{hub.error}</div></div>}
    <StaffHome rows={pg.tampil} pager={<><BatasData n={all.length} batas={300} satuan="resi" /><Pager h={pg} path="/app" params={{ s: tab !== "aktif" ? tab : "", q, a: arahSel }} satuan="resi" /></>} pending={pend.data ?? []}
      stats={{ aktif: all.filter((r) => aktif.includes(r.status)).length, menunggu: (pend.data ?? []).length,
        selesai: all.filter((r) => r.status === "DELIVERED").length, dipegang: all.filter((r) => r.mine).length }}
      followup={fq?.data ? fq.data.count : null} tab={tab} q={q} canCreate={!!me.data && CAN_CREATE_ORDER.includes(me.data.role)} error={list.error} arah={{ semua: all, sel: arahSel, href: arahHref }} hubMode={punyaDash} hideStats={punyaDash || peran === "CS_SALES"} title={peran === "CS_SALES" ? "Resi cabang" : punyaDash ? "Daftar resi" : "Tugas hari ini"} hideList={peran === "CONTAINER_DRIVER" || peran === "HUB_MANAGER" || peran === "DEPO"} />
    </>
  );
}
