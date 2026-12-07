import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Barang Siap Muat" };

type Siap = { id: string; resiNo: string; pengirim: string; penerima: string; tujuan: string; mode: string; koli: number; kg: number; manifestId: string | null; manifest: string | null; siapAt: string | null; dinyatakanOleh: string | null };
type Man = { id: string; code: string; status: string; mode: string; kontainer: string | null; segel: string | null; tujuan: string; resi: number; selisihTerbuka: number };

/** Kondisi B (outbound atau muat): barang yang dinyatakan siap kirim oleh Manajemen Gudang pengirim, dikelompokkan per tujuan, untuk divalidasi fisik saat dimuat. */
export default async function DepoMuat() {
  await requireRole(["DEPO", "SUPER_ADMIN", "OWNER"]);
  const q = await staffRpc<{ siapMuat: Siap[]; manifest: Man[] }>("depo_outbound");
  const siap = q.data?.siapMuat ?? [];
  const per = siap.reduce<Record<string, Siap[]>>((a, r) => { (a[r.tujuan] ??= []).push(r); return a; }, {});
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <h1>Barang siap muat</h1>
      <p className="muted" style={{ marginTop: -6 }}>Barang yang sudah ditimbang dan dinyatakan siap kirim oleh gudang. Cocokkan fisiknya saat dimuat ke kontainer; bila ada yang kurang atau berlebih, catat di manifest.</p>
      {q.error && <div className="err" role="alert">{q.error}</div>}
      {(q.data?.manifest ?? []).length > 0 && (
        <section className="card stack" style={{ gap: 6 }}>
          <h2 style={{ margin: 0 }}>Manifest yang sedang disiapkan</h2>
          {q.data!.manifest.map((m) => <Link key={m.id} href={`/app/manifest/${m.id}`} className="rowlink"><b>{m.code}</b> <span className="muted">→ {m.tujuan} · {m.resi} resi{m.kontainer ? ` · ${m.kontainer}` : ""}{m.segel ? ` · segel ${m.segel}` : ""}</span>{m.selisihTerbuka > 0 && <span className="pill wait" style={{ marginLeft: 6 }}>{m.selisihTerbuka} selisih</span>}</Link>)}
        </section>)}
      <div className="stagger fstack">
        {Object.entries(per).map(([kota, rows]) => (
          <section key={kota} className="card stack" style={{ gap: 4 }}>
            <h2 style={{ margin: 0 }}>{kota} <span className="muted">· {rows.length} resi · {rows.reduce((a, r) => a + r.koli, 0)} koli · {Math.round(rows.reduce((a, r) => a + Number(r.kg), 0))} kg</span></h2>
            {rows.map((r) => <Link key={r.id} href={`/app/resi/${r.id}`} className="rowlink"><b>{r.resiNo}</b> <span className="muted">{r.pengirim} → {r.penerima} · {r.koli} koli · {Number(r.kg)} kg{r.manifest ? ` · di ${r.manifest}` : " · belum masuk manifest"}</span></Link>)}
          </section>
        ))}
        {siap.length === 0 && !q.error && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="box" size={28} /></span><b>Belum ada barang siap muat</b><p className="muted" style={{ margin: "4px 0 0" }}>Barang muncul di sini setelah gudang menyatakannya siap kirim.</p></div>}
      </div>
    </main>
  );
}
