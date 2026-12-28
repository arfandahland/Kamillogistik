import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import Daftar from "@/components/Daftar";
import SubmitButton from "@/components/SubmitButton";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { tanggalWaktu } from "@/lib/brand";
import { JENIS_KENDARAAN, type SjRingkas } from "@/lib/sjDriver";
import { buatSuratJalan } from "./actions";
import type { DaftarArmada } from "@/lib/armada";

export const metadata: Metadata = { title: "Surat Jalan Driver" };
export const dynamic = "force-dynamic";

type Siap = { manifest: { id: string; kode: string; status: string; asal: string; tujuan: string | null; resi: number }[]; driver: { id: string; nama: string; cabang: string | null }[] };

export default async function SuratJalanDriver({ searchParams }: { searchParams: Promise<{ e?: string; hal?: string }> }) {
  const me = await requireRole(["KEPALA_OPS", "SUPER_ADMIN", "OWNER", "DRIVER"]);
  const sp = await searchParams;
  const bisaBuat = me.role === "KEPALA_OPS" || me.role === "SUPER_ADMIN";
  const [daftar, siap, armada] = await Promise.all([staffRpc<SjRingkas[]>("sj_list"), bisaBuat ? staffRpc<Siap>("sj_siap") : Promise.resolve({ data: null as Siap | null, error: null }), bisaBuat ? staffRpc<DaftarArmada>("armada_daftar") : Promise.resolve({ data: null as DaftarArmada | null, error: null })]);
  const siapPakai = (armada.data?.items ?? []).filter((k) => k.status === "SIAP");
  const d = daftar.data ?? [], mans = siap.data?.manifest ?? [], drivers = siap.data?.driver ?? [];
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <div className="pghead"><div><h1>Surat jalan Driver</h1><p className="muted">{me.role === "DRIVER" ? "Tunjukkan QR surat jalan ini kepada PIC saat menyerahkan muatan." : "Gabungkan beberapa manifest ke satu kendaraan. Surat jalannya langsung muncul di HP Driver."}</p></div></div>
      {(sp.e || daftar.error || siap.error) && <div className="err" role="alert">{sp.e ?? daftar.error ?? siap.error}</div>}
      {bisaBuat && (
        <details className="card admnew" open={!!sp.e}>
          <summary><Icon name="plus" size={20} /> Buat surat jalan</summary>
          {mans.length === 0 ? <p className="muted">Belum ada manifest berisi barang yang bisa dimuat.</p> : (
            <form action={buatSuratJalan} className="stack">
              <fieldset className="stack" style={{ gap: 6, border: 0, padding: 0, margin: 0 }}>
                <legend className="f">Manifest yang dimuat</legend>
                {mans.map((m) => (
                  <label key={m.id} className="card" style={{ display: "flex", gap: 10, alignItems: "flex-start", cursor: "pointer" }}>
                    <input type="checkbox" name="manifest" value={m.id} style={{ width: 20, height: 20, flex: "0 0 auto" }} />
                    <span style={{ minWidth: 0 }}><b className="mono">{m.kode}</b><br /><small className="muted">{m.asal} → {m.tujuan ?? "-"} · {m.resi} resi{m.status === "OPEN" ? " · belum disegel" : ""}</small></span>
                  </label>))}
              </fieldset>
              <div className="rbf"><label className="f" htmlFor="sj-drv">Driver</label><select id="sj-drv" name="driver" required defaultValue=""><option value="" disabled>Pilih Driver</option>{drivers.map((x) => <option key={x.id} value={x.id}>{x.nama}{x.cabang ? ` · ${x.cabang}` : ""}</option>)}</select></div>
              {siapPakai.length > 0 && (
                <div className="rbf"><label className="f" htmlFor="sj-knd">Kendaraan terdaftar</label><select id="sj-knd" name="kendaraan" defaultValue=""><option value="">Kendaraan lain (ketik di bawah)</option>{siapPakai.map((k) => <option key={k.id} value={`${k.plat}|${k.jenis}`}>{k.plat} · {k.jenis} · {k.cabang}</option>)}</select></div>)}
              <div className="rbrow">
                <div className="rbf"><label className="f" htmlFor="sj-plat">Plat nomor</label><input id="sj-plat" name="plat" required={siapPakai.length === 0} maxLength={15} autoComplete="off" autoCapitalize="characters" placeholder="Contoh: DD 1234 XY" /></div>
                <div className="rbf"><label className="f" htmlFor="sj-jns">Jenis kendaraan</label><select id="sj-jns" name="jenis" required={siapPakai.length === 0} defaultValue=""><option value="" disabled>Pilih jenis</option>{JENIS_KENDARAAN.map((j) => <option key={j} value={j}>{j}</option>)}</select></div>
              </div>
              <div className="rbf"><label className="f" htmlFor="sj-cat">Catatan (boleh kosong)</label><input id="sj-cat" name="catatan" maxLength={300} autoComplete="off" /></div>
              <SubmitButton className="btn green" steps={["Membuat…"]}>Buat surat jalan</SubmitButton>
            </form>)}
        </details>)}
      {d.length === 0 && !daftar.error && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="file" size={28} /></span><b>Belum ada surat jalan</b></div>}
      {d.length > 0 && (
        <Daftar p={sp.hal} path="/app/sj-driver" satuan="surat jalan" kelas="stack" items={d.map((s) => (
          <Link key={s.id} href={`/app/sj-driver/${s.id}`} className="card stack" style={{ gap: 4, opacity: s.status === "BATAL" ? 0.6 : 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b className="mono">{s.nomor}</b>
              <span className={`pill ${s.status === "BATAL" ? "bad" : s.manifest > 0 && s.diterima === s.manifest ? "ok" : "go"}`}>{s.status === "BATAL" ? "Dibatalkan" : s.manifest > 0 && s.diterima === s.manifest ? "Selesai" : `${s.diterima} dari ${s.manifest} diterima`}</span></div>
            <div>{s.driver} · {s.jenis} {s.plat}</div>
            <small className="muted">{s.tujuan ?? "-"} · {tanggalWaktu(s.dibuatAt)}</small>
          </Link>))} />)}
    </main>
  );
}
