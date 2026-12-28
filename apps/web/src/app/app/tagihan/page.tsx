import { teksJatuhTempo, teksPengingat, teksTagihPks, type Rekening } from "@/lib/tagih";
import BatasData from "@/components/BatasData";
import { waNumber } from "@/lib/publicRpc";
import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import { staffRpc } from "@/lib/supabase/server";
import { rupiah, tanggal } from "@/lib/brand";
import StatRow from "@/components/StatRow";
import { requireRole } from "@/lib/auth";
import Daftar from "@/components/Daftar";
import BackLink from "@/components/BackLink";
import UmurPiutang from "./UmurPiutang";

export const metadata: Metadata = { title: "Daftar Tagihan" };

type Row = { mitra?: string | null; pic?: string | null; hpPic?: string | null; sjNo?: string | null; senderPhone?: string | null; token?: string; id: string; invoiceNo: string; resiNo: string; customer: string; total: number; paid: number; outstanding: number; dueDate: string | null; billingRule?: string | null; tempoDays?: number | null; hardcopyAt?: string | null; status: string };
const TABS = [
  { k: "belum", t: "Belum dibayar" }, { k: "telat", t: "Lewat tempo" }, { k: "gagal", t: "Gagal bayar" }, { k: "lunas", t: "Lunas" }, { k: "semua", t: "Semua" },
] as const;
const LABEL: Record<string, { t: string; cls: string }> = {
  UNPAID: { t: "Belum dibayar", cls: "new" }, PARTIAL: { t: "Dibayar sebagian", cls: "part" }, OVERDUE: { t: "Lewat tempo", cls: "late" }, GAGAL_BAYAR: { t: "Gagal bayar", cls: "late" }, PAID: { t: "Lunas", cls: "done" },
};

export default async function Tagihan({ searchParams }: { searchParams: Promise<{ s?: string; q?: string; hal?: string; v?: string; hal2?: string }> }) {
  await requireRole(["SUPER_ADMIN","OWNER","FINANCE"]);
  const sp = await searchParams;
  const pilihan = <nav className="chips" aria-label="Tampilan"><Link className={`chip${sp.v === "umur" ? "" : " on"}`} href="/app/tagihan">Tagihan dan pembayaran</Link><Link className={`chip${sp.v === "umur" ? " on" : ""}`} href="/app/tagihan?v=umur">Umur piutang</Link></nav>;
  if (sp.v === "umur") return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Tagihan</h1><p className="muted">Sisa tagihan menurut lama lewat jatuh tempo. Pengingat WhatsApp disiapkan di halaman Pesan WhatsApp.</p></div></div>
      {pilihan}
      <UmurPiutang sp={sp} />
    </main>
  );
  const tab = TABS.find((t) => t.k === sp.s)?.k ?? "belum", q = (sp.q ?? "").trim();
  const [r, rek] = await Promise.all([staffRpc<Row[]>("staff_list_invoices", { p_q: q || null, p_limit: 200 }), staffRpc<Rekening[]>("finance_rekening")]);
  const all = r.data ?? [];
  const rows = all.filter((x) => tab === "semua" ? true : tab === "lunas" ? x.status === "PAID" : tab === "telat" ? x.status === "OVERDUE" : tab === "gagal" ? x.status === "GAGAL_BAYAR" : x.status !== "PAID");
  const open = rows.reduce((x, r2) => x + r2.outstanding, 0);
  const telat = all.filter((x) => x.status === "OVERDUE").length;
  const gagalN = all.filter((x) => x.status === "GAGAL_BAYAR").length;
  const belumN = all.filter((x) => x.status !== "PAID").length;
  const lunasN = all.filter((x) => x.status === "PAID").length;
  const totalBelum = all.filter((x) => x.status !== "PAID").reduce((x, r2) => x + r2.outstanding, 0);
  const tagihPks = (x: Row) => {
    const hp = waNumber(x.hpPic ?? null);
    if (!x.mitra || !hp || x.status === "PAID" || x.outstanding <= 0) return null;
    return `https://wa.me/${hp}?text=${encodeURIComponent(teksTagihPks({ mitra: x.mitra, pic: x.pic, invoiceNo: x.invoiceNo, resiNo: x.resiNo, sjNo: x.sjNo, outstanding: x.outstanding, dueDate: x.dueDate }, rupiah, rek.data ?? [], x.token ? `${process.env.SITE_URL ?? ""}/invoice/${x.token}` : undefined))}`;
  };
  const ingat = (x: Row) => {
    const hp = waNumber(x.senderPhone ?? null);
    if (!hp || x.status === "PAID" || x.outstanding <= 0 || !x.token) return null;
    return `https://wa.me/${hp}?text=${encodeURIComponent(teksPengingat({ ...x, sender: x.customer }, rupiah, `${process.env.SITE_URL ?? ""}/invoice/${x.token}`))}`;
  };
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Tagihan</h1><p className="muted">Pantau siapa yang belum membayar. Ketuk satu tagihan untuk mencatat pembayaran.</p></div></div>
      {pilihan}
      <StatRow items={[
        { ikon: "cash", n: rupiah(totalBelum), label: "Total belum dibayar", warm: totalBelum > 0 },
        { ikon: "file", n: belumN, label: "Tagihan terbuka", href: "/app/tagihan?s=belum" },
        { ikon: "alert", n: telat, label: "Lewat tempo", warm: telat > 0, href: "/app/tagihan?s=telat" },
        { ikon: "alert", n: gagalN, label: "Gagal bayar", warm: gagalN > 0, href: "/app/tagihan?s=gagal" },
        { ikon: "check", n: lunasN, label: "Sudah lunas", href: "/app/tagihan?s=lunas" },
      ]} />
      <div className="rtools">
        <form className="card searchcard"><Icon name="search" size={20} className="ico sicon" /><input name="q" defaultValue={q} placeholder="Cari nomor invoice, resi, atau nama" aria-label="Cari" /><input type="hidden" name="s" value={tab} /></form>
        <nav className="chips wrapc" aria-label="Saring">{TABS.map((t) => <Link key={t.k} className={`chip ${tab === t.k ? "on" : ""}`} href={`/app/tagihan?s=${t.k}${q ? `&q=${encodeURIComponent(q)}` : ""}`}>{t.t}</Link>)}</nav>
      </div>
      {tab !== "lunas" && rows.length > 0 && <p className="hint" style={{ margin: 0 }}>Menampilkan {rows.length} tagihan, sisa {rupiah(open)}.</p>}
      {r.error && <div className="err">{r.error}</div>}
      <BatasData n={rows.length} batas={200} satuan="tagihan" />
      <Daftar p={sp.hal} path="/app/tagihan" params={{ s: tab, q }} kelas="rlist stagger" satuan="tagihan" items={rows.map((x) => {
          const l = LABEL[x.status] ?? LABEL.UNPAID!;
          return (
            <div key={x.id} className="tagbaris">
            <Link href={`/app/tagihan/${x.id}`} className="card resi lift">
              <span className="ic"><Icon name="file" size={24} /></span>
              <span className="meta">
                <span className="toprow"><b className="no">{x.invoiceNo}</b><span className={`pill ${l.cls}`}>{l.t}</span></span>
                <small>{x.customer} · resi {x.resiNo}</small>
                <small>Jatuh tempo: {teksJatuhTempo(x)}</small>
                <small><b>{rupiah(x.outstanding)}</b>{x.paid > 0 ? ` sisa dari ${rupiah(x.total)}` : " belum dibayar"}</small>
              </span>
            </Link>
            {tagihPks(x) && <a className="btn green kecil" href={tagihPks(x)!} target="_blank" rel="noopener"><Icon name="chat" size={18} /> Tagih via WhatsApp</a>}
            {!x.mitra && ingat(x) && <a className="btn ghost kecil" href={ingat(x)!} target="_blank" rel="noopener"><Icon name="clock" size={18} /> Ingatkan lewat WhatsApp</a>}
            </div>
          );
        })} />
      <div>
        {!r.error && rows.length === 0 && <div className="card kosong"><span className="kic"><Icon name="check" size={28} /></span><b>{q ? "Tidak ada tagihan yang cocok." : tab === "lunas" ? "Belum ada tagihan lunas." : "Tidak ada tagihan di sini."}</b></div>}
      </div>
    </main>
  );
}
