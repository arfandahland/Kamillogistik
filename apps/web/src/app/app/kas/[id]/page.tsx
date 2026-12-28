import type { Metadata } from "next";
import BackLink from "@/components/BackLink";
import PrintButton from "@/components/PrintButton";
import KopDok from "@/components/KopDok";
import SubmitButton from "@/components/SubmitButton";
import TombolKonfirmasi from "@/components/ui/Konfirmasi";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { rupiah, tanggal, tanggalWaktu } from "@/lib/brand";
import { KATEGORI_PENGELUARAN } from "@/lib/pengeluaran";
import { PILL_KAS, ST_KAS, TINDAKAN_BA } from "@/lib/kas";
import { ajukanBA, cocokkanKas, kirimPesanKas, putuskanBA } from "../actions";

export const metadata: Metadata = { title: "Rincian Tutup Kas" };
export const dynamic = "force-dynamic";

type BA = { id: string; nomor: string; tindakan: string; jumlah: number; uraian: string; status: "DIAJUKAN" | "DISETUJUI" | "DITOLAK"; dibuatOleh: string; dibuatAt: string; milikSaya: boolean; diputusOleh: string | null; diputusAt: string | null; catatanPutusan: string | null };
type D = { id: string; cabang: string; tanggal: string; tutupAt: string; kasir: string; status: string; tunaiSistem: number; transfer: number; tunaiHitung: number; selisih: number; catatan: string | null;
  catatanFinance: string | null; dicocokkanOleh: string | null; dicocokkanAt: string | null;
  transaksi: { at: string; metode: string; jumlah: number; referensi: string | null; batal: boolean; resiNo: string | null }[];
  pengeluaran: { kategori: string; jumlah: number; ket: string | null; caraBayar: string | null }[];
  pesan: { oleh: string; peran: string; isi: string; at: string }[]; berita: BA[] };

const Baris = ({ k, v }: { k: string; v: string }) => <li style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><span>{k}</span><b className="mono">{v}</b></li>;

/** Cek silang satu penutupan kas: transaksi, pengeluaran hari itu, tanya jawab, dan berita acara. */
export default async function RincianKas({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; e?: string }> }) {
  const me = await requireRole(["MITRA_POS", "FINANCE", "SUPER_ADMIN", "OWNER"]);
  const { id } = await params, sp = await searchParams;
  const q = await staffRpc<D>("kas_detail", { p_id: id });
  const k = q.data;
  if (!k) return <main className="wrap narrow stack" style={{ paddingTop: 8 }}><BackLink href="/app/kas" ke="kas" /><div className="err" role="alert">{q.error ?? "Penutupan kas tidak ditemukan."}</div></main>;
  const pusat = me.role === "FINANCE" || me.role === "SUPER_ADMIN";
  const penyetuju = me.role === "SUPER_ADMIN" || me.role === "OWNER";
  const selisih = k.status === "SELISIH";
  const aktif = k.berita.find((b) => b.status !== "DITOLAK");
  const tunaiKeluar = k.pengeluaran.filter((p) => p.caraBayar === "TUNAI").reduce((a, p) => a + Number(p.jumlah), 0);
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink href="/app/kas" ke="kas" />
      <div className="pghead"><div><h1>{k.cabang} · {tanggal(k.tanggal)}</h1><p className="muted">Ditutup {k.kasir} · {tanggalWaktu(k.tutupAt)}</p></div></div>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}{sp.e && <div className="err" role="alert">{sp.e}</div>}
      <section className="card stack" style={{ gap: 6 }} aria-label="Angka penutupan">
        <div><span className={`pill ${PILL_KAS[k.status] ?? ""}`}>{ST_KAS[k.status] ?? k.status}</span></div>
        <ul className="rows">
          <Baris k="Tunai menurut sistem" v={rupiah(k.tunaiSistem)} /><Baris k="Tunai dihitung" v={rupiah(k.tunaiHitung)} />
          <Baris k="Selisih" v={rupiah(k.selisih)} /><Baris k="Transfer (cocokkan dengan mutasi)" v={rupiah(k.transfer)} />
          {tunaiKeluar > 0 && <Baris k="Pengeluaran tunai hari itu" v={rupiah(tunaiKeluar)} />}
        </ul>
        {k.catatan && <div>Catatan Kasir: {k.catatan}</div>}
        {k.dicocokkanAt && <small className="muted">Diperiksa {k.dicocokkanOleh} · {tanggalWaktu(k.dicocokkanAt)}{k.catatanFinance ? ` · ${k.catatanFinance}` : ""}</small>}
      </section>
      <section className="card stack" style={{ gap: 4 }} aria-label="Transaksi">
        <details open={selisih}><summary style={{ cursor: "pointer" }}>▾ {k.transaksi.length} pembayaran pada penutupan ini</summary>
          <ul className="rows">{k.transaksi.map((t, i) => <li key={i}><div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><span className="mono">{t.resiNo ?? "—"}</span><b className="mono">{rupiah(t.jumlah)}</b></div><small className="muted">{t.metode === "TUNAI" ? "Tunai" : "Transfer"}{t.referensi ? ` · ${t.referensi}` : ""} · {tanggalWaktu(t.at)}{t.batal ? " · DIBATALKAN" : ""}</small></li>)}</ul>
        </details>
        <details><summary style={{ cursor: "pointer" }}>▾ {k.pengeluaran.length} pengeluaran cabang pada tanggal ini</summary>
          <ul className="rows">{k.pengeluaran.map((p, i) => <li key={i}><div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><span>{KATEGORI_PENGELUARAN[p.kategori] ?? p.kategori}</span><b className="mono">{rupiah(p.jumlah)}</b></div><small className="muted">{p.caraBayar === "TUNAI" ? "Tunai" : p.caraBayar === "TRANSFER" ? "Transfer" : p.caraBayar === "KASBON" ? "Kasbon" : "Cara bayar belum dicatat"}{p.ket ? ` · ${p.ket}` : ""}</small></li>)}</ul>
        </details>
      </section>
      {(selisih || k.pesan.length > 0) && (
        <section className="card stack" style={{ gap: 6 }} aria-label="Tanya jawab">
          <b>Tanya jawab Finance dan Kasir</b>
          {k.pesan.length === 0 && <small className="muted">Belum ada pertanyaan.</small>}
          {k.pesan.map((p, i) => <div key={i}><small className="muted">{p.oleh} ({p.peran === "MITRA_POS" ? "Kasir" : "Finance"}) · {tanggalWaktu(p.at)}</small><div>{p.isi}</div></div>)}
          {selisih && me.role !== "OWNER" && (
            <form action={kirimPesanKas} className="stack" style={{ gap: 6 }}><input type="hidden" name="id" value={k.id} />
              <input name="isi" required minLength={3} maxLength={500} autoComplete="off" aria-label="Pesan" placeholder={pusat ? "Tanyakan transaksi yang tidak cocok" : "Jawab pertanyaan Finance"} />
              <SubmitButton className="btn ghost" steps={["Mengirim…"]}>Kirim</SubmitButton>
            </form>)}
        </section>)}
      {pusat && selisih && !aktif && (
        <>
          <form action={cocokkanKas} className="card stack" style={{ gap: 6 }}><input type="hidden" name="id" value={k.id} /><input type="hidden" name="dari" value="rincian" />
            <b>Ternyata salah catat atau nota tertinggal</b>
            <input name="catatan" required minLength={10} maxLength={500} autoComplete="off" aria-label="Penjelasan penyesuaian" placeholder="Jelaskan penyesuaiannya" />
            <SubmitButton className="btn green" steps={["Menyimpan…"]}>Selesaikan sebagai cocok</SubmitButton>
          </form>
          <details className="card admnew"><summary>Uang memang kurang atau lebih: buat berita acara</summary>
            <form action={ajukanBA} className="stack"><input type="hidden" name="id" value={k.id} />
              <div className="rbf"><label className="f" htmlFor="ba-t">Tindakan</label><select id="ba-t" name="tindakan" required defaultValue={k.selisih > 0 ? "KAS_LEBIH" : "DIBEBANKAN"}>{Object.entries(TINDAKAN_BA).filter(([v]) => (k.selisih > 0 ? v === "KAS_LEBIH" : k.selisih < 0 ? v !== "KAS_LEBIH" : true)).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
              <div className="rbf"><label className="f" htmlFor="ba-j">Jumlah (rupiah)</label><input id="ba-j" name="jumlah" inputMode="numeric" required defaultValue={Math.abs(k.selisih) || ""} /></div>
              <div className="rbf"><label className="f" htmlFor="ba-u">Uraian kejadian</label><textarea id="ba-u" name="uraian" required minLength={20} maxLength={1000} rows={4} /></div>
              <SubmitButton className="btn green" steps={["Mengajukan…"]}>Ajukan berita acara</SubmitButton>
            </form>
          </details>
        </>)}
      {k.berita.map((b) => (
        <section key={b.id} className="stack" aria-label={`Berita acara ${b.nomor}`}>
          {b.status === "DISETUJUI" && <div className="noprint resiact"><PrintButton label="Cetak berita acara" /></div>}
          <article className={b.status === "DISETUJUI" ? "docprint" : "card stack"}>
            {b.status === "DISETUJUI" && <KopDok />}
            <h2 style={{ margin: 0 }}>BERITA ACARA SELISIH KAS</h2>
            <div><b className="mono">{b.nomor}</b> · {b.status === "DIAJUKAN" ? "Menunggu persetujuan" : b.status === "DISETUJUI" ? "Disetujui" : "Ditolak"}</div>
            <table><tbody>
              <tr><th>Cabang</th><td>{k.cabang}</td></tr><tr><th>Tanggal kas</th><td>{tanggal(k.tanggal)}</td></tr><tr><th>Kasir</th><td>{k.kasir}</td></tr>
              <tr><th>Selisih sistem</th><td>{rupiah(k.selisih)}</td></tr><tr><th>Jumlah diputuskan</th><td>{rupiah(b.jumlah)}</td></tr><tr><th>Tindakan</th><td>{TINDAKAN_BA[b.tindakan] ?? b.tindakan}</td></tr>
              <tr><th>Diajukan</th><td>{b.dibuatOleh} · {tanggalWaktu(b.dibuatAt)}</td></tr>
              {b.diputusAt && <tr><th>Diputuskan</th><td>{b.diputusOleh} · {tanggalWaktu(b.diputusAt)}{b.catatanPutusan ? ` · ${b.catatanPutusan}` : ""}</td></tr>}
            </tbody></table>
            <p style={{ whiteSpace: "pre-wrap" }}>{b.uraian}</p>
            {b.status === "DISETUJUI" && (
              <div style={{ display: "flex", gap: 24, marginTop: 36 }}>
                {["Kasir", "Finance", "Manajer"].map((s) => <div key={s} style={{ flex: 1, textAlign: "center" }}><div style={{ height: 56, borderBottom: "1px solid #000" }} /><small>{s}</small></div>)}
              </div>)}
          </article>
          {b.status === "DIAJUKAN" && penyetuju && (b.milikSaya
            ? <p className="hint">Anda yang mengajukan. Persetujuan harus dari orang lain (Super Admin atau Pemilik).</p>
            : <div className="card stack" style={{ gap: 6 }}>
                <form action={putuskanBA}><input type="hidden" name="id" value={k.id} /><input type="hidden" name="ba" value={b.id} /><input type="hidden" name="putusan" value="setuju" />
                  <TombolKonfirmasi className="btn green" judul="Setujui berita acara ini?" pesan="Penutupan kas dinyatakan selesai sesuai tindakan yang tertulis." labelYa="Ya, setujui" steps={["Menyetujui…"]}>Setujui</TombolKonfirmasi></form>
                <form action={putuskanBA} className="stack" style={{ gap: 6 }}><input type="hidden" name="id" value={k.id} /><input type="hidden" name="ba" value={b.id} /><input type="hidden" name="putusan" value="tolak" />
                  <input name="catatan" required minLength={5} autoComplete="off" aria-label="Alasan penolakan" placeholder="Alasan jika ditolak" />
                  <SubmitButton className="btn ghost danger-outline" steps={["Menolak…"]}>Tolak</SubmitButton></form>
              </div>)}
        </section>))}
    </main>
  );
}
