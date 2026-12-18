import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import BackLink from "@/components/BackLink";
import Pager from "@/components/Pager";
import { halamanDari } from "@/lib/halaman";
import { tanggalWaktu } from "@/lib/brand";

export const metadata: Metadata = { title: "Laporan shift gudang" };
export const dynamic = "force-dynamic";
type L = { id: string; cabang: string; tanggal: string; sumber: "MANUAL" | "OTOMATIS"; at: string; isi: { resiBaru: number; diterima: number; dimuat: number; terkirim: number; menungguProses: number } };

/** Laporan akhir shift tiap gudang: dikirim Kepala gudang atau direkam otomatis 23.30 Wita. */
export default async function LaporanShift({ searchParams }: { searchParams: Promise<{ hal?: string }> }) {
  await requireRole(["OWNER", "SUPER_ADMIN"]); const sp = await searchParams;
  const r = await staffRpc<L[]>("shift_laporan_daftar");
  const rows = r.data ?? [];
  const pg = halamanDari(rows, sp.hal);
  const tgl = (d: string) => new Date(`${d}T00:00:00+08:00`).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Makassar" });
  return (
    <main className="wrap section stack">
      <BackLink />
      <header className="pghead"><div><h1>Laporan shift gudang</h1><p className="muted">14 hari terakhir. Laporan masuk dari Kepala gudang, atau direkam otomatis tiap malam pukul 23.30 Wita.</p></div></header>
      {r.error && <div className="err" role="alert">{r.error}</div>}
      {rows.length === 0 && !r.error && <p className="muted">Belum ada laporan.</p>}
      <ul className="sekdaftar">
        {pg.tampil.map((x) => (
          <li key={x.id} className="sekitem">
            <div className="sekbaris"><b>{x.cabang}</b><span className={`pill ${x.sumber === "MANUAL" ? "go" : ""}`}>{x.sumber === "MANUAL" ? "Dikirim Kepala gudang" : "Otomatis"}</span></div>
            <p className="sekmeta">{tgl(x.tanggal)} · diperbarui {tanggalWaktu(x.at)}<br />
              Resi baru {x.isi.resiBaru} · Diterima {x.isi.diterima} · Dimuat {x.isi.dimuat} · Sampai {x.isi.terkirim} · Menunggu diproses {x.isi.menungguProses}</p>
          </li>))}
      </ul>
      <Pager h={pg} path="/app/laporan-shift" satuan="laporan" />
    </main>
  );
}
