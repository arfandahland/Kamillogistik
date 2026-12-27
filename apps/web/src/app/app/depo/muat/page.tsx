import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import { requireRole } from "@/lib/auth";
import Daftar from "@/components/Daftar";
import { staffRpc } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Barang Siap Muat" };

type Siap = { id: string; resiNo: string; pengirim: string; penerima: string; tujuan: string; mode: string; koli: number; kg: number; manifestId: string | null; manifest: string | null; siapAt: string | null; dinyatakanOleh: string | null };
type Man = { id: string; code: string; status: string; mode: string; kontainer: string | null; segel: string | null; tujuan: string; resi: number; selisihTerbuka: number };

/** Kondisi B (outbound atau muat): barang yang dinyatakan siap kirim oleh Manajemen Gudang pengirim, dikelompokkan per tujuan, untuk divalidasi fisik saat dimuat. */
export default async function DepoMuat({ searchParams }: { searchParams: Promise<{ hal?: string; hm?: string }> }) {
  const sp = await searchParams;
  const me = await requireRole(["DEPO", "SUPER_ADMIN", "OWNER"]);
  const curah = me.depoJenis === "CURAH", kontainer = me.depoJenis === "KONTAINER";
  const alihan = (await staffRpc<{ id: string; resiNo: string; penerima: string; tujuan: string; dariManifest: string; manifestBaru: string | null; koli: number }[]>("depo_alihan")).data ?? [];
  const q = await staffRpc<{ siapMuat: Siap[]; manifest: Man[] }>("depo_outbound");
  const siap = q.data?.siapMuat ?? [];
  const per = siap.reduce<Record<string, Siap[]>>((a, r) => { (a[r.tujuan] ??= []).push(r); return a; }, {});
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <h1>{curah ? "Muatan kapal" : kontainer ? "Kontainer" : "Barang siap muat"}</h1>
      <p className="muted" style={{ marginTop: -6 }}>Barang yang sudah ditimbang dan dinyatakan siap kirim oleh gudang. Cocokkan fisiknya saat dimuat ke kontainer; bila ada yang kurang atau berlebih, catat di manifest.</p>
      <Link href="/app/pindai" className="btn block shine"><Icon name="scan" size={20} /> Pindai surat jalan dari driver</Link>
      <p className="muted" style={{ marginTop: -4 }}>Driver menunjukkan QR surat jalan. Pindai untuk menerima muatan, lalu pindai tiap barang saat diturunkan dari truk.</p>
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
        {me.role === "DEPO" && <Link href="/app/timbang" className="btn ghost"><Icon name="box" size={18} /> Ukur dan timbang</Link>}
        <Link href="/app/manifest" className="btn ghost"><Icon name="layers" size={18} /> Semua manifest</Link>
      </div>
      {q.error && <div className="err" role="alert">{q.error}</div>}
      {alihan.length > 0 && (
        <section className="card stack" style={{ gap: 8 }} aria-label="Dialihkan dari kontainer">
          <h2 style={{ margin: 0 }}>Dialihkan dari kontainer <span className="muted">· {alihan.length} resi</span></h2>
          <p className="muted small" style={{ margin: 0 }}>Dalam pemindahan ke kapal curah. Tanggung jawab masih di PIC Kontainer sampai PIC Curah menerima manifest barunya.</p>
          <ul className="crows">{alihan.map((r) => <li key={r.id} className="crow"><Link href={`/app/resi/${r.id}`} className="rowlink"><b>{r.resiNo}</b> <span className="pill wait">{r.manifestBaru ? `Masuk ${r.manifestBaru}` : "Menunggu manifest curah"}</span><br /><span className="muted">{r.penerima} · {r.tujuan} · {r.koli} koli · dari {r.dariManifest}</span></Link></li>)}</ul>
        </section>)}
      {(q.data?.manifest ?? []).length > 0 && (
        <section className="card stack" style={{ gap: 8 }} aria-label="Manifest yang sedang disiapkan">
          <h2 style={{ margin: 0 }}>Manifest yang sedang disiapkan</h2>
          <Daftar p={sp.hm} param="hm" path="/app/depo/muat" params={{ hal: sp.hal }} tag="ul" kelas="crows" satuan="manifest" ukuran={5} tanpaSaring items={q.data!.manifest.map((m) => <li key={m.id} className="crow"><Link href={`/app/manifest/${m.id}`} className="rowlink"><b>{m.code}</b> <span className="muted">→ {m.tujuan} · {m.resi} resi{m.kontainer ? ` · ${m.kontainer}` : ""}{m.segel ? ` · segel ${m.segel}` : ""}</span>{m.selisihTerbuka > 0 && <span className="pill wait" style={{ marginLeft: 6 }}>{m.selisihTerbuka} selisih</span>}</Link></li>)} />
        </section>)}
      {siap.length > 0 && (
        <section className="card stack" style={{ gap: 8 }} aria-label="Barang siap muat">
          <h2 style={{ margin: 0 }}>Siap dimuat <span className="muted">· {siap.length} resi · {Object.keys(per).length} tujuan</span></h2>
          <Daftar p={sp.hal} path="/app/depo/muat" params={{ hm: sp.hm }} tag="ul" kelas="crows" satuan="resi" ukuran={10} items={siap.map((r) => <li key={r.id} className="crow"><Link href={`/app/resi/${r.id}`} className="rowlink"><b>{r.resiNo}</b> <span className="pill go">{r.tujuan}</span> <span className="muted">{r.pengirim} → {r.penerima} · {r.koli} koli · {Number(r.kg)} kg{r.manifest ? ` · di ${r.manifest}` : " · belum masuk manifest"}</span></Link></li>)} />
        </section>)}
      {siap.length === 0 && !q.error && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="box" size={28} /></span><b>Belum ada barang siap muat</b><p className="muted" style={{ margin: "4px 0 0" }}>Barang muncul di sini setelah gudang menyatakannya siap kirim.</p></div>}
    </main>
  );
}
