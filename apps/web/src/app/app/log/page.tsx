import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import Daftar from "@/components/Daftar";
import ManifestBaris, { type ManifestRow } from "@/components/ManifestBaris";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Riwayat manifest" };

/** Tab Log Kasir: dua sub-tab. Audit per trip mengelompokkan manifest menurut pengangkut dan tujuan; Dokumen manifest memuat seluruh surat jalan. */
export default async function Log({ searchParams }: { searchParams: Promise<{ t?: string; hal?: string }> }) {
  await requireRole(["MITRA_POS", "SUPER_ADMIN", "OWNER"]);
  const sp = await searchParams;
  const tab = sp.t === "dokumen" ? "dokumen" : "trip";
  const r = await staffRpc<ManifestRow[]>("manifest_list", { p_status: null, p_limit: 300 });
  const rows = r.data ?? [];
  const grup = new Map<string, { kunci: string; pengangkut: string; tujuan: string; manifest: ManifestRow[] }>();
  for (const m of rows) {
    const p = m.carrier || m.container || "Pengangkut belum diisi";
    const k = `${p}|${m.dest}`;
    const g = grup.get(k) ?? { kunci: k, pengangkut: p, tujuan: m.dest, manifest: [] };
    g.manifest.push(m); grup.set(k, g);
  }
  const trips = [...grup.values()];
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Riwayat manifest</h1><p className="muted">Catatan semua manifest yang sudah Anda buat. “Audit per trip” mengelompokkan manifest menurut pengangkut dan tujuan; “Dokumen manifest” memuat surat jalan tiap manifest untuk dicetak ulang.</p></div></div>
      <div className="kchips" role="tablist" aria-label="Jenis riwayat">
        <Link role="tab" aria-selected={tab === "trip"} className={`kchip ${tab === "trip" ? "on" : ""}`} href="/app/log">Audit per trip</Link>
        <Link role="tab" aria-selected={tab === "dokumen"} className={`kchip ${tab === "dokumen" ? "on" : ""}`} href="/app/log?t=dokumen">Dokumen manifest</Link>
      </div>
      {r.error && <div className="err" role="alert">{r.error}</div>}
      {tab === "trip" ? (
        <Daftar p={sp.hal} path="/app/log" params={{ t: tab }} satuan="trip" ukuran={10} tanpaSaring kelas="stack" items={trips.map((g) => {
          const resi = g.manifest.reduce((a, m) => a + Number(m.resi), 0), koli = g.manifest.reduce((a, m) => a + Number(m.items), 0), selisih = g.manifest.filter((m) => m.openCase).length;
          return (
            <section key={g.kunci} className="card stack">
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                <div><b>{g.pengangkut}</b><br /><small className="muted">Tujuan {g.tujuan} · {g.manifest.length} manifest · {resi} resi · {koli} koli</small></div>
                <span className={`pill ${selisih ? "wait" : "done"}`}>{selisih ? `${selisih} ada selisih` : "Lengkap"}</span>
              </div>
              <div className="mlist">{g.manifest.map((m) => <ManifestBaris key={m.id} m={m} />)}</div>
              <small className="muted"><Icon name="check" size={14} /> Audit dan rincian: buka manifest.</small>
            </section>);
        })} />
      ) : (
        <Daftar p={sp.hal} path="/app/log" params={{ t: tab }} kelas="mlist" satuan="manifest" ukuran={10} tanpaSaring items={rows.map((m) => <ManifestBaris key={m.id} m={m} />)} />
      )}
      {!r.error && rows.length === 0 && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="layers" size={28} /></span><b>Belum ada riwayat</b></div>}
      <Link href="/app/pusat" className="btn ghost block">Menu lainnya: kas, kendala, klaim, akun</Link>
    </main>
  );
}
