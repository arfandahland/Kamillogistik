"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { catatSelisih, tutupSelisih } from "@/app/app/depo/actions";

export type Recon = { id: string; kind: "KURANG" | "LEBIH"; resiNo: string | null; description: string; qty: number; kg: number | null; note: string | null; status: "TERBUKA" | "SELESAI"; oleh: string | null; at: string; resolution?: string | null; resolvedBy?: string | null };
type Resi = { id: string; resiNo: string };

/** Rekonsiliasi fisik manifest: barang kurang (tandai + catatan detail) dan barang fisik belum terdata (ditambahkan ke manifest aktif tanpa membuat resi baru). */
export default function ReconPanel({ manifestId, recon, resi, bisaCatat, bisaTutup, terkunci }: { manifestId: string; recon: Recon[]; resi: Resi[]; bisaCatat: boolean; bisaTutup: boolean; terkunci: boolean }) {
  const [jenis, setJenis] = useState<"KURANG" | "LEBIH">("KURANG"); const [resiId, setResiId] = useState(""); const [barang, setBarang] = useState(""); const [qty, setQty] = useState("1"); const [berat, setBerat] = useState(""); const [cat, setCat] = useState("");
  const [tutup, setTutup] = useState<Record<string, string>>({}); const [err, setErr] = useState(""); const [pending, start] = useTransition(); const router = useRouter();
  const kirim = () => { setErr(""); start(async () => { const r = await catatSelisih(manifestId, jenis, resiId || null, barang, Number(qty), berat, cat); if (r.ok) { setBarang(""); setCat(""); setBerat(""); setQty("1"); router.refresh(); } else setErr(r.error ?? "Gagal."); }); };
  const selesai = (id: string) => { setErr(""); start(async () => { const r = await tutupSelisih(id, manifestId, tutup[id] ?? "", null); if (r.ok) router.refresh(); else setErr(r.error ?? "Gagal."); }); };
  const terbuka = recon.filter((x) => x.status === "TERBUKA");
  return (
    <section className="card stack" aria-label="Rekonsiliasi fisik">
      <h2 style={{ margin: 0 }}>Rekonsiliasi fisik{terbuka.length > 0 && <span className="pill wait" style={{ marginLeft: 8 }}>{terbuka.length} terbuka</span>}</h2>
      <p className="muted" style={{ margin: 0 }}>Cocokkan isi kontainer dengan manifest. Barang kurang ditandai beserta catatan detail. Barang fisik yang belum terdata dicatat di manifest ini tanpa membuat resi baru; Kasir yang membuat resinya.</p>
      {recon.length === 0 && <p className="muted" style={{ margin: 0 }}>Belum ada selisih tercatat.</p>}
      {recon.map((x) => (
        <div key={x.id} className="card" style={{ padding: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{x.kind === "KURANG" ? "Barang kurang" : "Barang belum terdata"}</b><span className={`pill ${x.status === "SELESAI" ? "ok" : "wait"}`}>{x.status === "SELESAI" ? "Ditutup" : "Terbuka"}</span></div>
          <div>{x.description}{x.resiNo ? ` · ${x.resiNo}` : ""} · {x.qty} koli{x.kg != null ? ` · ${x.kg} kg` : ""}</div>
          {x.note && <div className="muted">{x.note}</div>}
          <div className="muted">Dicatat {x.oleh ?? "petugas"} · {new Date(x.at).toLocaleString("id-ID", { timeZone: "Asia/Makassar", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>
          {x.status === "SELESAI" && x.resolution && <div className="muted">Penyelesaian: {x.resolution}{x.resolvedBy ? ` (${x.resolvedBy})` : ""}</div>}
          {x.status === "TERBUKA" && bisaTutup && (
            <div className="stack" style={{ gap: 6, marginTop: 6 }}>
              <label className="f" htmlFor={`rc-${x.id}`}>Keterangan penyelesaian</label>
              <input id={`rc-${x.id}`} maxLength={300} value={tutup[x.id] ?? ""} onChange={(e) => setTutup({ ...tutup, [x.id]: e.target.value })} placeholder="Contoh: barang ditemukan di gudang, resi dibuat KML-..." />
              <button className="btn ghost" disabled={pending || (tutup[x.id] ?? "").trim().length < 3} onClick={() => selesai(x.id)}>Tutup selisih</button>
            </div>)}
        </div>))}
      {bisaCatat && !terkunci && (
        <div className="stack" style={{ gap: 6, borderTop: "1px solid var(--line, rgba(255,255,255,.12))", paddingTop: 8 }}>
          <b>Catat selisih</b>
          <div className="fchips" role="tablist" aria-label="Jenis selisih">
            <button type="button" className={`fchip ${jenis === "KURANG" ? "on" : ""}`} onClick={() => setJenis("KURANG")}>Barang kurang</button>
            <button type="button" className={`fchip ${jenis === "LEBIH" ? "on" : ""}`} onClick={() => setJenis("LEBIH")}>Barang belum terdata</button>
          </div>
          {jenis === "KURANG" && (<><label className="f" htmlFor="rc-resi">Resi yang barangnya kurang</label>
            <select id="rc-resi" value={resiId} onChange={(e) => setResiId(e.target.value)}><option value="">Pilih resi…</option>{resi.map((r) => <option key={r.id} value={r.id}>{r.resiNo}</option>)}</select></>)}
          <label className="f" htmlFor="rc-barang">{jenis === "KURANG" ? "Barang yang kurang (boleh kosong)" : "Keterangan barang fisik"}</label>
          <input id="rc-barang" maxLength={200} value={barang} onChange={(e) => setBarang(e.target.value)} placeholder={jenis === "KURANG" ? "Contoh: 1 dari 3 kardus" : "Contoh: 2 kardus tanpa label"} />
          <div className="rbrow"><div className="rbf"><label className="f" htmlFor="rc-qty">Jumlah koli</label><input id="rc-qty" inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value.replace(/\D/g, ""))} /></div>
            <div className="rbf"><label className="f" htmlFor="rc-kg">Berat kg (boleh kosong)</label><input id="rc-kg" inputMode="decimal" value={berat} onChange={(e) => setBerat(e.target.value)} /></div></div>
          <label className="f" htmlFor="rc-cat">{jenis === "KURANG" ? "Catatan detail (wajib)" : "Catatan (boleh kosong)"}</label>
          <textarea id="rc-cat" rows={2} maxLength={400} value={cat} onChange={(e) => setCat(e.target.value)} />
          <button className="btn green" disabled={pending || (jenis === "KURANG" && (!resiId || cat.trim().length < 5)) || (jenis === "LEBIH" && barang.trim().length < 3)} onClick={kirim}>Simpan selisih</button>
        </div>)}
      {terkunci && bisaCatat && <p className="muted" style={{ margin: 0 }}>Manifest sudah selesai dibongkar, selisih tidak bisa ditambah.</p>}
      {err && <div className="err" role="alert">{err}</div>}
    </section>
  );
}
