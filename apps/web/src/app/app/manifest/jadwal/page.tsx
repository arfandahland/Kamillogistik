import type { Metadata } from "next";
import { redirect } from "next/navigation";
import SubmitButton from "@/components/SubmitButton";
import BackLink from "@/components/BackLink";
import Pager from "@/components/Pager";
import { halamanDari } from "@/lib/halaman";
import { tanggalWaktu } from "@/lib/brand";
import { getMe, staffRpc } from "@/lib/supabase/server";
import { simpanJadwal, statusJadwal } from "../actions";

export const metadata: Metadata = { title: "Jadwal Kapal" };
export const dynamic = "force-dynamic";

type J = { id: string; kapal: string; voyage: string | null; asal: string; asalKode: string; tujuan: string; tujuanKode: string; muat: string | null; bongkar: string | null; etd: string; eta: string | null; tutup: string | null; status: string; catatan: string | null; manifest: number; resi: number };
const STATUS: Record<string, [string, string]> = { OPEN: ["Terbuka", "done"], CLOSED: ["Ditutup", "warn"], DEPARTED: ["Berangkat", "go"], ARRIVED: ["Tiba", "done"], CANCELLED: ["Batal", "warn"] };
const NEXT: Record<string, [string, string][]> = {
  OPEN: [["CLOSED", "Tutup muatan"], ["DEPARTED", "Tandai berangkat"], ["CANCELLED", "Batalkan"]],
  CLOSED: [["OPEN", "Buka lagi"], ["DEPARTED", "Tandai berangkat"], ["CANCELLED", "Batalkan"]],
  DEPARTED: [["ARRIVED", "Tandai tiba"]], ARRIVED: [], CANCELLED: [],
};
const dtl = (v: string | null) => (v ? new Date(new Date(v).getTime() + 8 * 3600e3).toISOString().slice(0, 16) : "");

export default async function JadwalKapal({ searchParams }: { searchParams: Promise<{ e?: string; ok?: string; ubah?: string; s?: string; hal?: string }> }) {
  const sp = await searchParams;
  const me = (await getMe()).data;
  if (!me || me.role !== "MITRA_POS") redirect("/app/manifest");
  const semua = sp.s === "semua";
  const [list, tujuan] = await Promise.all([
    staffRpc<J[]>("jadwal_kapal_list", { p_scope: semua ? "SEMUA" : "AKTIF" }).then((x) => x.data ?? []),
    staffRpc<{ code: string; city: string }[]>("manifest_destinations").then((x) => x.data ?? []),
  ]);
  const ubah = list.find((j) => j.id === sp.ubah && ["OPEN", "CLOSED", "DEPARTED"].includes(j.status));
  const pg = halamanDari(list, sp.hal);
  const terkunci = ubah?.status === "DEPARTED";
  return (
    <main className="wrap section stack rbpage">
      <BackLink href="/app/manifest" ke="daftar manifest" />
      <header className="pghead"><div><h1>Jadwal kapal</h1><p className="muted">Dari {me.branchName}. Jadwal yang Anda buat bisa dipilih saat membuat manifest, dan tampil ke pelanggan saat cek resi.</p></div></header>
      {sp.e && <div className="err" role="alert">{sp.e}</div>}
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      <form action={simpanJadwal} className="card rbsek" key={ubah?.id ?? "baru"}>
        <h2 className="cardh">{ubah ? "Ubah jadwal" : "Tambah jadwal"}</h2>
        <input type="hidden" name="id" value={ubah?.id ?? ""} />
        {terkunci && <p className="hint" style={{ margin: 0 }}>Kapal sudah berangkat: hanya perkiraan tiba dan catatan yang bisa direvisi.</p>}
        <div className="rbrow">
          <div className="rbf"><label className="f" htmlFor="kapal">Nama kapal</label><input id="kapal" name="kapal" required minLength={2} maxLength={60} defaultValue={ubah?.kapal ?? ""} readOnly={terkunci} placeholder="Contoh: KM Sinar Laut" autoComplete="off" /></div>
          <div className="rbf"><label className="f" htmlFor="voyage">Nomor voyage (boleh kosong)</label><input id="voyage" name="voyage" maxLength={40} defaultValue={ubah?.voyage ?? ""} readOnly={terkunci} autoComplete="off" /></div>
        </div>
        <div className="rbf"><label className="f" htmlFor="tujuan">Kota tujuan</label>
          <select id="tujuan" name="tujuan" required defaultValue={ubah?.tujuanKode ?? ""} data-cari disabled={terkunci}>
            <option value="" disabled>Pilih kota tujuan…</option>
            {tujuan.map((t) => <option key={t.code} value={t.code}>{t.city} ({t.code})</option>)}
          </select>
          {terkunci && <input type="hidden" name="tujuan" value={ubah?.tujuanKode} />}
        </div>
        <div className="rbrow">
          <div className="rbf"><label className="f" htmlFor="muat">Pelabuhan muat</label><input id="muat" name="muat" maxLength={80} defaultValue={ubah?.muat ?? ""} readOnly={terkunci} autoComplete="off" /></div>
          <div className="rbf"><label className="f" htmlFor="bongkar">Pelabuhan bongkar</label><input id="bongkar" name="bongkar" maxLength={80} defaultValue={ubah?.bongkar ?? ""} readOnly={terkunci} autoComplete="off" /></div>
        </div>
        <div className="rbrow">
          <div className="rbf"><label className="f" htmlFor="etd">Perkiraan berangkat</label><input id="etd" name="etd" type="datetime-local" required defaultValue={dtl(ubah?.etd ?? null)} readOnly={terkunci} /></div>
          <div className="rbf"><label className="f" htmlFor="eta">Perkiraan tiba</label><input id="eta" name="eta" type="datetime-local" defaultValue={dtl(ubah?.eta ?? null)} /></div>
        </div>
        <div className="rbf"><label className="f" htmlFor="tutup">Batas terima barang (boleh kosong)</label><input id="tutup" name="tutup" type="datetime-local" defaultValue={dtl(ubah?.tutup ?? null)} readOnly={terkunci} /></div>
        <div className="rbf"><label className="f" htmlFor="catatan">Catatan (boleh kosong)</label><input id="catatan" name="catatan" maxLength={300} defaultValue={ubah?.catatan ?? ""} autoComplete="off" /></div>
        <SubmitButton steps={["Memeriksa jadwal…", "Menyimpan…"]}>{ubah ? "Simpan perubahan" : "Tambah jadwal"}</SubmitButton>
        {ubah && <a className="btn ghost" href="/app/manifest/jadwal">Batal ubah</a>}
      </form>

      <div className="card">
        <h2 className="cardh">{semua ? "Semua jadwal (120 hari)" : "Jadwal aktif"}</h2>
        <p className="hint" style={{ marginTop: 0 }}><a href={semua ? "/app/manifest/jadwal" : "/app/manifest/jadwal?s=semua"}>{semua ? "Tampilkan yang aktif saja" : "Tampilkan semua, termasuk selesai dan batal"}</a></p>
        {list.length === 0 && <p className="muted">Belum ada jadwal. Tambahkan jadwal kapal di atas.</p>}
        <ul className="shiplist">
          {pg.tampil.map((j) => (
            <li key={j.id}>
              <div className="sh1"><b>{j.kapal}{j.voyage ? ` · ${j.voyage}` : ""}</b><span className={`pill ${STATUS[j.status]?.[1] ?? ""}`}>{STATUS[j.status]?.[0] ?? j.status}</span></div>
              <p className="muted" style={{ margin: "4px 0" }}>{j.asal} → {j.tujuan} · berangkat {tanggalWaktu(j.etd)}{j.eta ? ` · tiba ${tanggalWaktu(j.eta)}` : ""}{j.tutup ? ` · terima barang sampai ${tanggalWaktu(j.tutup)}` : ""}</p>
              <p className="muted" style={{ margin: "4px 0" }}>{j.manifest} manifest · {j.resi} resi{j.muat || j.bongkar ? ` · ${j.muat ?? "-"} → ${j.bongkar ?? "-"}` : ""}</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
                {["OPEN", "CLOSED", "DEPARTED"].includes(j.status) && <a className="btn sm ghost" href={`/app/manifest/jadwal?ubah=${j.id}`}>Ubah</a>}
                {(NEXT[j.status] ?? []).map(([to, label]) => (
                  <form key={to} action={statusJadwal}><input type="hidden" name="id" value={j.id} /><input type="hidden" name="status" value={to} /><button className="btn sm ghost">{label}</button></form>
                ))}
              </div>
            </li>
          ))}
        </ul>
        <Pager h={pg} path="/app/manifest/jadwal" params={{ s: sp.s }} satuan="jadwal" />
      </div>
    </main>
  );
}
