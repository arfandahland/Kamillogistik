import type { Metadata } from "next";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import Daftar from "@/components/Daftar";
import FotoDokumen from "@/components/FotoDokumen";
import SubmitButton from "@/components/SubmitButton";
import StatRow from "@/components/StatRow";
import TombolKonfirmasi from "@/components/ui/Konfirmasi";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { rupiah, tanggal } from "@/lib/brand";
import { KATEGORI_PENGELUARAN } from "@/lib/pengeluaran";
import { catatPengeluaran, batalPengeluaran } from "./actions";

export const metadata: Metadata = { title: "Pengeluaran Cabang" };
export const dynamic = "force-dynamic";

type Isi = { total: number; perKategori: { kategori: string; jumlah: number }[]; perCabang: { cabang: string; jumlah: number }[];
  items: { id: string; tanggal: string; kategori: string; jumlah: number; ket: string | null; periode: string; status: string; alasanBatal: string | null; cabang: string; pencatat: string | null; adaFoto: boolean }[] };
const PERIODE: Record<string, string> = { HARIAN: "Harian", MINGGUAN: "Mingguan", BULANAN: "Bulanan" };

const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

/** Pengeluaran cabang: dicatat Admin Keuangan Cabang (opsional), dilihat Finance Pusat, Pemilik, dan Super Admin. */
export default async function Pengeluaran({ searchParams }: { searchParams: Promise<{ p?: string; ok?: string; e?: string; hal?: string }> }) {
  const me = await requireRole(["FINANCE_CABANG", "FINANCE", "SUPER_ADMIN", "OWNER"]);
  const sp = await searchParams;
  const bisaCatat = me.role === "FINANCE_CABANG" || me.role === "SUPER_ADMIN";
  const hariIni = new Date(), p = ["hari", "minggu", "bulan"].includes(sp.p ?? "") ? sp.p! : "bulan";
  const dari = new Date(hariIni); if (p === "minggu") dari.setDate(dari.getDate() - 6); else if (p === "bulan") dari.setDate(1);
  const q = await staffRpc<Isi>("pengeluaran_list", { p_dari: iso(dari), p_sampai: iso(hariIni), p_cabang: null });
  const d = q.data;
  const semuaCabang = me.role !== "FINANCE_CABANG";
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Pengeluaran cabang</h1><p className="muted">{bisaCatat ? "Catat pengeluaran cabang kapan pun diperlukan. Tidak wajib, tetapi semua yang dicatat langsung terlihat oleh Finance Pusat." : "Semua pengeluaran yang dicatat Admin Keuangan tiap cabang."}</p></div></div>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}{(sp.e || q.error) && <div className="err" role="alert">{sp.e ?? q.error}</div>}
      <nav className="chips kapsul" aria-label="Periode">
        {[["hari", "Hari ini"], ["minggu", "7 hari"], ["bulan", "Bulan ini"]].map(([k, t]) => <a key={k} href={`/app/pengeluaran?p=${k}`} className={`chip ${p === k ? "on" : ""}`} aria-current={p === k ? "page" : undefined}>{t}</a>)}
      </nav>
      {d && <StatRow items={[{ ikon: "cash", n: rupiah(d.total), label: "Total pengeluaran", sub: `${iso(dari)} sampai ${iso(hariIni)}` }, { ikon: "list", n: d.items.filter((x) => x.status === "AKTIF").length, label: "Catatan aktif" }]} />}
      {bisaCatat && (
        <details className="card admnew" open={!!sp.e}>
          <summary><Icon name="plus" size={20} /> Catat pengeluaran</summary>
          <form action={catatPengeluaran} className="stack">
            <div className="rbrow">
              <div className="rbf"><label className="f" htmlFor="pg-tgl">Tanggal</label><input id="pg-tgl" name="tanggal" type="date" required max={iso(hariIni)} defaultValue={iso(hariIni)} /></div>
              <div className="rbf"><label className="f" htmlFor="pg-per">Jenis catatan</label><select id="pg-per" name="periode" defaultValue="HARIAN">{Object.entries(PERIODE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
            </div>
            <div className="rbf"><label className="f" htmlFor="pg-kat">Kategori</label><select id="pg-kat" name="kategori" required defaultValue="BBM">{Object.entries(KATEGORI_PENGELUARAN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
            <div className="rbf"><label className="f" htmlFor="pg-jml">Jumlah (rupiah)</label><input id="pg-jml" name="jumlah" inputMode="numeric" required autoComplete="off" placeholder="Contoh: 250000" /></div>
            <div className="rbf"><label className="f" htmlFor="pg-ket">Keterangan (boleh kosong)</label><input id="pg-ket" name="ket" maxLength={300} autoComplete="off" placeholder="Contoh: bensin mobil box rute pelabuhan" /></div>
            <FotoDokumen bolehUnggah label="Foto nota (boleh kosong)" />
            <SubmitButton className="btn green" steps={["Menyimpan…"]}>Simpan pengeluaran</SubmitButton>
          </form>
        </details>)}
      {d && d.perKategori.length > 0 && (
        <section className="card stack" style={{ gap: 6 }} aria-label="Ringkasan per kategori">
          <b>Per kategori</b>
          <ul className="rows">{d.perKategori.map((k) => <li key={k.kategori} style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><span>{KATEGORI_PENGELUARAN[k.kategori] ?? k.kategori}</span><b className="mono">{rupiah(k.jumlah)}</b></li>)}</ul>
          {semuaCabang && d.perCabang.length > 0 && (<><b style={{ marginTop: 6 }}>Per cabang</b><ul className="rows">{d.perCabang.map((c) => <li key={c.cabang} style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><span>{c.cabang}</span><b className="mono">{rupiah(c.jumlah)}</b></li>)}</ul></>)}
        </section>)}
      {d && d.items.length > 0 && (
        <Daftar p={sp.hal} path="/app/pengeluaran" params={{ p }} satuan="catatan" kelas="stack" ukuran={10} items={d.items.map((x) => (
          <article key={x.id} className="card stack" style={{ gap: 4, opacity: x.status === "BATAL" ? 0.6 : 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{KATEGORI_PENGELUARAN[x.kategori] ?? x.kategori}</b><b className="mono">{rupiah(x.jumlah)}</b></div>
            <small className="muted">{tanggal(x.tanggal)} · {PERIODE[x.periode]}{semuaCabang ? ` · ${x.cabang}` : ""}{x.pencatat ? ` · ${x.pencatat}` : ""}{x.adaFoto ? " · ada foto nota" : ""}</small>
            {x.ket && <span>{x.ket}</span>}
            {x.status === "BATAL" ? <span className="pill bad">Dibatalkan: {x.alasanBatal}</span> : bisaCatat && (
              <form action={batalPengeluaran} className="stack" style={{ gap: 6 }}><input type="hidden" name="id" value={x.id} />
                <input name="alasan" required minLength={5} placeholder="Alasan jika dibatalkan" aria-label="Alasan pembatalan" autoComplete="off" />
                <TombolKonfirmasi bahaya className="btn ghost danger-outline sm" judul="Batalkan catatan pengeluaran ini?" pesan="Catatan tidak dihapus: tetap terlihat sebagai dibatalkan beserta alasannya." labelYa="Ya, batalkan" steps={["Membatalkan…"]}>Batalkan catatan</TombolKonfirmasi>
              </form>)}
          </article>))} />)}
      {d && d.items.length === 0 && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="cash" size={28} /></span><b>Belum ada pengeluaran pada periode ini</b></div>}
    </main>
  );
}
