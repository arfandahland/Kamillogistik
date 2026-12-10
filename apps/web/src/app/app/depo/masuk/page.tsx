import type { Metadata } from "next";
import Link from "next/link";
import { MANIFEST_STATUS_LABEL, MODA_LABEL } from "@kamil/core";
import Icon from "@/components/Icon";
import Daftar from "@/components/Daftar";
import BackLink from "@/components/BackLink";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { tanggalWaktu } from "@/lib/brand";

export const metadata: Metadata = { title: "Barang Akan Tiba" };

type Masuk = { id: string; code: string; status: string; mode: "LAUT" | "DARAT" | "UDARA"; kontainer: string | null; segel: string | null; voyage: string | null; pengangkut: string | null; eta: string | null; asal: string; tujuan: string; siapBongkar: boolean; resi: number; koli: number; selisihTerbuka: number };

/** Kondisi A (inbound atau bongkar): daftar manifest yang akan tiba di depo ini, dengan nomor kontainer dan kode segel untuk dicocokkan secara fisik. */
export default async function DepoMasuk({ searchParams }: { searchParams: Promise<{ hal?: string }> }) {
  const sp = await searchParams;
  await requireRole(["DEPO", "SUPER_ADMIN", "OWNER"]);
  const q = await staffRpc<Masuk[]>("depo_inbound");
  const list = q.data ?? [];
  const dari = await staffRpc<{ id: string; kode: string; moda: "LAUT" | "DARAT" | "UDARA"; tujuanSj: string | null; tujuan: string | null; resi: number; at: string | null }[]>("pic_manifest_saya");
  const dariOps = dari.data ?? [];
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <h1>Barang akan tiba</h1>
      <p className="muted" style={{ marginTop: -6 }}>Manifest yang menuju depo Anda. Cocokkan nomor kontainer dan kode segel dengan fisik, buka manifest untuk melihat rincian isi, lalu catat bila ada selisih.</p>
      {q.error && <div className="err" role="alert">{q.error}</div>}
      {dariOps.length > 0 && (
        <section className="stack" aria-label="Diserahkan Kepala Operasional">
          <h2>Diserahkan Kepala Operasional</h2>
          {dariOps.map((m) => (
            <Link key={m.id} href={`/app/manifest/${m.id}`} className="card lift"><b>{m.kode}</b> <span className="muted">{m.tujuan ?? "-"} · {MODA_LABEL[m.moda]} · {m.resi} resi{m.at ? ` · ${tanggalWaktu(m.at)}` : ""}</span></Link>
          ))}
        </section>
      )}
      <Daftar p={sp.hal} path="/app/depo/masuk" satuan="manifest" kelas="stagger fstack" items={list.map((m) => (
          <article key={m.id} className="card stack" style={{ gap: 4 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{m.code}</b><span className={`pill ${m.siapBongkar ? "wait" : "go"}`}>{m.siapBongkar ? "Sudah tiba, siap dibongkar" : MANIFEST_STATUS_LABEL[m.status as keyof typeof MANIFEST_STATUS_LABEL] ?? m.status}</span></div>
            <div className="muted">{m.asal} → {m.tujuan} · {MODA_LABEL[m.mode]} · {m.resi} resi · {m.koli} koli</div>
            <dl className="kv" style={{ margin: 0 }}>
              <dt>Nomor kontainer</dt><dd>{m.kontainer ?? <span className="muted">belum diisi</span>}</dd>
              <dt>Kode segel</dt><dd>{m.segel ?? <span className="muted">belum diisi</span>}</dd>
              {m.voyage && (<><dt>Voyage</dt><dd>{m.voyage}</dd></>)}
              {m.pengangkut && (<><dt>Pengangkut</dt><dd>{m.pengangkut}</dd></>)}
              <dt>Perkiraan tiba</dt><dd>{m.eta ? tanggalWaktu(m.eta) : "belum diisi"}</dd>
            </dl>
            {m.selisihTerbuka > 0 && <span className="pill wait">{m.selisihTerbuka} selisih terbuka</span>}
            <Link className="btn" href={`/app/manifest/${m.id}`}>Buka rincian dan validasi fisik</Link>
          </article>
        ))} />
      {list.length === 0 && !q.error && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="ship" size={28} /></span><b>Belum ada manifest menuju depo ini</b><p className="muted" style={{ margin: "4px 0 0" }}>Manifest muncul di sini setelah disegel di kota asal.</p></div>}
    </main>
  );
}
