"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { aksiCatatanDepo } from "@/app/app/depo/actions";
import { hpTampil } from "@/lib/brand";

export type Catatan = { koliResi?: number; resiSemua?: { id: string; resiNo: string }[]; sumber?: string; alamatPengirim?: string | null; alamatPenerima?: string | null; id: string; code: string; pengirim: string; hpPengirim: string | null; penerima: string | null; hpPenerima: string | null; tujuan: string | null; barang: string; qty: number; beratKg: number | null; kontainer: string | null; kodePt?: string | null; berbahaya?: boolean; volumeM3?: number | null; beratKontainer?: number | null; catatan: string | null; status: "BARU" | "DIAMBIL" | "RESI_DIBUAT" | "BATAL"; shipmentId: string | null; resiNo: string | null; createdAt: string; dicatatOleh: string | null; catatanKasir: string | null };
const ST: Record<string, string> = { BARU: "Menunggu Kasir", DIAMBIL: "Diambil Kasir", RESI_DIBUAT: "Resi dibuat", BATAL: "Dibatalkan" };
const PILL: Record<string, string> = { BARU: "wait", DIAMBIL: "go", RESI_DIBUAT: "ok", BATAL: "bad" };

/** Satu catatan barang langsung ke depo. Kasir: Ambil, lalu buat resi lewat Resi baru dan hubungkan; Admin depo: hanya batalkan sebelum diambil. */
export default function CatatanDepoKartu({ c, peran }: { c: Catatan; peran: string }) {
  const [resiId, setResiId] = useState(""); const [cat, setCat] = useState(""); const [err, setErr] = useState(""); const [pending, start] = useTransition(); const router = useRouter();
  const kasir = peran === "MITRA_POS" || peran === "SUPER_ADMIN";
  const kirim = (aksi: "AMBIL" | "RESI" | "BATAL") => { setErr(""); start(async () => { const r = await aksiCatatanDepo(c.id, aksi, aksi === "RESI" ? resiId.trim() : null, cat); if (r.ok) router.refresh(); else setErr(r.error ?? "Gagal."); }); };
  const selesai = c.status === "RESI_DIBUAT" || c.status === "BATAL";
  return (
    <article className="card stack" style={{ gap: 4 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{c.code}{c.sumber === "SALES" && <span className="pill go" style={{ marginLeft: 6 }}>Dari Sales</span>}</b><span className={`pill ${PILL[c.status]}`}>{ST[c.status]}</span></div>
      <div><b>{c.barang}</b> · {c.qty} koli{c.beratKg != null ? ` · ± ${c.beratKg} kg` : ""}</div>
      <div className="muted">{c.pengirim}{c.hpPengirim ? ` (${hpTampil(c.hpPengirim)})` : ""} → {c.penerima ?? "penerima belum diisi"}{c.tujuan ? ` · ${c.tujuan}` : ""}{c.kontainer ? ` · kontainer ${c.kontainer}` : ""}</div>
      {(c.kodePt || c.berbahaya || c.volumeM3 != null || c.beratKontainer != null) && <div>{c.kodePt && <span className="pill go">PT {c.kodePt}</span>} {c.berbahaya && <span className="pill bad">Barang berbahaya</span>} <span className="muted">{[c.volumeM3 != null ? `${c.volumeM3} m³` : "", c.beratKontainer != null ? `kontainer ${c.beratKontainer} kg` : ""].filter(Boolean).join(" · ")}</span></div>}
      {(c.alamatPengirim || c.alamatPenerima) && <div className="muted">{c.alamatPengirim && <>Alamat pengirim: {c.alamatPengirim}. </>}{c.alamatPenerima && <>Alamat penerima: {c.alamatPenerima}.</>}</div>}
      {c.catatan && <div className="muted">{c.catatan}</div>}
      <div className="muted">Dicatat {c.dicatatOleh ?? (c.sumber === "SALES" ? "Sales" : "Admin depo")} · {new Date(c.createdAt).toLocaleString("id-ID", { timeZone: "Asia/Makassar", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>
      {(c.resiSemua?.length ? c.resiSemua : c.resiNo && c.shipmentId ? [{ id: c.shipmentId, resiNo: c.resiNo }] : []).length > 0 && <div><b>{(c.resiSemua?.length ?? 1) > 1 ? `${c.resiSemua!.length} resi:` : "Resi:"}</b> {(c.resiSemua?.length ? c.resiSemua : [{ id: c.shipmentId!, resiNo: c.resiNo! }]).map((x, i) => <span key={x.id}>{i > 0 && ", "}<Link href={`/app/resi/${x.id}`}>{x.resiNo}</Link></span>)}</div>}
      {(c.status === "RESI_DIBUAT" || c.status === "DIAMBIL") && (c.koliResi ?? 0) > 0 && <div className={(c.koliResi ?? 0) >= c.qty ? "ok" : "hint"} role="status">{c.koliResi} dari {c.qty} koli sudah dibuatkan resi{(c.koliResi ?? 0) >= c.qty ? ". Semua koli sudah tercakup; jangan buat resi lagi kecuali ada penerima atau tujuan lain." : `. Sisa ${c.qty - (c.koliResi ?? 0)} koli.`}</div>}
      {kasir && c.status === "RESI_DIBUAT" && <Link className="btn ghost" href={`/app/baru?depo=${c.id}`}>Tambah resi lagi untuk pesanan ini</Link>}
      {c.catatanKasir && <div className="muted">Catatan Kasir: {c.catatanKasir}</div>}
      {!selesai && (
        <div className="stack" style={{ gap: 6 }}>
          {kasir && c.status === "BARU" && <button className="btn" disabled={pending} onClick={() => kirim("AMBIL")}>Ambil, saya yang buat resi</button>}
          {kasir && c.status === "DIAMBIL" && (<>
            <Link className="btn" href={`/app/baru?depo=${c.id}`}>Buat resi sekarang</Link>
            <label className="f" htmlFor={`rs-${c.id}`}>Sudah punya resi? Tempel ID resi untuk menghubungkan</label>
            <input id={`rs-${c.id}`} value={resiId} onChange={(e) => setResiId(e.target.value)} placeholder="ID resi (dari alamat halaman resi)" />
            <button className="btn ghost" disabled={pending || resiId.trim().length < 30} onClick={() => kirim("RESI")}>Hubungkan ke resi</button></>)}
          {(kasir || ((peran === "DEPO" || peran === "CS_SALES") && c.status === "BARU")) && (<>
            <label className="f" htmlFor={`bt-${c.id}`}>Alasan (wajib untuk membatalkan)</label>
            <input id={`bt-${c.id}`} maxLength={300} value={cat} onChange={(e) => setCat(e.target.value)} />
            <button className="btn ghost" disabled={pending || cat.trim().length < 3} onClick={() => kirim("BATAL")}>Batalkan catatan</button></>)}
        </div>)}
      {err && <div className="err" role="alert">{err}</div>}
    </article>
  );
}
