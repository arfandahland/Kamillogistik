import type { Metadata } from "next";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import Daftar from "@/components/Daftar";
import FotoDokumen from "@/components/FotoDokumen";
import VendorWajib from "@/components/VendorWajib";
import SubmitButton from "@/components/SubmitButton";
import StatRow from "@/components/StatRow";
import TombolKonfirmasi from "@/components/ui/Konfirmasi";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { rupiah, tanggal, tanggalWita } from "@/lib/brand";
import { KATEGORI_PENGELUARAN } from "@/lib/pengeluaran";
import { catatPengeluaran, batalPengeluaran, putuskanPengeluaran } from "./actions";

export const metadata: Metadata = { title: "Pengeluaran Cabang" };
export const dynamic = "force-dynamic";

type Ajuan = { id: string; tanggal: string; kategori: string; jumlah: number; ket: string | null; cabang: string; pencatat: string | null; vendor: string | null; noNota: string | null; adaFoto: boolean };
type Isi = { total: number; perKategori: { kategori: string; jumlah: number }[]; perCabang: { cabang: string; jumlah: number }[];
  items: { id: string; tanggal: string; kategori: string; jumlah: number; ket: string | null; periode: string; status: string; alasanBatal: string | null; cabang: string; pencatat: string | null; adaFoto: boolean; vendor: string | null; noNota: string | null; caraBayar: string | null; ppn: number; acuan: string | null }[] };
const CARA: Record<string, string> = { TUNAI: "Tunai", TRANSFER: "Transfer", KASBON: "Kasbon (belum dibayar)" };
const PERIODE: Record<string, string> = { HARIAN: "Harian", MINGGUAN: "Mingguan", BULANAN: "Bulanan" };

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Pengeluaran cabang: dicatat Admin Keuangan Cabang (opsional), dilihat Finance Pusat, Pemilik, dan Super Admin. */
export default async function Pengeluaran({ searchParams }: { searchParams: Promise<{ p?: string; k?: string; ok?: string; e?: string; hal?: string; hal2?: string }> }) {
  const me = await requireRole(["MITRA_POS", "FINANCE_CABANG", "FINANCE", "SUPER_ADMIN", "OWNER"]);
  const sp = await searchParams;
  const bisaCatat = me.role === "MITRA_POS" || me.role === "FINANCE_CABANG" || me.role === "SUPER_ADMIN";
  const hariIni = new Date(`${tanggalWita()}T00:00:00Z`), p = ["hari", "minggu", "bulan"].includes(sp.p ?? "") ? sp.p! : "bulan";
  const dari = new Date(hariIni); if (p === "minggu") dari.setUTCDate(dari.getUTCDate() - 6); else if (p === "bulan") dari.setUTCDate(1);
  const q = await staffRpc<Isi>("pengeluaran_list", { p_dari: iso(dari), p_sampai: iso(hariIni), p_cabang: null });
  const bisaPutus = me.role === "FINANCE" || me.role === "SUPER_ADMIN";
  const perluSetuju = me.role === "FINANCE_CABANG";
  const ajuan = bisaPutus || me.role === "OWNER" ? (await staffRpc<Ajuan[]>("pengeluaran_menunggu")).data ?? [] : [];
  const kat = sp.k && KATEGORI_PENGELUARAN[sp.k] ? sp.k : "";
  const d = q.data ? { ...q.data, items: kat ? q.data.items.filter((x) => x.kategori === kat) : q.data.items } : q.data;
  const ppnTotal = d ? d.items.filter((x) => x.status === "AKTIF").reduce((a, x) => a + Number(x.ppn || 0), 0) : 0;
  const semuaCabang = me.role !== "FINANCE_CABANG" && me.role !== "MITRA_POS";
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Pengeluaran cabang</h1><p className="muted">{perluSetuju ? "Catat pengeluaran cabang beserta foto notanya. Masuk hitungan setelah disetujui Finance Pusat." : bisaCatat ? "Catat pengeluaran cabang kapan pun diperlukan. Tidak wajib, tetapi semua yang dicatat langsung terlihat oleh Finance Pusat." : "Semua pengeluaran yang dicatat tiap cabang."}</p></div></div>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}{(sp.e || q.error) && <div className="err" role="alert">{sp.e ?? q.error}</div>}
      {ajuan.length > 0 && (
        <section className="card stack" style={{ gap: 8 }} aria-label="Menunggu persetujuan">
          <b>Menunggu persetujuan ({ajuan.length})</b>
          <Daftar p={sp.hal2} param="hal2" path="/app/pengeluaran" params={{ p }} satuan="pengajuan" kelas="stack" ukuran={5} items={ajuan.map((x) => (
            <article key={x.id} className="card stack" style={{ gap: 4 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{KATEGORI_PENGELUARAN[x.kategori] ?? x.kategori}</b><b className="mono">{rupiah(x.jumlah)}</b></div>
              <small className="muted">{[tanggal(x.tanggal), x.cabang, x.pencatat, x.vendor && `Dibayar ke ${x.vendor}`, x.noNota && `Nota ${x.noNota}`].filter(Boolean).join(" · ")}</small>
              {x.ket && <div>{x.ket}</div>}
              <div>{x.adaFoto ? <a href={`/app/pengeluaran/nota/${x.id}`} target="_blank" rel="noreferrer">Lihat foto nota</a> : <small className="muted">Tanpa foto nota</small>}</div>
              {bisaPutus && (
                <div className="stack" style={{ gap: 6 }}>
                  <form action={putuskanPengeluaran}><input type="hidden" name="id" value={x.id} /><input type="hidden" name="putusan" value="setuju" /><SubmitButton className="btn green sm" steps={["Menyetujui…"]}>Setujui</SubmitButton></form>
                  <form action={putuskanPengeluaran} className="stack" style={{ gap: 6 }}><input type="hidden" name="id" value={x.id} /><input type="hidden" name="putusan" value="tolak" />
                    <input name="alasan" required minLength={5} placeholder="Alasan jika ditolak" aria-label="Alasan penolakan" autoComplete="off" />
                    <SubmitButton className="btn ghost danger-outline sm" steps={["Menolak…"]}>Tolak</SubmitButton>
                  </form>
                </div>)}
            </article>))} />
        </section>)}
      <nav className="chips kapsul" aria-label="Periode">
        {[["hari", "Hari ini"], ["minggu", "7 hari"], ["bulan", "Bulan ini"]].map(([k, t]) => <a key={k} href={`/app/pengeluaran?p=${k}${kat ? `&k=${kat}` : ""}`} className={`chip ${p === k ? "on" : ""}`} aria-current={p === k ? "page" : undefined}>{t}</a>)}
      </nav>
      <form method="get" className="card mvfilter"><input type="hidden" name="p" value={p} />
        <div className="rbf"><label className="f" htmlFor="pg-fk">Kategori</label><select id="pg-fk" name="k" defaultValue={kat}><option value="">Semua kategori</option>{Object.entries(KATEGORI_PENGELUARAN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <button className="btn ghost"><Icon name="search" size={18} /> Tampilkan</button>
      </form>
      {d && <StatRow items={[{ ikon: "cash", n: rupiah(d.items.filter((x) => x.status === "AKTIF").reduce((a, x) => a + x.jumlah, 0)), label: kat ? `Total ${KATEGORI_PENGELUARAN[kat]}` : "Total pengeluaran", sub: `${iso(dari)} sampai ${iso(hariIni)}` }, { ikon: "list", n: d.items.filter((x) => x.status === "AKTIF").length, label: "Catatan disetujui" }, { ikon: "file", n: rupiah(ppnTotal), label: "Termasuk PPN", sub: "dari nota yang mencantumkan PPN" }]} />}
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
            <div className="rbrow">
              <VendorWajib kategoriId="pg-kat" vendorId="pg-ven" kategori={["SEWA", "UPAH_BONGKAR_MUAT", "SERVIS_KENDARAAN", "PELABUHAN"]} />
              <div className="rbf"><label className="f" htmlFor="pg-ven">Dibayar ke (vendor atau nama)</label><input id="pg-ven" name="vendor" maxLength={120} autoComplete="off" placeholder="Wajib untuk sewa, upah, servis, pelabuhan" /></div>
              <div className="rbf"><label className="f" htmlFor="pg-not">Nomor nota / faktur</label><input id="pg-not" name="noNota" maxLength={60} autoComplete="off" /></div>
            </div>
            <div className="rbrow">
              <div className="rbf"><label className="f" htmlFor="pg-cb">Cara bayar</label><select id="pg-cb" name="caraBayar" defaultValue=""><option value="">Belum dicatat</option>{Object.entries(CARA).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
              <div className="rbf"><label className="f" htmlFor="pg-ppn">PPN di dalam jumlah (rupiah)</label><input id="pg-ppn" name="ppn" inputMode="numeric" autoComplete="off" placeholder="Kosongkan bila tanpa PPN" /></div>
            </div>
            <div className="rbf"><label className="f" htmlFor="pg-ac">Untuk apa / acuan (plat kendaraan, resi, manifest)</label><input id="pg-ac" name="acuan" maxLength={80} autoComplete="off" placeholder="Contoh: DD 1234 XY atau MNF-0012" /></div>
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
          <article key={x.id} className="card stack" style={{ gap: 4, opacity: x.status === "BATAL" || x.status === "DITOLAK" ? 0.6 : 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{KATEGORI_PENGELUARAN[x.kategori] ?? x.kategori}</b><b className="mono">{rupiah(x.jumlah)}</b></div>
            <small className="muted">{tanggal(x.tanggal)} · {PERIODE[x.periode]}{semuaCabang ? ` · ${x.cabang}` : ""}{x.pencatat ? ` · ${x.pencatat}` : ""}</small>
            {x.adaFoto && <div><a href={`/app/pengeluaran/nota/${x.id}`} target="_blank" rel="noreferrer">Lihat foto nota</a></div>}
            {x.status === "MENUNGGU" && <div><span className="pill">Menunggu persetujuan Finance Pusat</span></div>}
            {(x.vendor || x.noNota || x.caraBayar || x.acuan || x.ppn > 0) && <small>{[x.vendor && `Dibayar ke ${x.vendor}`, x.noNota && `Nota ${x.noNota}`, x.caraBayar && CARA[x.caraBayar], x.acuan && `Acuan ${x.acuan}`, x.ppn > 0 && `PPN ${rupiah(x.ppn)}`].filter(Boolean).join(" · ")}</small>}
            {x.ket && <div>{x.ket}</div>}
            {x.status === "BATAL" ? <span className="pill bad">Dibatalkan: {x.alasanBatal}</span> : x.status === "DITOLAK" ? <span className="pill bad">Ditolak: {x.alasanBatal}</span> : bisaCatat && (!perluSetuju || x.status === "MENUNGGU") && (
              <form action={batalPengeluaran} className="stack" style={{ gap: 6 }}><input type="hidden" name="id" value={x.id} />
                <input name="alasan" required minLength={5} placeholder="Alasan jika dibatalkan" aria-label="Alasan pembatalan" autoComplete="off" />
                <TombolKonfirmasi bahaya className="btn ghost danger-outline sm" judul="Batalkan catatan pengeluaran ini?" pesan="Catatan tidak dihapus: tetap terlihat sebagai dibatalkan beserta alasannya." labelYa="Ya, batalkan" steps={["Membatalkan…"]}>Batalkan catatan</TombolKonfirmasi>
              </form>)}
          </article>))} />)}
      {d && d.items.length === 0 && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="cash" size={28} /></span><b>Belum ada pengeluaran pada periode ini</b></div>}
    </main>
  );
}
