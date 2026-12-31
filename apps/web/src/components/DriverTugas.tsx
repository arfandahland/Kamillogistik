import Link from "next/link";
import { muatKapal } from "@/app/app/manifest/actions";
import SubmitButton from "./SubmitButton";
import Daftar from "@/components/Daftar";
import Icon from "@/components/Icon";
import StatRow from "@/components/StatRow";
import TugasKartu, { type Tugas } from "@/components/TugasKartu";
import { waNumber } from "@/lib/publicRpc";
import { hpTampil } from "@/lib/brand";

export type DriverTugasData = {
  jemput: { id: string; resiNo: string; pengirim: string; hpPengirim: string | null; alamat: string | null; penerima: string; tujuan: string; isi: string | null; jumlah: number; jadwal: string | null; waktu: string | null; dibuat: string; saya: boolean }[];
  keGudang: { id: string; resiNo: string; pengirim: string; asal: string; dibuat: string }[];
  antar: { id: string; resiNo: string; penerima: string; hpPenerima: string | null; alamat: string | null; lunas: boolean; dibuat: string }[];
  menunggu: number;
};
const peta = (a: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a)}`;
const WAKTU: Record<string, string> = { PAGI: "pagi", SIANG: "siang", SORE: "sore" };
const tgl = (s: string | null) => (s ? new Date(s + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long" }) : "Tanpa jadwal");

/** Beranda Driver: hanya tugas. Jemputan muncul setelah ditugaskan Kepala Operasional. */
export type ManifestSaya = { id: string; kode: string; moda: string; status: string; tujuan: string | null; at: string | null; tanpaGerai?: boolean; resi: { id: string; resiNo: string }[] };
export default function DriverTugas({ d, pesanan, manifest = [], galat, ok, tab = "jemput", hal }: { d: DriverTugasData; pesanan: Tugas[]; manifest?: ManifestSaya[]; galat?: string | null; ok?: string; tab?: string; hal?: string }) {
  return (
    <section className="hub stack wrap" aria-label="Tugas driver">
      <h1 className="sr-only">Tugas driver</h1>
      <StatRow items={[
        { ikon: "pin", n: d.jemput.length + pesanan.length, label: "Perlu dijemput", warm: d.jemput.length + pesanan.length > 0 },
        { ikon: "box", n: d.keGudang.length, label: "Antar ke gudang" },
        { ikon: "truck", n: d.antar.length, label: "Antar ke penerima" },
        { ikon: "swap", n: d.menunggu, label: "Menunggu diterima", href: "/app/serah", warm: d.menunggu > 0, sub: d.menunggu > 0 ? "Ketuk untuk terima" : undefined },
      ]} />
      <nav className="chips kapsul tiga" aria-label="Jenis tugas">
        {[{ k: "jemput", t: "Jemput", n: d.jemput.length + pesanan.length }, { k: "gudang", t: "Dijemput", n: d.keGudang.length }, { k: "antar", t: "Antar", n: d.antar.length }].map((x) => (
          <Link key={x.k} href={`/app?t=${x.k}`} className={`chip ${tab === x.k ? "on" : ""}`} aria-current={tab === x.k ? "page" : undefined}>{x.t} <span className="pill">{x.n}</span></Link>
        ))}
      </nav>
      {ok && <div className="ok" role="status">{ok}</div>}
      {galat && <div className="err" role="alert">{galat}</div>}

      <Link href="/app/sj-driver" className="btn ghost block"><Icon name="file" size={18} /> Surat jalan saya (QR untuk PIC)</Link>
      {manifest.length > 0 && (
        <section className="card hubcard stack" style={{ gap: 6 }} aria-label="Manifest ditugaskan">
          <h2 style={{ margin: 0 }}>Manifest ditugaskan kepada Anda</h2>
          <ul className="rows">{manifest.map((m) => <li key={m.id} className="mfrow"><Link href={`/app/manifest/${m.id}`}><b>{m.kode}</b><small>{m.tujuan ?? "-"} · {m.resi.length} resi</small></Link><span className="mfaksi"><span className="pill go">{m.status === "IN_TRANSIT" ? "Berjalan" : "Siap berangkat"}</span><Link className="btn ghost" href={`/app/manifest/${m.id}/surat-jalan`}>Surat jalan QR</Link></span>
            {m.tanpaGerai && (m.status === "SEALED" ? (
              <form action={muatKapal} className="stack" style={{ gap: 6, flexBasis: "100%" }}>
                <input type="hidden" name="manifest" value={m.id} />
                <p className="hint" style={{ margin: 0 }}>Kota ini tidak punya cabang: antar ke kapal saja. Di tujuan, vendor yang mengambil.</p>
                <label className="check"><input type="checkbox" required /> Semua barang sudah saya muat ke kapal</label>
                <SubmitButton className="btn green block" steps={["Mencatat muatan…"]}>Sudah dimuat ke kapal</SubmitButton>
              </form>
            ) : <p className="hint" style={{ margin: 0, flexBasis: "100%" }}>Menunggu Kasir menyegel manifest sebelum dimuat ke kapal.</p>)}
          </li>)}</ul>
          <Link className="btn green block" href="/app/pindai">Pindai manifest</Link>
          <p className="muted small" style={{ margin: 0 }}>Kepala Operasional yang menugaskan. Resi di dalamnya: {manifest.flatMap((m) => m.resi).slice(0, 6).map((r) => r.resiNo).join(", ")}{manifest.reduce((a, m) => a + m.resi.length, 0) > 6 ? ", …" : ""}</p>
        </section>)}
      {tab === "jemput" && <div className="card hubcard stack" style={{ gap: 8 }}>
        <h2 style={{ margin: 0 }}>Jemput barang</h2>
        <p className="muted small" style={{ margin: 0 }}>Tugas muncul setelah ditugaskan Kepala Operasional.</p>
        {d.jemput.length === 0 && pesanan.length === 0 && <p className="muted" style={{ margin: 0 }}>Belum ada barang yang perlu dijemput.</p>}
        <Link className="btn green block" href="/app/catat">Catat barang ke Kasir</Link>
        {d.jemput.map((j) => { const w = waNumber(j.hpPengirim ?? ""); return (
          <article key={j.id} className="card stack" style={{ gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{j.resiNo}</b><span className="muted">{tgl(j.jadwal)}{j.waktu ? ` · ${WAKTU[j.waktu] ?? ""}` : ""}</span></div>
            <div><b>{j.pengirim}</b>{j.hpPengirim ? <span className="muted"> · {hpTampil(j.hpPengirim)}</span> : null}</div>
            <div>{j.alamat ?? "Alamat jemput belum diisi"} <span className="muted">→ {j.tujuan}</span></div>
            <div className="muted">{j.isi ?? "Isi barang belum dicatat"} · {j.jumlah} koli</div>
            <Link className="btn green block" href={`/app/resi/${j.id}`}>Jemput sekarang</Link>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {j.alamat && <a className="btn ghost" href={peta(j.alamat)} target="_blank" rel="noopener noreferrer">Buka peta</a>}
              {w && <a className="btn ghost" href={`https://wa.me/${w}?text=${encodeURIComponent(`Halo ${j.pengirim.split(" ")[0]}, saya driver Kamil Logistik untuk resi ${j.resiNo}. Boleh dipastikan Anda ada di lokasi?`)}`} target="_blank" rel="noopener noreferrer">Chat pengirim</a>}
            </div>
            <details className="lainnya"><summary>Lainnya</summary>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
                <Link className="btn ghost" href={`/app/resi/${j.id}#kendala`}>Lapor kendala</Link>
              </div>
            </details>
          </article>); })}
        {pesanan.length > 0 && <h3 style={{ margin: "6px 0 0" }}>Pesanan jemput dari pelanggan</h3>}
        {pesanan.map((t) => <TugasKartu key={t.id} t={t} />)}
      </div>}

      {tab === "gudang" && <div className="card hubcard stack" style={{ gap: 6 }}>
        <h2 style={{ margin: 0 }}>Barang yang sudah dijemput</h2>
        <p className="muted small" style={{ margin: 0 }}>Antar ke gudang cabang, lalu serahkan lewat tombol Serah ke gudang di halaman resi.</p>
        {d.keGudang.length === 0 ? <p className="muted" style={{ margin: 0 }}>Tidak ada.</p> : <Daftar tag="ul" kelas="rows" p={hal} path="/app" params={{ t: "gudang" }} satuan="resi" ukuran={8} tanpaCari tanpaSaring items={d.keGudang.map((r) => <li key={r.id}><Link href={`/app/resi/${r.id}`}><b>{r.resiNo}</b><small>{r.pengirim} · dari {r.asal}</small></Link></li>)} />}
      </div>}

      {tab === "antar" && <div className="card hubcard stack" style={{ gap: 6 }}>
        <h2 style={{ margin: 0 }}>Antar ke penerima</h2>
        <p className="muted small" style={{ margin: 0 }}>Setelah barang sampai, ketuk Bukti terima: foto barang, tanda tangan penerima, dan kondisi barang.</p>
        {d.antar.length === 0 ? <p className="muted" style={{ margin: 0 }}>Tidak ada barang yang sedang diantar.</p> : <Daftar tag="ul" kelas="rows" p={hal} path="/app" params={{ t: "antar" }} satuan="resi" ukuran={8} tanpaCari tanpaSaring items={d.antar.map((r) => { const w = waNumber(r.hpPenerima ?? ""); return (
          <li key={r.id} className="mfrow"><Link href={`/app/resi/${r.id}`}><b>{r.resiNo}{r.lunas === false && <span className="pill bad" style={{ marginLeft: 6 }}>BELUM LUNAS</span>}</b><small>{r.penerima}{r.alamat ? ` · ${r.alamat}` : ""}</small></Link>
            <div className="mfaksi">
            <Link className="btn green" href={`/app/resi/${r.id}#bukti`}>Bukti terima</Link>
            <Link className="mini" href={`/app/resi/${r.id}#kendala`} aria-label={`Lapor kendala ${r.resiNo}`}><Icon name="alert" size={16} /></Link>
            {r.alamat && <a className="mini" href={peta(r.alamat)} target="_blank" rel="noopener noreferrer" aria-label={`Buka peta ${r.resiNo}`}><Icon name="pin" size={16} /></a>}
            {w && <a className="mini" href={`https://wa.me/${w}?text=${encodeURIComponent(`Halo ${r.penerima.split(" ")[0]}, driver Kamil Logistik membawa kiriman resi ${r.resiNo}. Boleh dipastikan Anda ada di lokasi?`)}`} target="_blank" rel="noopener noreferrer" aria-label={`Chat penerima ${r.resiNo}`}><Icon name="chat" size={16} /></a>}
            </div>
          </li>); })} />}
      </div>}
    </section>
  );
}
