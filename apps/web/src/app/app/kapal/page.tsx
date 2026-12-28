import Daftar from "@/components/Daftar";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import BackLink from "@/components/BackLink";
import { tanggalWaktu } from "@/lib/brand";
import { getMe, staffRpc } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Kapal" };
export const dynamic = "force-dynamic";

type M = { id: string; kode: string; status: string; sjTujuan: string | null; kontainer: string | null; tujuan: string | null; resi: number; kg?: number; picNama?: string | null; asal?: string | null };
type K = { id: string; kapal: string; voyage: string | null; asal: string; tujuan: string; etd: string; eta: string | null; tutup: string | null; status: string; catatan: string | null; manifest: M[] };
type R = { kapal: K[]; tanpaKapal: M[] };

const PERAN = ["SUPER_ADMIN", "OWNER", "MITRA_POS", "HUB_MANAGER", "WAREHOUSE", "DEPO", "KEPALA_OPS", "KEPALA_CABANG", "FINANCE", "FINANCE_CABANG", "MV", "MV_MASTER"];
const STATUS_KAPAL: Record<string, [string, string]> = { OPEN: ["Terbuka", "done"], CLOSED: ["Ditutup", "warn"], DEPARTED: ["Berangkat", "go"], ARRIVED: ["Tiba", "done"], CANCELLED: ["Batal", "warn"] };
const STATUS_MF: Record<string, [string, string]> = { OPEN: ["Sedang diisi", "warn"], SEALED: ["Siap berangkat", "wait"], IN_TRANSIT: ["Di perjalanan", "go"], ARRIVED: ["Sudah tiba", "wait"], UNLOADED: ["Selesai", "done"] };
const kg = (n?: number) => (n ? `${Math.round(n).toLocaleString("id-ID")} kg` : "");

function Baris({ m }: { m: M }) {
  const [t, c] = STATUS_MF[m.status] ?? [m.status, ""];
  const info = [m.sjTujuan === "CURAH" ? "Curah" : m.sjTujuan === "KONTAINER" ? "Kontainer" : null, m.kontainer, m.tujuan ? `ke ${m.tujuan}` : null, `${m.resi} resi`, kg(m.kg), m.picNama ? `PIC ${m.picNama}` : null].filter(Boolean).join(" · ");
  return (
    <li>
      <div className="sh1"><a href={`/app/manifest/${m.id}`}><b>{m.kode}</b></a><span className={`pill ${c}`}>{t}</span></div>
      <p className="muted" style={{ margin: "4px 0" }}>{info}</p>
    </li>
  );
}

export default async function Kapal({ searchParams }: { searchParams: Promise<{ s?: string; hal?: string; hal2?: string }> }) {
  const sp = await searchParams;
  const me = (await getMe()).data;
  if (!me || !PERAN.includes(me.role)) redirect("/app");
  const semua = sp.s === "semua";
  const d = (await staffRpc<R>("kapal_ringkas", { p_scope: semua ? "SEMUA" : "AKTIF" })).data ?? { kapal: [], tanpaKapal: [] };
  return (
    <main className="wrap section stack rbpage">
      <BackLink href="/app" ke="beranda" />
      <header className="pghead"><div><h1>Kapal</h1><p className="muted">Setiap kapal beserta manifest yang sudah terikat padanya. Ketuk manifest untuk melihat isinya.</p></div>
        {me.role === "MITRA_POS" && <a className="btn ghost" href="/app/manifest/jadwal">Atur jadwal kapal</a>}</header>
      <p className="hint" style={{ margin: 0 }}><a href={semua ? "/app/kapal" : "/app/kapal?s=semua"}>{semua ? "Tampilkan yang aktif saja" : "Tampilkan semua, termasuk selesai dan batal"}</a></p>
      {d.kapal.length === 0 && <div className="card"><p className="muted" style={{ margin: 0 }}>Belum ada jadwal kapal{me.role === "MITRA_POS" ? ". Tambahkan lewat Atur jadwal kapal." : "."}</p></div>}
      <Daftar p={sp.hal} path="/app/kapal" params={{ s: sp.s }} kelas="stack" satuan="kapal" ukuran={5} items={d.kapal.map((k) => {
        const [t, c] = STATUS_KAPAL[k.status] ?? [k.status, ""];
        const resi = k.manifest.reduce((a, m) => a + m.resi, 0);
        const berat = k.manifest.reduce((a, m) => a + (m.kg ?? 0), 0);
        return (
          <section key={k.id} className="card rbsek">
            <div className="sh1"><h2 className="cardh" style={{ margin: 0 }}>{k.kapal}{k.voyage ? ` · ${k.voyage}` : ""}</h2><span className={`pill ${c}`}>{t}</span></div>
            <p className="muted" style={{ margin: "4px 0" }}>{k.asal} → {k.tujuan} · berangkat {tanggalWaktu(k.etd)}{k.eta ? ` · tiba ${tanggalWaktu(k.eta)}` : ""}{k.tutup ? ` · terima barang sampai ${tanggalWaktu(k.tutup)}` : ""}</p>
            <p className="muted" style={{ margin: "4px 0" }}>{k.manifest.length} manifest · {resi} resi{berat ? ` · ${kg(berat)}` : ""}</p>
            {k.catatan && <p className="hint" style={{ margin: "4px 0" }}>{k.catatan}</p>}
            {k.manifest.length === 0 ? <p className="muted" style={{ margin: 0 }}>Belum ada manifest yang diikat ke kapal ini.</p> : <ul className="shiplist">{k.manifest.map((m) => <Baris key={m.id} m={m} />)}</ul>}
          </section>
        );
      })} />
      {d.tanpaKapal.length > 0 && (
        <section className="card rbsek">
          <h2 className="cardh">Belum terikat kapal</h2>
          <p className="hint" style={{ marginTop: 0 }}>Manifest jalur laut ini belum dipilihkan jadwal kapal. Pilih jadwal dari halaman manifestnya.</p>
          <Daftar p={sp.hal2} param="hal2" path="/app/kapal" params={{ s: sp.s }} tag="ul" kelas="shiplist" satuan="manifest" items={d.tanpaKapal.map((m) => <Baris key={m.id} m={m} />)} />
        </section>
      )}
    </main>
  );
}
