import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import BackLink from "@/components/BackLink";
import Daftar from "@/components/Daftar";
import Icon from "@/components/Icon";

export const metadata: Metadata = { title: "Stok Gudang" };

type Baris = { id: string; resiNo: string; receiver: string; tujuan: string; status: string; qc: string | null; qcAt: string | null; hariIni: boolean; gudang: string | null; manifest: string | null; koli: number; kg: number; cbm: number; grup: Grup; urut: number };
type Grup = "proses_saya" | "bermasalah" | "menunggu_ops" | "dalam_proses" | "selesai" | "tiba";
type Data = { hari: string; rows: Baris[]; gudang: { nama: string; koli: number; resi: number }[] };

const FILTER: { k: "semua" | Grup | "hari"; t: string; ket: string }[] = [
  { k: "semua", t: "Semua", ket: "Semua resi" },
  { k: "hari", t: "Dikerjakan hari ini", ket: "Selesai Anda proses hari ini" },
  { k: "proses_saya", t: "Perlu saya proses", ket: "Menunggu ditimbang, QC, dan ditempatkan" },
  { k: "bermasalah", t: "Bermasalah", ket: "Barang rusak atau kurang hasil QC, atau ada kendala. Otomatis masuk di sini" },
  { k: "menunggu_ops", t: "Menunggu Kepala Ops", ket: "Sudah selesai di gudang, belum diproses manajer operasional" },
  { k: "dalam_proses", t: "Dalam proses", ket: "Sudah masuk manifest atau dalam perjalanan" },
  { k: "selesai", t: "Selesai", ket: "Sudah diterima tujuan (14 hari terakhir)" },
  { k: "tiba", t: "Tiba di sini", ket: "Barang tujuan gudang ini" },
];
const LABEL: Record<Grup, { t: string; p: string }> = {
  proses_saya: { t: "Perlu diproses", p: "wait" },
  bermasalah: { t: "Bermasalah", p: "bad" },
  menunggu_ops: { t: "Siap kirim, di Kepala Ops", p: "wait" },
  dalam_proses: { t: "Dalam proses", p: "go" },
  selesai: { t: "Selesai", p: "done" },
  tiba: { t: "Tiba di sini", p: "go" },
};
const jam = (iso: string) => new Date(iso).toLocaleTimeString("id-ID", { timeZone: "Asia/Makassar", hour: "2-digit", minute: "2-digit" });
const num = (n: number) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(n);

export default async function Stok({ searchParams }: { searchParams: Promise<{ f?: string; hal?: string }> }) {
  await requireRole(["HUB_MANAGER"]);
  const sp = await searchParams;
  const r = await staffRpc<Data>("gudang_stok");
  const d = r.data ?? { hari: "", rows: [], gudang: [] };
  const f = FILTER.some((x) => x.k === sp.f) ? (sp.f as string) : "semua";
  const hitung = (k: string) => k === "semua" ? d.rows.length : k === "hari" ? d.rows.filter((x) => x.hariIni).length : d.rows.filter((x) => x.grup === k).length;
  const rows = d.rows.filter((x) => f === "semua" ? true : f === "hari" ? x.hariIni : x.grup === f);
  const aktif = FILTER.find((x) => x.k === f)!;
  const kg = rows.reduce((a, x) => a + Number(x.kg || 0), 0);
  const cbm = rows.reduce((a, x) => a + Number(x.cbm || 0), 0);
  const koli = rows.reduce((a, x) => a + Number(x.koli || 0), 0);

  return (
    <main className="wrap section stack">
      <BackLink />
      <div className="pghead"><div><h1>Stok gudang</h1><p className="muted">Semua resi di gudang Anda: yang perlu diproses, yang sudah Anda kerjakan hari ini, dan perkembangannya sampai tujuan.</p></div></div>
      {r.error && <div className="err" role="alert">{r.error}</div>}

      <div className="stats stokstat" aria-label="Ringkasan">
        <Link href="/app/stok?f=hari" className="stat"><b>{hitung("hari")}</b><span>Dikerjakan hari ini</span></Link>
        <Link href="/app/stok?f=proses_saya" className="stat"><b>{hitung("proses_saya")}</b><span>Perlu saya proses</span></Link>
        <Link href="/app/stok?f=bermasalah" className="stat"><b>{hitung("bermasalah")}</b><span>Bermasalah</span></Link>
        <Link href="/app/stok?f=menunggu_ops" className="stat"><b>{hitung("menunggu_ops")}</b><span>Siap kirim (Kepala Ops)</span></Link>
      </div>

      {d.gudang.length > 0 && (
        <section className="card stack" aria-label="Isi gudang">
          <h2 className="cardh">Isi tiap gudang</h2>
          <div className="stokgd">{d.gudang.map((g) => (<div key={g.nama}><b>{g.nama}</b><small>{g.resi} resi · {g.koli} koli</small></div>))}</div>
        </section>
      )}

      <div className="fchips" role="tablist" aria-label="Saringan stok">
        {FILTER.map((x) => (
          <Link key={x.k} href={x.k === "semua" ? "/app/stok" : `/app/stok?f=${x.k}`} role="tab" aria-selected={f === x.k} className={`chip${f === x.k ? " on" : ""}`}>{x.t} <span className="chipn">{hitung(x.k)}</span></Link>
        ))}
      </div>
      <p className="muted" style={{ margin: 0 }}>{aktif.ket}. {rows.length} resi · {koli} koli · {num(kg)} kg · {num(cbm)} m³</p>

      {!r.error && rows.length === 0 && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="check" size={28} /></span><b>Tidak ada resi pada saringan ini</b></div>}
      <Daftar p={sp.hal} path="/app/stok" params={{ f: f === "semua" ? undefined : f }} satuan="resi" kelas="crows" ukuran={12} tanpaSaring items={rows.map((x) => (
        <Link key={x.id} href={x.grup === "proses_saya" ? `/app/terima/${x.id}` : `/app/resi/${x.id}`} className="card crow lift">
          <span className="ck"><b>{x.resiNo}</b><small>{x.receiver} · {x.tujuan}</small>
            <small>{x.koli} koli · {num(Number(x.kg))} kg · {num(Number(x.cbm))} m³{x.gudang ? ` · ${x.gudang}` : ""}{x.manifest ? ` · ${x.manifest}` : ""}</small>
            {x.hariIni && x.qcAt && <small>Diproses pukul {jam(x.qcAt)}</small>}
          </span>
          <span className="cm">{x.qc && <span className={`pill ${x.qc === "LOLOS" ? "done" : "bad"}`}>QC {x.qc === "LOLOS" ? "lolos" : x.qc === "RUSAK" ? "rusak" : "kurang"}</span>}<span className={`pill ${LABEL[x.grup].p}`}>{LABEL[x.grup].t}</span></span>
        </Link>
      ))} />
    </main>
  );
}
