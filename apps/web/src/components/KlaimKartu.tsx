"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { ubahKlaim, usulKlaim } from "@/app/app/klaim/actions";
import { waNumber } from "@/lib/publicRpc";
import { hpTampil } from "@/lib/brand";

export const STATUS_KLAIM: Record<string, string> = { BARU: "Baru", DIPROSES: "Diproses", MENUNGGU_BUKTI: "Menunggu bukti", DISETUJUI: "Disetujui", DIBAYAR: "Sudah dibayar", SELESAI: "Selesai", DITOLAK: "Ditolak" };
const JENIS: Record<string, string> = { RUSAK: "Barang rusak", HILANG: "Barang hilang", TERLAMBAT: "Terlambat", SALAH_ALAMAT: "Salah alamat", LAYANAN: "Keluhan layanan", LAINNYA: "Lainnya" };
export type Klaim = { id: string; code: string; resiNo: string | null; shipmentId: string | null; resiDikenal: boolean; kind: string; name: string; phone: string; description: string; status: string; resolution: string | null; adminNote: string | null; usulan?: number | null; usulanCatatan?: string | null; disetujui?: number | null; diputusAt?: string | null; jejak?: { at: string; oleh: string | null; peran: string | null; dari: string | null; ke: string; nilai: number | null; catatan: string | null }[]; createdAt: string };

export default function KlaimKartu({ a, cs, baca }: { a: Klaim; cs?: boolean; baca?: boolean }) {
  const [st, setSt] = useState(a.status); const [sel, setSel] = useState(a.resolution ?? ""); const [cat, setCat] = useState(a.adminNote ?? "");
  const [usul, setUsul] = useState(a.usulan != null ? String(a.usulan) : "");
  const [nilai, setNilai] = useState(a.disetujui != null ? String(a.disetujui) : a.usulan != null ? String(a.usulan) : "");
  const [err, setErr] = useState(""); const [ok, setOk] = useState(false); const [pending, start] = useTransition();
  const wa = waNumber(a.phone);
  const pesan = `Halo ${a.name.split(" ")[0]}, kami dari After Sales Kamil Logistik. Laporan Anda (kode ${a.code}) sudah kami terima. Mohon kirimkan foto barang dan resi agar bisa kami periksa.`;
  const simpan = (s: string) => { setErr(""); setOk(false); start(async () => { const r = await ubahKlaim(a.id, s, sel, cat, nilai); if (r.ok) { setSt(s); setOk(true); } else setErr(r.error ?? "Gagal."); }); };
  const kirimUsul = (s: string) => { setErr(""); setOk(false); start(async () => { const r = await usulKlaim(a.id, s, usul.replace(/\D/g, ""), cat); if (r.ok) { setSt(s); setOk(true); } else setErr(r.error ?? "Gagal."); }); };
  const diputus = ["DISETUJUI", "DIBAYAR", "SELESAI", "DITOLAK"].includes(st);
  return (
    <article className="card stack" style={{ gap: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{JENIS[a.kind] ?? a.kind}</b><span className="muted">{new Date(a.createdAt).toLocaleString("id-ID", { timeZone: "Asia/Makassar", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span></div>
      <div>{a.name} · <span className="muted">{hpTampil(a.phone)}</span> · <span className="muted">{a.code}</span></div>
      {a.resiNo && <div><b>Resi:</b> {a.resiDikenal && a.shipmentId ? <Link href={`/app/resi/${a.shipmentId}`}>{a.resiNo}</Link> : <>{a.resiNo} <span className="muted">(tidak ditemukan di sistem)</span></>}</div>}
      <p style={{ margin: "2px 0" }}>{a.description}</p>
      {wa && <a className="btn" href={`https://wa.me/${wa}?text=${encodeURIComponent(pesan)}`} target="_blank" rel="noopener noreferrer" onClick={() => st === "BARU" && (cs ? kirimUsul("DIPROSES") : simpan("DIPROSES"))}>Chat pelapor</a>}
      {a.usulan != null && <p style={{ margin: 0 }}><b>Usulan CS:</b> Rp{Number(a.usulan).toLocaleString("id-ID")}{a.usulanCatatan ? ` · ${a.usulanCatatan}` : ""}</p>}
      {cs ? (diputus ? <p className="muted" style={{ margin: 0 }}>Sudah diputuskan: {STATUS_KLAIM[st]}{a.disetujui != null ? ` · Rp${Number(a.disetujui).toLocaleString("id-ID")}` : ""}{a.resolution ? ` · ${a.resolution}` : ""}</p> : (
        <>
          <label className="f" htmlFor={`cs-${a.id}`}>Status</label>
          <select id={`cs-${a.id}`} value={st === "BARU" ? "DIPROSES" : st} disabled={pending} onChange={(e) => setSt(e.target.value)}><option value="DIPROSES">Diproses</option><option value="MENUNGGU_BUKTI">Menunggu bukti</option></select>
          <label className="f" htmlFor={`us-${a.id}`}>Usulan ganti rugi (Rp, boleh kosong)</label>
          <input id={`us-${a.id}`} inputMode="numeric" value={usul} onChange={(e) => setUsul(e.target.value)} placeholder="Contoh: 250000" />
          <label className="f" htmlFor={`uc-${a.id}`}>Catatan untuk Pemilik</label>
          <textarea id={`uc-${a.id}`} rows={2} maxLength={500} value={cat} onChange={(e) => setCat(e.target.value)} />
          <button className="btn ghost" disabled={pending} onClick={() => kirimUsul(st === "BARU" ? "DIPROSES" : st)}>Simpan usulan</button>
          <p className="hint" style={{ margin: 0 }}>Persetujuan dan pembayaran ganti rugi dilakukan Finance.</p>
        </>)) : (
        <>
      {baca ? <p className="muted" style={{ margin: 0 }}>Status: <b>{STATUS_KLAIM[st] ?? st}</b>{a.disetujui != null ? ` · disetujui Rp${Number(a.disetujui).toLocaleString("id-ID")}` : ""}</p> : (<>
      <label className="f" htmlFor={`s-${a.id}`}>Status</label>
      <select id={`s-${a.id}`} value={st} disabled={pending} onChange={(e) => { if (["DISETUJUI", "DIBAYAR"].includes(e.target.value)) setSt(e.target.value); else simpan(e.target.value); }}>{Object.entries(STATUS_KLAIM).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <label className="f" htmlFor={`n-${a.id}`}>Nilai ganti rugi disetujui (Rp)</label>
      <input id={`n-${a.id}`} inputMode="numeric" value={nilai} onChange={(e) => setNilai(e.target.value.replace(/\D/g, ""))} placeholder="Wajib diisi untuk Disetujui atau Dibayar" />
      {(st === "DISETUJUI" || st === "DIBAYAR") && <button className="btn" disabled={pending} onClick={() => simpan(st)}>{st === "DIBAYAR" ? "Tandai sudah dibayar" : "Setujui klaim"}</button>}
      <label className="f" htmlFor={`r-${a.id}`}>Penyelesaian</label>
      <textarea id={`r-${a.id}`} rows={2} maxLength={600} value={sel} onChange={(e) => setSel(e.target.value)} onBlur={() => sel !== (a.resolution ?? "") && simpan(st)} placeholder="Contoh: ganti rugi 100% nilai barang" />
      <label className="f" htmlFor={`c-${a.id}`}>Catatan internal</label>
      <textarea id={`c-${a.id}`} rows={2} maxLength={500} value={cat} onChange={(e) => setCat(e.target.value)} onBlur={() => cat !== (a.adminNote ?? "") && simpan(st)} />
      </>)}
        </>)}
      {err && <div className="err">{err}</div>}{ok && <span className="hint">Tersimpan.</span>}
      {a.jejak && a.jejak.length > 0 && (
        <details className="jejak"><summary>Jejak klaim ({a.jejak.length})</summary>
          <ol className="muted" style={{ margin: "4px 0 0", paddingLeft: 18 }}>{a.jejak.map((j, i) => <li key={i}>{new Date(j.at).toLocaleString("id-ID", { timeZone: "Asia/Makassar", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · {j.oleh ?? "Sistem"}{j.peran ? ` (${j.peran === "CS_SALES" ? "CS" : j.peran === "FINANCE" ? "Finance" : j.peran})` : ""}: {STATUS_KLAIM[j.dari ?? ""] ? `${STATUS_KLAIM[j.dari ?? ""]} → ` : ""}{STATUS_KLAIM[j.ke] ?? j.ke}{j.nilai != null ? ` · Rp${Number(j.nilai).toLocaleString("id-ID")}` : ""}{j.catatan ? ` · ${j.catatan}` : ""}</li>)}</ol>
        </details>)}
      {a.shipmentId && <p className="hint" style={{ margin: 0 }}>Cocokkan dengan foto kondisi saat dijemput dan diterima gudang di halaman resi.</p>}
    </article>
  );
}
