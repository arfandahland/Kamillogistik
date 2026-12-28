import TugasDriverSheet from "@/components/TugasDriverSheet";
import type { Metadata } from "next";
import Link from "next/link";
import { MODA_LABEL } from "@kamil/core";
import Icon from "@/components/Icon";
import StatRow from "@/components/StatRow";
import SubmitButton from "@/components/SubmitButton";
import Daftar from "@/components/Daftar";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { tanggalWaktu } from "@/lib/brand";
import TombolKonfirmasi from "@/components/ui/Konfirmasi";
import { serahkanManifest, tugaskanDriver, tugaskanJemput, tindakAsing } from "./actions";

export const metadata: Metadata = { title: "Tugas Operasional" };
export const dynamic = "force-dynamic";
type Moda = keyof typeof MODA_LABEL;
type Tunggu = { id: string; kode: string; moda: Moda; tujuanSj: string | null; asal: string | null; tujuan: string | null; resi: number; sealedAt: string | null; picId: string | null; picNama: string | null };
type Beres = { id: string; kode: string; moda: Moda; tujuanSj: string | null; tujuan: string | null; picNama: string | null; at: string | null };
const JALUR: Record<string, string> = { KONTAINER: "PIC Kontainer", CURAH: "PIC Curah" };

/** Kepala Operasional: manifest siap kirim yang menunggu diserahkan ke PIC. PIC dipilih otomatis; cukup satu ketukan. */
export default async function Operasi({ searchParams }: { searchParams: Promise<{ ok?: string; e?: string; hal?: string; hd?: string; hs?: string; hj?: string; t?: string }> }) {
  const me = await requireRole(["KEPALA_OPS", "SUPER_ADMIN", "OWNER"]);
  const bisaSerah = me.role !== "OWNER"; // Pemilik hanya memantau
  const sp = await searchParams;
  const asingQ = await staffRpc<{ id: string; kode: string; resi: string | null; manifestLain: string | null; manifest: string; cabang: string | null; pemindai: string | null; at: string }[]>("ops_asing_list");
  const asing = asingQ.data ?? [];
  const [q, dp, st, sg] = await Promise.all([
    staffRpc<{ menunggu: Tunggu[]; diserahkan: Beres[] }>("ops_tugas_serah"),
    staffRpc<{ driver: { id: string; nama: string; manifest: number; resi: number }[]; manifest: { id: string; kode: string; moda: Moda; status: string; asal: string | null; tujuan: string | null; resi: number; driverId: string | null; driverNama: string | null }[]; mengendap: number }>("ops_driver_papan"),
    staffRpc<{ siap: { id: string; resiNo: string; receiver: string; tujuan: string; koli: number; kg: number; gudang: string | null }[]; bermasalah: { id: string; resiNo: string; receiver: string; tujuan: string; catatan: string | null }[] }>("ops_stok"),
    me.role === "KEPALA_OPS" ? staffRpc<{ id: string; code: string; mode: string; origin: string; dest: string; resi: number; carrier: string | null }[]>("manifest_list", { p_status: "SEALED", p_limit: 50 }) : Promise.resolve({ data: [] as { id: string; code: string; mode: string; origin: string; dest: string; resi: number; carrier: string | null }[], error: null }),
  ]);
  const jp = await staffRpc<{ jemput: { id: string; resiNo: string; pengirim: string; alamat: string | null; asal: string; tujuan: string; koli: number; jadwal: string | null; waktu: string | null; driverId: string | null; driverNama: string | null }[]; driver: { id: string; nama: string; cabang: string | null; resi: number }[] }>("ops_jemput_papan");
  const jemput = jp.data?.jemput ?? [], jemputBaru = jemput.filter((j) => !j.driverId).length;
  const berangkat = sg.data ?? [];
  const drivers = dp.data?.driver ?? [], mans = dp.data?.manifest ?? [];
  const siap = st.data?.siap ?? [], bermasalah = st.data?.bermasalah ?? [];
  const maks = Math.max(1, ...drivers.map((d) => d.resi));
  const tunggu = q.data?.menunggu ?? [], beres = q.data?.diserahkan ?? [];
  const tab = ["serah", "driver", "stok"].includes(sp.t ?? "") ? (sp.t as string) : "serah";
  const Kepala = ({ ikon, judul, n, ket }: { ikon: "layers" | "truck" | "check" | "swap" | "alert" | "ship"; judul: string; n?: number; ket?: string }) => (
    <header className="sekhead"><span className="sekik"><Icon name={ikon} size={20} /></span><span className="sekjd"><h2>{judul}</h2>{ket && <small>{ket}</small>}</span>{n !== undefined && <span className="sekn">{n}</span>}</header>
  );
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <div className="pghead"><div><h1>Tugas operasional</h1><p className="muted">Serahkan manifest siap kirim ke PIC, dan tugaskan jemputan serta manifest ke Driver.</p></div><Link className="btn ghost sm" href="/app/lokasi-driver"><Icon name="pin" size={18} /> Posisi driver</Link></div>
      {asing.length > 0 && (
        <section className="card stack" aria-label="Barang di luar manifest" style={{ gap: 8, borderColor: "var(--st-bad, #be123c)" }}>
          <b><Icon name="alert" size={18} /> {asing.length} barang di luar manifest perlu ditindak</b>
          <p className="muted" style={{ margin: 0 }}>PIC memindai barang yang tidak ada di surat jalan. Barang tetap diangkut; tentukan masuk manifest apa dan catat tindak lanjutnya.</p>
          {asing.slice(0, 20).map((a) => (
            <form key={a.id} action={tindakAsing} className="card stack" style={{ gap: 6 }}>
              <input type="hidden" name="id" value={a.id} />
              <span><b className="mono">{a.resi ?? a.kode}</b> <small className="muted">dipindai di manifest {a.manifest}{a.cabang ? ` · ${a.cabang}` : ""}{a.pemindai ? ` · oleh ${a.pemindai}` : ""}{a.manifestLain ? ` · tercatat di ${a.manifestLain}` : " · tidak terdaftar di manifest mana pun"}</small></span>
              {bisaSerah && (<><input name="catatan" required minLength={5} placeholder="Tindak lanjut: masuk manifest mana, sudah dikonfirmasi ke siapa" aria-label="Tindak lanjut" autoComplete="off" />
                <TombolKonfirmasi className="btn sm" judul="Tutup laporan ini?" pesan="Catatan tindak lanjut Anda tersimpan di riwayat." labelYa="Ya, tutup" steps={["Menyimpan…"]}>Catat tindak lanjut</TombolKonfirmasi></>)}
            </form>))}
        </section>)}
      <StatRow items={[{ ikon: "layers", n: tunggu.length, label: "Menunggu diserahkan", sub: tunggu.length ? "Serahkan ke PIC" : "Semua sudah diserahkan", warm: tunggu.length > 0 }, { ikon: "check", n: beres.length, label: "Sudah diserahkan", sub: "20 terakhir" }]} />
      <div className="card stack" style={{ gap: 6 }}>
        <b>Yang perlu kamu lakukan</b>
        {bisaSerah && jemputBaru > 0 ? (<><Link className="btn block" href="/app/operasi?t=driver">Tugaskan Driver untuk jemput</Link><small className="muted">{jemputBaru} barang menunggu dijemput, belum ada Driver.</small></>)
          : me.role === "KEPALA_OPS" && berangkat.length > 0 ? (<><Link className="btn block" href={`/app/manifest/${berangkat[0]!.id}`}>Berangkatkan manifest {berangkat[0]!.code}</Link><small className="muted">{berangkat.length} manifest siap berangkat.</small></>)
          : tunggu.length > 0 ? (<><Link className="btn block" href="/app/operasi?t=serah">Serahkan manifest ke PIC</Link><small className="muted">{tunggu.length} manifest menunggu diserahkan.</small></>)
          : <p className="muted" style={{ margin: 0 }}>Tidak ada tugas mendesak.</p>}
      </div>
      <nav className="chips kapsul" aria-label="Bagian tugas">
        {[{ k: "serah", t: "Serahkan ke PIC", n: tunggu.length + berangkat.length }, { k: "driver", t: "Tugaskan driver", n: mans.length + jemputBaru }, { k: "stok", t: "Masalah stok", n: bermasalah.length }].map((x) => (
          <Link key={x.k} href={`/app/operasi?t=${x.k}`} className={`chip ${tab === x.k ? "on" : ""}`} aria-current={tab === x.k ? "page" : undefined}>{x.t} <span className="pill">{x.n}</span></Link>
        ))}
      </nav>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {(sp.e || q.error) && <div className="err" role="alert">{sp.e ?? q.error}</div>}

      {tab === "serah" && me.role === "KEPALA_OPS" && (
        <section className="card sek" aria-label="Manifest siap berangkat">
          <Kepala ikon="ship" judul="Siap berangkat" n={berangkat.length} ket="Manifest yang sudah diikat Kasir masuk di sini otomatis. Buka, lalu catat keberangkatan" />
          {berangkat.length === 0 && <p className="sekkosong">Belum ada manifest yang siap berangkat.</p>}
          <ul className="sekdaftar">{berangkat.map((m) => (
            <li key={m.id}><Link href={`/app/manifest/${m.id}`} className="sekitem">
              <div className="sekbaris"><b className="mono">{m.code}</b><span className="pill wait">Siap berangkat</span></div>
              <p className="sekmeta">{m.origin} → {m.dest}<br />{m.resi} resi{m.carrier ? ` · ${m.carrier}` : ""}</p>
            </Link></li>))}</ul>
        </section>
      )}

      {tab === "stok" && (
      <section className="card sek" aria-label="Stok siap kirim">
        <Kepala ikon="layers" judul="Stok siap kirim" n={siap.length} ket="Lolos QC di gudang. Masuk otomatis, tanpa serah manual" />
        {siap.length === 0 && <p className="sekkosong">Belum ada stok siap kirim.</p>}
        <Daftar p={sp.hs} param="hs" path="/app/operasi" params={{ hal: sp.hal, hd: sp.hd, t: "stok" }} satuan="resi" kelas="sekdaftar" ukuran={6} tanpaSaring items={siap.map((x) => (
          <Link key={x.id} href={`/app/resi/${x.id}`} className="sekitem">
            <div className="sekbaris"><b className="mono">{x.resiNo}</b><span className="pill done">Siap kirim</span></div>
            <p className="sekmeta">{x.receiver} · {x.tujuan}<br />{x.koli} koli · {Number(x.kg).toLocaleString("id-ID")} kg{x.gudang ? ` · ${x.gudang}` : ""}</p>
          </Link>))} />
      </section>
      )}

      {tab === "stok" && (
      <section className="card sek" aria-label="Stok bermasalah">
        <Kepala ikon="alert" judul="Stok bermasalah" n={bermasalah.length} ket="Rusak, kurang, atau ada kendala. Otomatis masuk di sini" />
        {bermasalah.length === 0 && <p className="sekkosong">Tidak ada barang bermasalah.</p>}
        <ul className="sekdaftar">{bermasalah.map((x) => (
          <li key={x.id}><Link href={`/app/resi/${x.id}`} className="sekitem">
            <div className="sekbaris"><b className="mono">{x.resiNo}</b><span className="pill bad">Bermasalah</span></div>
            <p className="sekmeta">{x.receiver} · {x.tujuan}{x.catatan ? <><br />{x.catatan}</> : null}</p>
          </Link></li>))}</ul>
      </section>
      )}


      {tab === "serah" && (
      <section id="serah" className="card sek" aria-label="Manifest menunggu diserahkan">
        <Kepala ikon="swap" judul="Menunggu diserahkan ke PIC" n={tunggu.length} ket="Sistem memilih PIC yang cocok otomatis" />
        {tunggu.length === 0 && <p className="sekkosong">Tidak ada manifest yang menunggu.</p>}
        <Daftar p={sp.hal} path="/app/operasi" params={{ t: "serah" }} satuan="manifest" kelas="sekdaftar" items={tunggu.map((m) => (
            <article key={m.id} className="sekitem">
              <div className="sekbaris"><b className="mono">{m.kode}</b><span className="pill wait">{m.tujuanSj ? JALUR[m.tujuanSj] ?? m.tujuanSj : "PIC"}</span></div>
              <p className="sekmeta">{m.asal ?? "-"} → {m.tujuan ?? "-"}<br />{MODA_LABEL[m.moda]} · {m.resi} resi{m.sealedAt ? ` · disegel ${tanggalWaktu(m.sealedAt)}` : ""}</p>
              {!bisaSerah
                ? <p className="hint">{m.picNama ? `Akan diserahkan ke ${m.picNama}.` : "Belum ada PIC yang cocok."}</p>
                : m.picNama
                ? <form action={serahkanManifest}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="pic" value={m.picId ?? ""} /><SubmitButton className="btn green block" steps={["Menyerahkan…"]}><Icon name="swap" size={18} /> Serahkan ke {m.picNama}</SubmitButton></form>
                : <p className="hint" role="status">Belum ada PIC {m.tujuanSj ? (JALUR[m.tujuanSj] ?? "").replace("PIC ", "") : ""} aktif di cabang ini. Minta Super Admin menambahkan akun PIC.</p>}
            </article>
          ))} />
      </section>
      )}

      {tab === "driver" && (
        <section className="card sek" aria-label="Jemput barang">
          <Kepala ikon="truck" judul="Jemput barang" n={jemput.length} ket={bisaSerah ? "Driver hanya melihat jemputan yang Anda tugaskan kepadanya" : "Penugasan oleh Kepala Operasional"} />
          {jp.error && <div className="err" role="alert">{jp.error}</div>}
          {jemput.length === 0 && <p className="sekkosong">Tidak ada barang yang menunggu dijemput.</p>}
          <Daftar p={sp.hj} param="hj" path="/app/operasi" params={{ t: "driver" }} satuan="resi" kelas="sekdaftar" ukuran={6} tanpaSaring items={jemput.map((j) => (
            <div key={j.id} className="sekitem tgsitem">
              <div className="tgshead"><Link href={`/app/resi/${j.id}`}><b className="mono">{j.resiNo}</b></Link><span className={`pill ${j.driverNama ? "go" : "wait"}`}>{j.driverNama ?? "Belum ada Driver"}</span></div>
              <p className="sekmeta">{j.pengirim} · {j.alamat ?? "Alamat jemput belum diisi"}<br />{j.koli} koli{j.jadwal ? ` · jadwal ${j.jadwal.split("-").reverse().join("-")}${j.waktu ? ` ${j.waktu.toLowerCase()}` : ""}` : ""} · {j.asal} → {j.tujuan}</p>
              {bisaSerah && <TugasDriverSheet id={j.id} kode={j.resiNo} driverId={j.driverId} drivers={jp.data?.driver ?? []} aksi={tugaskanJemput} satuan="jemputan" />}
            </div>))} />
        </section>)}

      {tab === "driver" && bisaSerah && (
        <section className="card sek" aria-label="Tugaskan manifest ke Driver">
          <Kepala ikon="truck" judul="Tugaskan ke Driver" n={mans.length} ket="Pilih Driver untuk tiap manifest siap kirim" />
          {mans.length === 0 && <p className="sekkosong">Tidak ada manifest siap kirim.</p>}
          <Daftar p={sp.hd} param="hd" path="/app/operasi" params={{ hal: sp.hal, t: "driver" }} satuan="manifest" kelas="sekdaftar" ukuran={6} tanpaSaring items={mans.map((m) => (
            <div key={m.id} className="sekitem tgsitem">
              <div className="tgshead"><b className="mono">{m.kode}</b><span className={`pill ${m.driverNama ? "go" : "wait"}`}>{m.driverNama ?? "Belum ada Driver"}</span></div>
              <p className="tgsrute"><span>{m.asal ?? "-"}</span><Icon name="arrow" size={16} /><span>{m.tujuan ?? "-"}</span></p>
              <p className="sekmeta">{MODA_LABEL[m.moda]} · {m.resi} resi</p>
              <TugasDriverSheet id={m.id} kode={m.kode} driverId={m.driverId ?? null} drivers={drivers} aksi={tugaskanDriver} />
            </div>))} />
        </section>)}

      {tab === "driver" && (
      <section className="card sek" aria-label="Beban Driver">
        <Kepala ikon="layers" judul="Beban Driver" n={drivers.length} />
        {(dp.data?.mengendap ?? 0) > 0 && <p className="hint" role="status">{dp.data!.mengendap} resi sudah lebih dari 3 hari di gudang dan belum masuk manifest.</p>}
        {drivers.length === 0 ? <p className="sekkosong">Belum ada akun Driver aktif di cabang ini.</p> : (
          <ul className="sekdaftar">{drivers.map((d) => <li key={d.id} className="sekitem"><div className="sekbaris"><b>{d.nama}</b><small>{d.manifest} manifest · {d.resi} resi</small></div><span className="sekbar" aria-hidden><i style={{ width: `${Math.max(4, Math.round((d.resi / maks) * 100))}%` }} /></span></li>)}</ul>
        )}
        <Link className="btn ghost" href="/app/armada">Lihat driver bebas dan bertugas</Link>
      </section>
      )}

      {tab === "serah" && beres.length > 0 && (
        <section className="card sek" aria-label="Manifest sudah diserahkan">
          <Kepala ikon="check" judul="Sudah diserahkan" n={beres.length} ket="20 terakhir" />
          <ul className="sekdaftar">
            {beres.map((m) => <li key={m.id} className="sekitem"><div className="sekbaris"><b className="mono">{m.kode}</b><small>{m.at ? tanggalWaktu(m.at) : ""}</small></div><p className="sekmeta">{MODA_LABEL[m.moda]} · {m.tujuan ?? "-"} → {m.picNama ?? "PIC"}</p></li>)}
          </ul>
        </section>
      )}
    </main>
  );
}
