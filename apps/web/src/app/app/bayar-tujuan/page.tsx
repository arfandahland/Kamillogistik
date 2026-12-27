import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { rupiah, tanggalWaktu } from "@/lib/brand";
import BackLink from "@/components/BackLink";
import Daftar from "@/components/Daftar";
import SubmitButton from "@/components/SubmitButton";
import StatRow from "@/components/StatRow";
import { tandaiSudahBayar } from "./actions";

export const metadata: Metadata = { title: "Bayar Tujuan" };
type Row = { id: string; resiNo: string; pengirim: string; penerima: string; asal: string; tujuan: string; status: string; bayarAsal: number; invoiceNo: string | null; invoiceTotal: number | null; sudahBayar: boolean; gateMetode: string | null; gateJumlah: number | null; gateRef: string | null; gateCatatan: string | null; gateAt: string | null; gateOleh: string | null; tiba: string | null };
const METODE: Record<string, string> = { TUNAI: "Tunai", TRANSFER: "Transfer", SUDAH_DI_ASAL: "Sudah dibayar di asal" };

export default async function BayarTujuan({ searchParams }: { searchParams: Promise<{ tab?: string; ok?: string; e?: string; hal?: string }> }) {
  const me = await requireRole(["MITRA_POS", "FINANCE_CABANG", "SUPER_ADMIN", "OWNER", "FINANCE"]);
  const sp = await searchParams;
  const tab = sp.tab === "sudah" ? "sudah" : "belum";
  const r = await staffRpc<{ belum: number; items: Row[] }>("bayar_tujuan_list", { p_tab: tab });
  const bisa = me.role === "MITRA_POS" || me.role === "FINANCE_CABANG" || me.role === "SUPER_ADMIN";
  const rows = r.data?.items ?? [];
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Bayar tujuan</h1>
        <p className="muted">Barang retail yang tiba di cabang tujuan terkunci sampai Anda menandainya Sudah Bayar. Anda hanya memvalidasi pembayaran, tidak menerbitkan invoice. Resi PKS tidak memakai gerbang ini. COD tidak tersedia.</p></div></div>
      <div className="banner">
        <b>Untuk apa halaman ini?</b> Untuk barang yang dibayar di kota tujuan. Terima uang dari penerima dulu, lalu tekan Sudah Bayar. Setelah itu barang boleh diserahkan.
      </div>
      <StatRow items={[{ ikon: "alert", n: r.data?.belum ?? 0, label: "Terkunci, belum bayar", sub: (r.data?.belum ?? 0) > 0 ? "Barang belum boleh diantar" : "Semua sudah dikonfirmasi", warm: (r.data?.belum ?? 0) > 0 }]} />
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {(sp.e || r.error) && <div className="err" role="alert">{sp.e ?? r.error}</div>}
      <div className="chips"><Link className={`chip${tab === "belum" ? " on" : ""}`} href="/app/bayar-tujuan">Belum bayar</Link><Link className={`chip${tab === "sudah" ? " on" : ""}`} href="/app/bayar-tujuan?tab=sudah">Sudah bayar</Link></div>
      {rows.length === 0 && <div className="card muted">{tab === "belum" ? "Tidak ada barang yang menunggu konfirmasi bayar." : "Belum ada resi yang ditandai Sudah Bayar."}</div>}
      <Daftar p={sp.hal} path="/app/bayar-tujuan" params={{ tab }} satuan="resi" kelas="stack" items={rows.map((c) => (
        <div key={c.id} className="card stack">
          <div className="row" style={{ justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
            <div><Link href={`/app/resi/${c.id}`}><b>{c.resiNo}</b></Link><div className="muted small">{c.asal} → {c.tujuan} · {c.pengirim} → {c.penerima}</div>
              {c.tiba && <div className="muted small">Tiba {tanggalWaktu(c.tiba)}</div>}</div>
            <div style={{ textAlign: "right" }}>
              {c.invoiceTotal != null && <b>{rupiah(c.invoiceTotal)}</b>}
              <div className="muted small">{c.invoiceNo ?? "Belum ada invoice"}</div>
              <span className={`pill ${c.sudahBayar ? "ok" : "bad"}`}>{c.sudahBayar ? "Sudah bayar" : "Belum bayar"}</span>
            </div>
          </div>
          {c.bayarAsal > 0 && <p className="muted small">Kasir asal sudah mencatat {rupiah(c.bayarAsal)} di loket.</p>}
          {c.sudahBayar && c.gateAt && <p className="muted small">{METODE[c.gateMetode ?? ""] ?? c.gateMetode}{c.gateJumlah ? ` ${rupiah(c.gateJumlah)}` : ""}{c.gateRef ? ` · ${c.gateRef}` : ""} · {c.gateOleh} · {tanggalWaktu(c.gateAt)}{c.gateCatatan ? ` · ${c.gateCatatan}` : ""}</p>}
          {bisa && !c.sudahBayar && (
            <form action={tandaiSudahBayar} className="stack">
              <input type="hidden" name="id" value={c.id} />
              <div className="rbrow dua">
                <div className="rbf"><label className="f" htmlFor={`m-${c.id}`}>Cara bayar</label>
                  <select id={`m-${c.id}`} name="metode" defaultValue={c.bayarAsal > 0 ? "SUDAH_DI_ASAL" : "TUNAI"}>{Object.entries(METODE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                <div className="rbf"><label className="f" htmlFor={`j-${c.id}`}>Uang diterima di sini (Rp)</label><input id={`j-${c.id}`} name="jumlah" inputMode="numeric" defaultValue={c.invoiceTotal && c.invoiceTotal > c.bayarAsal ? c.invoiceTotal - c.bayarAsal : ""} /></div>
              </div>
              <div className="rbrow dua">
                <div className="rbf"><label className="f" htmlFor={`r-${c.id}`}>Referensi transfer</label><input id={`r-${c.id}`} name="referensi" maxLength={120} placeholder="Nama pengirim atau nomor referensi" /></div>
                <div className="rbf"><label className="f" htmlFor={`c-${c.id}`}>Catatan</label><input id={`c-${c.id}`} name="catatan" maxLength={300} /></div>
              </div>
              <SubmitButton className="btn green">Tandai Sudah Bayar</SubmitButton>
            </form>
          )}
        </div>
      ))} />
    </main>
  );
}
