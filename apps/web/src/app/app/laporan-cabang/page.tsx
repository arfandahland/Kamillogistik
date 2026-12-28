import type { Metadata } from "next";
import Link from "next/link";
import Pager from "@/components/Pager";
import PrintButton from "@/components/PrintButton";
import SubmitButton from "@/components/SubmitButton";
import { rupiah, tanggal, tanggalWaktu } from "@/lib/brand";
import { halamanDari } from "@/lib/halaman";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { kirimLaporan } from "./actions";

export const metadata: Metadata = { title: "Laporan cabang" };

type Isi = Record<"resiDibuat" | "resiBatal" | "omset" | "sampaiTujuan" | "kendalaBaru" | "kendalaTerbuka" | "tutupKas" | "uangKas" | "selisihKas" | "karyawan" | "kehadiran", number>;
type Satu = { jenis: "HARIAN" | "BULANAN"; periode: string; isi: Isi; kirim: { at: string; catatan: string | null } | null };
type Masuk = { id: string; cabang: string; jenis: "HARIAN" | "BULANAN"; periode: string; isi: Isi; catatan: string | null; oleh: string | null; at: string };

const bulan = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("id-ID", { month: "long", year: "numeric", timeZone: "UTC" });
const judul = (j: string, p: string) => (j === "HARIAN" ? `Harian, ${tanggal(p)}` : `Bulanan, ${bulan(p)}`);

function Angka({ j, x }: { j: string; x: Isi }) {
  const baris: [string, string | number][] = [
    ["Resi dibuat", x.resiDibuat], ["Resi batal", x.resiBatal], ["Omset (di luar PPN)", rupiah(x.omset)], ["Barang sampai tujuan", x.sampaiTujuan],
    ["Kendala baru", x.kendalaBaru], ["Kendala masih terbuka", x.kendalaTerbuka], ["Tutup kas", `${x.tutupKas} kali`], ["Uang tutup kas", rupiah(x.uangKas)],
    ["Selisih kas", `${x.selisihKas} kali`], [j === "HARIAN" ? "Hadir" : "Jumlah kehadiran", j === "HARIAN" ? `${x.kehadiran} dari ${x.karyawan} orang` : `${x.kehadiran} kali (${x.karyawan} orang)`],
  ];
  return <dl className="infogrid">{baris.map(([t, n]) => <div key={t}><dt>{t}</dt><dd className="mono">{n}</dd></div>)}</dl>;
}

export default async function LaporanCabang({ searchParams }: { searchParams: Promise<{ j?: string; t?: string; hal?: string; ok?: string; e?: string }> }) {
  const me = await requireRole(["KEPALA_CABANG", "SUPER_ADMIN", "OWNER", "FINANCE"]);
  const sp = await searchParams;

  if (me.role !== "KEPALA_CABANG") {
    const r = await staffRpc<Masuk[]>("laporan_cabang_masuk");
    const pg = halamanDari(r.data ?? [], sp.hal);
    return (
      <main className="wrap stack">
        <h1>Laporan dari cabang</h1>
        {r.error && <div className="err" role="alert">{r.error}</div>}
        {pg.tampil.length === 0 && !r.error && <p className="muted">Belum ada laporan yang dikirim Kepala Cabang.</p>}
        {pg.tampil.map((x) => (
          <details key={x.id} className="card">
            <summary style={{ cursor: "pointer" }}>▾ <b>{x.cabang}</b> · {judul(x.jenis, x.periode)} <span className="muted small">· dikirim {tanggalWaktu(x.at)}{x.oleh ? ` oleh ${x.oleh}` : ""}</span></summary>
            <Angka j={x.jenis} x={x.isi} />
            {x.catatan && <p style={{ margin: "8px 0 0" }}>Catatan: {x.catatan}</p>}
          </details>
        ))}
        <Pager h={pg} path="/app/laporan-cabang" params={{}} satuan="laporan" />
      </main>
    );
  }

  const jenis = sp.j === "BULANAN" ? "BULANAN" : "HARIAN";
  const hari = new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);
  const tgl = /^\d{4}-\d{2}-\d{2}$/.test(sp.t ?? "") && sp.t! <= hari ? sp.t! : hari;
  const r = await staffRpc<Satu>("kacab_laporan", { p_jenis: jenis, p_tanggal: tgl });
  return (
    <main className="wrap stack">
      <h1>Laporan cabang</h1>
      <p className="muted" style={{ marginTop: -8 }}>{me.branchName ?? "Cabang"} · kirim ke pusat setelah diperiksa.</p>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {sp.e && <div className="err" role="alert">{sp.e}</div>}
      <nav className="chips noprint" aria-label="Jenis laporan">
        <Link className={`chip ${jenis === "HARIAN" ? "on" : ""}`} href="/app/laporan-cabang?j=HARIAN">Harian</Link>
        <Link className={`chip ${jenis === "BULANAN" ? "on" : ""}`} href="/app/laporan-cabang?j=BULANAN">Bulanan</Link>
      </nav>
      <form className="card noprint" action="/app/laporan-cabang" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "end" }}>
        <input type="hidden" name="j" value={jenis} />
        <label className="field" style={{ flex: "1 1 180px" }}><span>{jenis === "HARIAN" ? "Tanggal" : "Tanggal mana pun di bulan itu"}</span><input type="date" name="t" defaultValue={tgl} max={hari} required /></label>
        <button className="btn ghost">Tampilkan</button>
      </form>
      {r.error && <div className="err" role="alert">{r.error}</div>}
      {r.data && (<>
        <section className="card stack" style={{ gap: 8 }}>
          <h2 style={{ margin: 0 }}>{judul(jenis, r.data.periode)}</h2>
          <Angka j={jenis} x={r.data.isi} />
          {r.data.kirim && <p className="small muted" style={{ margin: 0 }}>Sudah dikirim {tanggalWaktu(r.data.kirim.at)}. Mengirim lagi akan menggantinya dengan angka terbaru.</p>}
        </section>
        <form action={kirimLaporan} className="card stack noprint" style={{ gap: 8 }}>
          <input type="hidden" name="jenis" value={jenis} />
          <input type="hidden" name="tanggal" value={tgl} />
          <label className="field"><span>Catatan untuk pusat (boleh kosong)</span><textarea name="catatan" rows={3} maxLength={500} defaultValue={r.data.kirim?.catatan ?? ""} /></label>
          <SubmitButton>{r.data.kirim ? "Kirim ulang ke pusat" : "Kirim ke pusat"}</SubmitButton>
        </form>
        <div className="noprint"><PrintButton label="Cetak laporan" /></div>
        <Link className="small" href="/app/marketing/laporan">Lihat penjualan per marketing</Link>
      </>)}
    </main>
  );
}
