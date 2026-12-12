import type { Metadata } from "next";
import Link from "next/link";
import { LABEL_STATUS_LAMARAN, POSISI, STATUS_LAMARAN, posisiDari, pesanKePelamar, type StatusLamaran } from "@kamil/core";
import LamaranKartu, { type Lamaran } from "@/components/LamaranKartu";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import Daftar from "@/components/Daftar";
import StatRow from "@/components/StatRow";
import BackLink from "@/components/BackLink";

export const metadata: Metadata = { title: "Lamaran Kerja" };

/** Posisi tim gudang: ditampilkan paling atas (prioritas pemilik). */
const GUDANG = ["staf-gudang", "admin-gudang"];
/** Posisi sales: urutan kedua. */
const SALES = ["admin-sales", "sales-b2b", "sales-retail", "sales-rekanan"];

export default async function Lamaran({ searchParams }: { searchParams: Promise<{ hal?: string; s?: string; p?: string }> }) {
  await requireRole(["SUPER_ADMIN", "HRD"]);
  const sp = await searchParams;
  const status = STATUS_LAMARAN.find((x) => x === sp.s), posisi = POSISI.find((x) => x.slug === sp.p)?.slug;
  const hanyaGudang = sp.p === "gudang", hanyaSales = sp.p === "sales";
  const q = await staffRpc<{ counts: Record<string, number>; items: Lamaran[] }>("staff_applications", { p_status: status ?? null, p_position: posisi ?? null });
  const semua = q.data?.items ?? [];
  const gudang = semua.filter((a) => GUDANG.includes(a.position));
  const gudangBaru = gudang.filter((a) => a.status === "BARU").length;
  // Tim gudang selalu di atas; urutan asli (terbaru) dipertahankan di dalam tiap kelompok.
  const sales = semua.filter((a) => SALES.includes(a.position));
  const salesBaru = sales.filter((a) => a.status === "BARU").length;
  const lain = semua.filter((a) => !GUDANG.includes(a.position) && !SALES.includes(a.position));
  const urut = hanyaGudang ? gudang : hanyaSales ? sales : [...gudang, ...sales, ...lain];
  const total = Object.values(q.data?.counts ?? {}).reduce((a, b) => a + b, 0);
  const ringkas = (await staffRpc<{ counts: Record<string, number>; last7: number; hiredMonth: number; avgResponseHours: number | null; needsAction: unknown[] }>("hrd_dashboard")).data;
  const pilihan = hanyaGudang ? "gudang" : hanyaSales ? "sales" : posisi;
  const href = (s?: string, p?: string) => `/app/lamaran${s || p ? "?" : ""}${[s && `s=${s}`, p && `p=${p}`].filter(Boolean).join("&")}`;
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <h1>Rekrutmen</h1>
      {ringkas && <StatRow items={[
        { ikon: "users", n: ringkas.counts.BARU ?? 0, label: "Lamaran baru", warm: (ringkas.counts.BARU ?? 0) > 0 },
        { ikon: "clock", n: ringkas.needsAction.length, label: "Perlu dihubungi", warm: ringkas.needsAction.length > 0 },
        { ikon: "chart", n: ringkas.last7, label: "Masuk 7 hari" },
        { ikon: "check", n: ringkas.hiredMonth, label: "Diterima bulan ini", sub: ringkas.avgResponseHours != null ? `Respon rata-rata ${ringkas.avgResponseHours} jam` : undefined },
      ]} />}
      <p className="muted" style={{ marginTop: -6 }}>Pelamar dari halaman <Link href="/karir">/karir</Link>. Ketuk Chat untuk menghubungi, pesan sudah terisi. CV hanya bisa dibuka di sini.</p>
      {q.error && <div className="err">{q.error}</div>}
      <div style={{ display: "grid", gap: 8 }}>
      <Link href={hanyaGudang ? href(status) : href(status, "gudang")} className={`homebadge ${gudangBaru > 0 ? "perlu" : ""}`} style={{ display: "block" }}>
        <b>Prioritas: Tim Gudang</b>
        <small>{gudang.length} pelamar (Staf Gudang dan Admin Gudang){gudangBaru > 0 ? `, ${gudangBaru} baru perlu dihubungi` : ""}. {hanyaGudang ? "Ketuk untuk tampilkan semua posisi." : "Ketuk untuk hanya tampilkan tim gudang."}</small>
      </Link>
      <Link href={hanyaSales ? href(status) : href(status, "sales")} className={`homebadge ${salesBaru > 0 ? "perlu" : ""}`} style={{ display: "block" }}>
        <b>Prioritas: Sales</b>
        <small>{sales.length} pelamar sales{salesBaru > 0 ? `, ${salesBaru} baru perlu dihubungi` : ""}. {hanyaSales ? "Ketuk untuk tampilkan semua posisi." : "Ketuk untuk hanya tampilkan sales."}</small>
      </Link>
      </div>
      <div className="fchips" role="tablist" aria-label="Status">
        <Link href={href(undefined, pilihan)} className={`fchip ${!status ? "on" : ""}`}>Semua <b>{total}</b></Link>
        {STATUS_LAMARAN.map((st) => <Link key={st} href={href(st, pilihan)} className={`fchip ${status === st ? "on" : ""}`}>{LABEL_STATUS_LAMARAN[st]}{q.data?.counts?.[st] ? <b>{q.data.counts[st]}</b> : null}</Link>)}
      </div>
      <p style={{ margin: 0 }}><Link href="/app/rekrutmen">Atur lowongan dan grafik</Link> · <a href="/app/ekspor/lamaran">Unduh Excel (CSV)</a></p>
      <form method="get" action="/app/lamaran" className="card" style={{ display: "flex", gap: 8 }}>
        {status && <input type="hidden" name="s" value={status} />}
        <select name="p" defaultValue={pilihan ?? ""} aria-label="Posisi" style={{ flex: "1 1 0", width: "auto", minWidth: 0 }}>
          <option value="">Semua posisi (gudang dan sales di atas)</option>
          <option value="gudang">Tim gudang saja</option>
          <option value="sales">Sales saja</option>
          {POSISI.map((x) => <option key={x.slug} value={x.slug}>{x.judul}</option>)}
        </select>
        <button className="btn ghost" style={{ width: "auto", flex: "none", paddingInline: 18 }}>Tampilkan</button>
      </form>
      <div className="stagger fstack">
        <Daftar p={sp.hal} path="/app/lamaran" params={{ s: status, p: pilihan }} satuan="lamaran" items={urut.map((a) => <LamaranKartu key={a.id} a={a} prioritas={GUDANG.includes(a.position) ? "Tim gudang" : SALES.includes(a.position) ? "Sales" : ""} posisi={posisiDari(a.position)?.judul ?? a.position} pesan={pesanKePelamar(a.name, posisiDari(a.position)?.judul ?? a.position, a.code)} />)} />
        {urut.length === 0 && !q.error && <div className="card" style={{ textAlign: "center" }}><b>Belum ada lamaran</b><p className="muted" style={{ margin: "4px 0 0" }}>Bagikan tautan karir dari tombol di bawah.</p></div>}
      </div>
      <p className="hint">Tautan lowongan untuk dibagikan: <b>/karir</b></p>
    </main>
  );
}
export type { StatusLamaran };
