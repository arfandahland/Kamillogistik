"use client";
import { namaJabatan } from "@/lib/jabatan";
import { useActionState, useState, useTransition } from "react";
import Icon from "./Icon";
import { fotoBanding, putuskanTinjau, type FotoBanding, type HasilTinjau } from "@/app/app/absen/tinjau/actions";

export type Tinjau = { id: string; tanggal: string; nama: string; kode: string; jabatan: string | null; cabang: string; masuk: string | null; pulang: string | null; mode: string; lokasi: string | null; alasan: string | null; jarakM: number | null; status: string; catatan: string | null; acuan: string; empId: string };
const ACUAN: Record<string, string> = { BELUM: "Belum ada foto acuan", MENUNGGU: "Foto acuan menunggu persetujuan", DISETUJUI: "Foto acuan disetujui" };
const tgl = (s: string) => new Date(s.slice(0, 10) + "T00:00:00Z").toLocaleDateString("id-ID", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" });

/** Satu absen yang ditandai: alasan, foto berdampingan dengan foto acuan, dan keputusan HRD. */
export default function TinjauKartu({ t, bisaPutuskan }: { t: Tinjau; bisaPutuskan: boolean }) {
  const [foto, setFoto] = useState<FotoBanding | null>(null);
  const [sibukFoto, muat] = useTransition();
  const [hasil, aksi, sibuk] = useActionState<HasilTinjau | null, FormData>(putuskanTinjau, null);
  const menunggu = t.status === "MENUNGGU" && !(hasil?.ok);
  return (
    <article className="card kary stack">
      <header className="kary-kep">
        <span className="ic"><Icon name={t.mode === "LAPANGAN" ? "pin" : "user"} size={22} /></span>
        <div><b>{t.nama}</b><small>{t.kode} · {t.cabang}{t.jabatan ? ` · ${namaJabatan(t.jabatan)}` : ""}</small></div>
      </header>
      <div className="kary-tag">
        <em>{tgl(t.tanggal)} · masuk {t.masuk ?? "–"}{t.pulang ? ` · pulang ${t.pulang}` : ""}</em>
        <em>{t.mode === "LAPANGAN" ? "Absen lapangan" : "Scan QR kantor"}</em>
        {t.status === "DISETUJUI" && <em className="ok">Disetujui</em>}{t.status === "DITOLAK" && <em className="mati">Ditolak</em>}
      </div>
      {t.lokasi && <p style={{ margin: 0 }}><Icon name="pin" size={14} /> {t.lokasi}</p>}
      {t.alasan && <p className="warn" style={{ margin: 0, fontWeight: 700 }}>Alasan ditandai: {t.alasan}</p>}
      {t.catatan && <p className="muted" style={{ margin: 0 }}>Catatan HRD: {t.catatan}</p>}
      {!foto ? (
        <button type="button" className="btn ghost sm" disabled={sibukFoto} onClick={() => muat(async () => setFoto(await fotoBanding(t.id)))}><Icon name="camera" size={16} /> {sibukFoto ? "Membuka foto…" : "Lihat foto dan bandingkan"}</button>
      ) : !foto.ok ? <div className="err" role="alert">{foto.pesan}</div> : (
        <div className="tj-foto">
          <figure><img src={foto.masuk ?? ""} alt={`Selfie absen masuk ${t.nama}`} /><figcaption>Selfie absen masuk</figcaption></figure>
          {foto.pulang && <figure><img src={foto.pulang} alt={`Selfie absen pulang ${t.nama}`} /><figcaption>Selfie absen pulang</figcaption></figure>}
          <figure>{foto.acuan ? <img src={foto.acuan} alt={`Foto acuan wajah ${t.nama}`} /> : <div className="tj-kosong">Belum ada</div>}<figcaption>Foto acuan · {ACUAN[foto.acuanStatus ?? "BELUM"]}</figcaption></figure>
        </div>
      )}
      {bisaPutuskan && menunggu && (
        <form action={aksi} className="stack">
          <input type="hidden" name="id" value={t.id} />
          <input type="hidden" name="hasil" defaultValue="" />
          <div className="rbf"><label className="f" htmlFor={`tc-${t.id}`}>Catatan (wajib bila menolak)</label><input id={`tc-${t.id}`} name="catatan" maxLength={300} placeholder="Misalnya: wajah tidak sama, bukan dinas ke lokasi itu" autoComplete="off" /></div>
          <label className="cek"><input type="checkbox" name="acuan" value="1" defaultChecked={t.acuan !== "DISETUJUI"} /> Jadikan selfie ini foto acuan wajah</label>
          {hasil && !hasil.ok && <div className="err" role="alert">{hasil.pesan}</div>}
          <div className="row" style={{ gap: 8 }}>
            <button type="submit" className="btn green" disabled={sibuk} onClick={(e) => { (e.currentTarget.form!.elements.namedItem("hasil") as HTMLInputElement).value = "SETUJU"; }}>Setujui</button>
            <button type="submit" className="btn ghost" disabled={sibuk} onClick={(e) => { (e.currentTarget.form!.elements.namedItem("hasil") as HTMLInputElement).value = "TOLAK"; }}>Tolak</button>
          </div>
        </form>
      )}
      {hasil?.ok && <div className="ok" role="status">{hasil.pesan}</div>}
    </article>
  );
}
