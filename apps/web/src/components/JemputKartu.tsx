"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { ubahJemput, tugaskanJemput, batalTugasJemput, jejakJemput } from "@/app/app/jemput/actions";
import { waNumber } from "@/lib/publicRpc";
import { hpTampil } from "@/lib/brand";

export const STATUS_JEMPUT: Record<string, string> = { BARU: "Baru", DIHUBUNGI: "Sudah dihubungi", DIJADWALKAN: "Dijadwalkan", DITUGASKAN: "Ditugaskan ke kurir", DIJEMPUT: "Barang sudah dijemput", SELESAI: "Selesai", BATAL: "Batal" };
const STATUS_BISA_DIPILIH = ["BARU", "DIHUBUNGI", "DIJADWALKAN", "SELESAI", "BATAL"];
export type KurirPilihan = { id: string; nama: string; status: "IDLE" | "ON_DUTY"; tugas: number; antar: number };
const LAYANAN: Record<string, string> = { DARAT: "Cargo darat", LAUT: "Cargo laut", UDARA: "Cargo udara", KENDARAAN: "Kirim kendaraan", ALAT_BERAT: "Alat berat", PINDAHAN: "Pindahan", LAINNYA: "Lainnya" };
export type Jemput = { id: string; code: string; name: string; phone: string; city: string; address: string; destination: string; service: string; itemDesc: string; intake?: "JEMPUT" | "ANTAR"; weightKg: number | null; pickupDate: string | null; note: string | null; status: string; adminNote: string | null; createdAt: string; zone?: string | null; kurirId?: string | null; kurir?: string | null; ditugaskanAt?: string | null; dijemputAt?: string | null; terlewat?: boolean; belumDitugaskan?: boolean };

export default function JemputKartu({ a, bisaResi = false, kurirList, bisaTugas = false }: { a: Jemput; bisaResi?: boolean; kurirList?: KurirPilihan[]; bisaTugas?: boolean }) {
  const [st, setSt] = useState(a.status); const [cat, setCat] = useState(a.adminNote ?? ""); const [err, setErr] = useState(""); const [ok, setOk] = useState(false); const [pending, start] = useTransition();
  const [kurirId, setKurirId] = useState(a.kurirId ?? ""); const [tgl, setTgl] = useState(a.pickupDate ?? ""); const [zona, setZona] = useState(a.zone ?? ""); const [kur, setKur] = useState(a.kurir ?? "");
  const [jejak, setJejak] = useState<Awaited<ReturnType<typeof jejakJemput>> | null>(null);
  const tugaskan = () => { setErr(""); setOk(false); start(async () => { const r = await tugaskanJemput(a.id, kurirId, tgl, zona, cat); if (r.ok) { setSt("DITUGASKAN"); setKur(kurirList?.find((k) => k.id === kurirId)?.nama ?? ""); setOk(true); setJejak(null); } else setErr(r.error ?? "Gagal."); }); };
  const batalkanTugas = () => { setErr(""); setOk(false); start(async () => { const r = await batalTugasJemput(a.id, cat); if (r.ok) { setSt("DIHUBUNGI"); setKur(""); setKurirId(""); setOk(true); setJejak(null); } else setErr(r.error ?? "Gagal."); }); };
  const wa = waNumber(a.phone);
  const pesan = `Halo ${a.name.split(" ")[0]}, kami dari Kamil Logistik. ${a.intake === "ANTAR" ? `Pesanan antar sendiri Anda (kode ${a.code}) sudah kami terima. Barang bisa dibawa ke gudang kami di ${a.city}. Mau datang kapan?` : `Pesanan jemput Anda (kode ${a.code}) sudah kami terima. Boleh kami konfirmasi alamat dan waktu penjemputannya?`}`;
  const simpan = (s: string) => { setErr(""); setOk(false); start(async () => { const r = await ubahJemput(a.id, s, cat); if (r.ok) { setSt(s); setOk(true); } else setErr(r.error ?? "Gagal."); }); };
  return (
    <article className="card stack" style={{ gap: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{a.name}</b><span className="muted">{new Date(a.createdAt).toLocaleString("id-ID", { timeZone: "Asia/Makassar", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span></div>
      <div>{LAYANAN[a.service] ?? a.service} · {a.city} → {a.destination} · <span className="muted">{a.code}</span></div>
      <div><b>Barang:</b> {a.itemDesc}{a.weightKg ? ` (± ${a.weightKg} kg)` : ""}</div>
      <div className="muted">{a.intake === "ANTAR" ? <b>Diantar sendiri ke gudang {a.city}</b> : a.address}</div>
      {a.pickupDate && <div><b>Diminta dijemput:</b> {new Date(a.pickupDate).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</div>}
      {a.note && <div>{a.note}</div>}
      <div className="muted">{hpTampil(a.phone)}</div>
      {wa && <a className="btn" href={`https://wa.me/${wa}?text=${encodeURIComponent(pesan)}`} target="_blank" rel="noopener noreferrer" onClick={() => st === "BARU" && simpan("DIHUBUNGI")}>Chat pelanggan</a>}
      <label className="f" htmlFor={`s-${a.id}`}>Status</label>
      <select id={`s-${a.id}`} value={st} disabled={pending} onChange={(e) => simpan(e.target.value)}>{Object.entries(STATUS_JEMPUT).map(([k, v]) => <option key={k} value={k} disabled={!STATUS_BISA_DIPILIH.includes(k)}>{v}</option>)}</select>
      <label className="f" htmlFor={`c-${a.id}`}>Catatan</label>
      <textarea id={`c-${a.id}`} rows={2} maxLength={500} value={cat} onChange={(e) => setCat(e.target.value)} onBlur={() => cat !== (a.adminNote ?? "") && simpan(st)} placeholder="Contoh: kurir Andi jemput besok 09.00" />
      {(a.terlewat || a.belumDitugaskan || kur) && <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {a.terlewat && <span className="pill bad">Terlewat jadwal</span>}
        {a.belumDitugaskan && a.intake !== "ANTAR" && <span className="pill wait">Belum ditugaskan</span>}
        {kur && <span className="pill go">Kurir: {kur}{a.zone ? ` · ${a.zone}` : ""}</span>}
      </div>}
      {bisaTugas && a.intake !== "ANTAR" && !["SELESAI", "BATAL", "DIJEMPUT"].includes(st) && kurirList && (
        <div className="stack" style={{ gap: 6, borderTop: "1px solid var(--line, rgba(255,255,255,.12))", paddingTop: 8 }}>
          <b>{st === "DITUGASKAN" ? "Pindahkan ke kurir lain" : "Tugaskan kurir"}</b>
          <label className="f" htmlFor={`k-${a.id}`}>Kurir</label>
          <select id={`k-${a.id}`} value={kurirId} disabled={pending} onChange={(e) => setKurirId(e.target.value)}>
            <option value="">Pilih kurir…</option>
            {kurirList.map((k) => <option key={k.id} value={k.id}>{k.nama} · {k.status === "IDLE" ? "bebas" : `bertugas (${k.tugas + k.antar})`}</option>)}
          </select>
          <div className="rbrow"><div className="rbf"><label className="f" htmlFor={`kt-${a.id}`}>Tanggal jemput</label><input id={`kt-${a.id}`} type="date" value={tgl} onChange={(e) => setTgl(e.target.value)} /></div>
            <div className="rbf"><label className="f" htmlFor={`kz-${a.id}`}>Zona atau rute</label><input id={`kz-${a.id}`} maxLength={60} value={zona} onChange={(e) => setZona(e.target.value)} placeholder="Contoh: Surabaya Timur" /></div></div>
          <button className="btn green" disabled={pending || !kurirId} onClick={tugaskan}>{st === "DITUGASKAN" ? "Pindahkan tugas" : "Tugaskan kurir"}</button>
          {st === "DITUGASKAN" && <button className="btn ghost" disabled={pending} onClick={batalkanTugas}>Batalkan penugasan</button>}
        </div>)}
      <details onToggle={(e) => { if ((e.target as HTMLDetailsElement).open && !jejak) start(async () => setJejak(await jejakJemput(a.id))); }}>
        <summary className="muted">Jejak pesanan</summary>
        {jejak && (jejak.length === 0 ? <p className="muted" style={{ margin: "4px 0 0" }}>Belum ada penugasan.</p> : <ol className="muted" style={{ margin: "4px 0 0", paddingLeft: 18 }}>{jejak.map((j, i) => <li key={i}>{new Date(j.at).toLocaleString("id-ID", { timeZone: "Asia/Makassar", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · {j.oleh ?? "Sistem"}: {j.jenis === "DITUGASKAN" ? "menugaskan" : j.jenis === "DIPINDAHKAN" ? "memindahkan ke" : j.jenis === "DIBATALKAN" ? "membatalkan penugasan" : j.jenis === "DIJEMPUT" ? "barang dijemput" : j.jenis === "GAGAL" ? "gagal jemput" : j.jenis}{j.kurir ? ` ${j.kurir}` : ""}{j.catatan ? ` · ${j.catatan}` : ""}</li>)}</ol>)}
      </details>
      {err && <div className="err">{err}</div>}{ok && <span className="hint">Tersimpan.</span>}
      {bisaResi && a.intake !== "ANTAR" && st !== "SELESAI" && st !== "BATAL" && <Link href={`/app/baru?jemput=${a.id}`} className="btn ghost">Barang sudah tiba, buat resi</Link>}
      {bisaResi && a.intake !== "ANTAR" && st !== "SELESAI" && st !== "BATAL" && <p className="hint" style={{ margin: 0 }}>Resi dibuat Kasir setelah barang dijemput kurir dan tiba di gudang.</p>}
    </article>
  );
}
