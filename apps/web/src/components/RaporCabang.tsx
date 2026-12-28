import Link from "next/link";
import Icon from "./Icon";
import Potong from "./Potong";
import { rupiahRingkas } from "@kamil/core";
import { rupiah, tanggal } from "@/lib/brand";

export type Rapor = { tanggal: string; cabang: { id: string; nama: string; hari: number; minggu: number; bulan: number; bulanLalu: number; kendala: number; klaim: number; selisihKas: number; lewatTempo: number; diam: number; contohDiam: { id: string; resiNo: string }[]; nilai: number }[] };
const predikat = (n: number) => (n >= 85 ? { t: "Baik", c: "ok" } : n >= 65 ? { t: "Perlu perhatian", c: "wait" } : { t: "Perlu perbaikan", c: "bad" });
const MASALAH = [["kendala", "kendala kiriman", "/app/kendala"], ["klaim", "klaim belum selesai", "/app/klaim"], ["selisihKas", "selisih kas", "/app/kas?s=SELISIH"], ["lewatTempo", "invoice lewat tempo", "/app/tagihan?s=telat"], ["diam", "barang diam lebih dari 3 hari", null]] as const;
type C = Rapor["cabang"][number];
const banyak = (c: C) => MASALAH.reduce((a, [f]) => a + c[f], 0);

/** Omset, masalah yang belum selesai, dan nilai tiap cabang. Cabang bernilai paling rendah di atas. */
export default function RaporCabang({ d }: { d: Rapor }) {
  const jum = (f: "hari" | "minggu" | "bulan" | "bulanLalu") => d.cabang.reduce((a, c) => a + Number(c[f]), 0);
  const ringkasan = [`Ringkasan Kamil Logistik ${tanggal(d.tanggal)}`, `Omset hari ini ${rupiah(jum("hari"))}, minggu ini ${rupiah(jum("minggu"))}, bulan ini ${rupiah(jum("bulan"))} (di luar PPN).`,
    ...d.cabang.map((c) => `- ${c.nama}: nilai ${c.nilai}, hari ini ${rupiah(c.hari)}, ${banyak(c) === 0 ? "tidak ada masalah" : MASALAH.filter(([f]) => c[f] > 0).map(([f, t]) => `${c[f]} ${t}`).join(", ")}`)].join("\n");
  return (
    <section className="stack" aria-label="Rapor cabang" style={{ gap: 8 }}>
      <div className="kcards">
        {([["Omset hari ini", jum("hari"), ""], ["Omset minggu ini", jum("minggu"), ""], ["Omset bulan ini", jum("bulan"), `Bulan lalu ${rupiah(jum("bulanLalu"))}`]] as const).map(([t, n, s]) => (
          <div key={t} className="kcard"><div className="klabel">{t}</div><b className="kval" title={rupiah(n)}>{rupiahRingkas(n)}</b><span className="delta flat">{s || "di luar PPN"}</span></div>))}
        <div className="kcard"><div className="klabel">Masalah belum selesai</div><b className="kval">{d.cabang.reduce((a, c) => a + banyak(c), 0)}</b><span className="delta flat">di {d.cabang.filter((c) => banyak(c) > 0).length} cabang</span></div>
      </div>
      <h2 style={{ margin: "6px 2px 0" }}>Nilai tiap cabang</h2>
      <Potong kelas="stack" batas={4} satuan="cabang" items={d.cabang.map((c) => (
        <article key={c.id} className="card stack" style={{ gap: 4 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{c.nama}</b><span className={`pill ${predikat(c.nilai).c}`}>{c.nilai} · {predikat(c.nilai).t}</span></div>
          <div className="small">Hari ini <b className="mono">{rupiah(c.hari)}</b> · minggu <b className="mono">{rupiah(c.minggu)}</b> · bulan <b className="mono">{rupiah(c.bulan)}</b></div>
          {banyak(c) === 0 ? <div className="muted small">Tidak ada masalah terbuka.</div> : (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{MASALAH.filter(([f]) => c[f] > 0).map(([f, t, h]) => h ? <Link key={f} className="pill bad" href={h}>{c[f]} {t}</Link> : <span key={f} className="pill wait">{c[f]} {t}</span>)}</div>)}
          {c.contohDiam.length > 0 && <div className="small muted">Paling lama diam: {c.contohDiam.map((x, i) => <span key={x.id}>{i > 0 ? ", " : ""}<Link href={`/app/resi/${x.id}`} className="mono">{x.resiNo}</Link></span>)}</div>}
        </article>))} />
      <details className="card"><summary style={{ cursor: "pointer" }}>▾ Cara nilai dihitung</summary><p className="muted small">Mulai dari 100, dikurangi: kendala 5 poin (paling banyak 30), klaim 10 (20), selisih kas 10 (30), invoice lewat tempo 2 (20), barang diam lebih dari 3 hari 2 (20). 85 ke atas Baik, 65 sampai 84 Perlu perhatian, di bawahnya Perlu perbaikan.</p></details>
      <a className="btn" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(ringkasan)}`}><Icon name="chat" size={18} /> Kirim ringkasan hari ini ke WhatsApp</a>
    </section>
  );
}
