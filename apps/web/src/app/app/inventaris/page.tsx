import type { Metadata } from "next";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import Daftar from "@/components/Daftar";
import SubmitButton from "@/components/SubmitButton";
import StatRow from "@/components/StatRow";
import TombolKonfirmasi from "@/components/ui/Konfirmasi";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { rupiah, tanggal, tanggalWita } from "@/lib/brand";
import { tambahInventaris, ubahInventaris, lepasInventaris } from "./actions";

export const metadata: Metadata = { title: "Inventaris kantor" };
export const dynamic = "force-dynamic";

const KATEGORI: Record<string, string> = { KOMPUTER: "Komputer dan laptop", PRINTER_SCANNER: "Printer dan pemindai", KENDARAAN: "Kendaraan", PERABOT: "Perabot kantor", ALAT_GUDANG: "Alat gudang (troli, timbangan, rak)", ELEKTRONIK: "Elektronik lain (AC, HP, CCTV)", LAINNYA: "Lainnya" };
const KONDISI: Record<string, string> = { BAIK: "Baik", PERLU_SERVIS: "Perlu servis", RUSAK: "Rusak" };
const LEPAS: Record<string, string> = { DIJUAL: "Dijual", RUSAK_BERAT: "Rusak berat", HILANG: "Hilang", DIHIBAHKAN: "Dihibahkan" };
type Isi = { ringkas: { jenis: number; unit: number; nilai: number; bermasalah: number };
  items: { id: string; kode: string; nama: string; kategori: string; jumlah: number; kondisi: string; lokasi: string | null; pj: string | null; noSeri: string | null; tglBeli: string | null; harga: number | null; catatan: string | null; status: string; lepasJenis: string | null; lepasAlasan: string | null; cabang: string }[] };

/** Inventaris kantor: dicatat Admin Keuangan Cabang, dilihat Finance Pusat, Pemilik, dan Super Admin. Tidak ada hapus; barang dilepas dengan alasan. */
export default async function Inventaris({ searchParams }: { searchParams: Promise<{ s?: string; k?: string; ok?: string; e?: string; hal?: string }> }) {
  const me = await requireRole(["MITRA_POS", "FINANCE_CABANG", "FINANCE", "SUPER_ADMIN", "OWNER"]);
  const sp = await searchParams;
  const bisaCatat = me.role === "MITRA_POS" || me.role === "FINANCE_CABANG" || me.role === "SUPER_ADMIN";
  const dilepas = sp.s === "DILEPAS", kat = sp.k && KATEGORI[sp.k] ? sp.k : "";
  const q = await staffRpc<Isi>("inventaris_list", { p_status: dilepas ? "DILEPAS" : "AKTIF", p_kategori: kat || null });
  const d = q.data;
  const semuaCabang = me.role !== "FINANCE_CABANG" && me.role !== "MITRA_POS";
  const hariIni = tanggalWita();
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Inventaris kantor</h1><p className="muted">{bisaCatat ? "Catat barang milik kantor cabang: komputer, printer, kendaraan, perabot. Barang tidak dihapus; bila sudah tidak dipakai, lepas dengan alasan." : "Barang milik kantor di semua cabang, dicatat oleh Admin Keuangan tiap cabang."}</p></div></div>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}{(sp.e || q.error) && <div className="err" role="alert">{sp.e ?? q.error}</div>}
      {d && <StatRow items={[{ ikon: "layers", n: d.ringkas.jenis, label: "Jenis barang aktif", sub: `${d.ringkas.unit} unit` }, { ikon: "cash", n: rupiah(d.ringkas.nilai), label: "Nilai pembelian", sub: "dari harga beli yang diisi" }, { ikon: "alert", n: d.ringkas.bermasalah, label: "Perlu servis atau rusak", warm: d.ringkas.bermasalah > 0 }]} />}
      <form method="get" className="card mvfilter">
        <div className="rbf"><label className="f" htmlFor="iv-s">Tampilkan</label><select id="iv-s" name="s" defaultValue={dilepas ? "DILEPAS" : "AKTIF"}><option value="AKTIF">Barang aktif</option><option value="DILEPAS">Barang yang sudah dilepas</option></select></div>
        <div className="rbf"><label className="f" htmlFor="iv-k">Kategori</label><select id="iv-k" name="k" defaultValue={kat}><option value="">Semua</option>{Object.entries(KATEGORI).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <button className="btn ghost"><Icon name="search" size={18} /> Tampilkan</button>
      </form>
      {bisaCatat && (
        <details className="card admnew" open={!!sp.e}>
          <summary><Icon name="plus" size={20} /> Tambah barang</summary>
          <form action={tambahInventaris} className="stack">
            <div className="rbf"><label className="f" htmlFor="iv-nama">Nama barang</label><input id="iv-nama" name="nama" required minLength={2} maxLength={120} autoComplete="off" placeholder="Contoh: Printer label Zebra ZD230" /></div>
            <div className="rbrow">
              <div className="rbf"><label className="f" htmlFor="iv-kat">Kategori</label><select id="iv-kat" name="kategori" required defaultValue="KOMPUTER">{Object.entries(KATEGORI).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
              <div className="rbf"><label className="f" htmlFor="iv-jml">Jumlah unit</label><input id="iv-jml" name="jumlah" inputMode="numeric" defaultValue="1" required autoComplete="off" /></div>
            </div>
            <div className="rbrow">
              <div className="rbf"><label className="f" htmlFor="iv-kon">Kondisi</label><select id="iv-kon" name="kondisi" defaultValue="BAIK">{Object.entries(KONDISI).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
              <div className="rbf"><label className="f" htmlFor="iv-lok">Letak</label><input id="iv-lok" name="lokasi" maxLength={80} autoComplete="off" placeholder="Loket, gudang, ruang Finance" /></div>
            </div>
            <div className="rbrow">
              <div className="rbf"><label className="f" htmlFor="iv-pj">Penanggung jawab</label><input id="iv-pj" name="pj" maxLength={80} autoComplete="off" /></div>
              <div className="rbf"><label className="f" htmlFor="iv-seri">Nomor seri / plat</label><input id="iv-seri" name="noSeri" maxLength={60} autoComplete="off" /></div>
            </div>
            <div className="rbrow">
              <div className="rbf"><label className="f" htmlFor="iv-tgl">Tanggal beli</label><input id="iv-tgl" name="tglBeli" type="date" max={hariIni} /></div>
              <div className="rbf"><label className="f" htmlFor="iv-hrg">Harga beli per unit (rupiah)</label><input id="iv-hrg" name="harga" inputMode="numeric" autoComplete="off" placeholder="Boleh kosong" /></div>
            </div>
            <div className="rbf"><label className="f" htmlFor="iv-cat">Catatan (boleh kosong)</label><input id="iv-cat" name="catatan" maxLength={300} autoComplete="off" /></div>
            <SubmitButton className="btn green" steps={["Menyimpan…"]}>Simpan barang</SubmitButton>
          </form>
        </details>)}
      {d && d.items.length > 0 && (
        <Daftar p={sp.hal} path="/app/inventaris" params={{ s: dilepas ? "DILEPAS" : "AKTIF", k: kat }} satuan="barang" kelas="stack" ukuran={10} items={d.items.map((x) => (
          <article key={x.id} className="card stack" style={{ gap: 4 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{x.nama}{x.jumlah > 1 ? ` ×${x.jumlah}` : ""}</b><span className={x.kondisi === "BAIK" ? "pill done" : "pill late"}>{KONDISI[x.kondisi]}</span></div>
            <small className="muted"><span className="mono">{x.kode}</span> · {KATEGORI[x.kategori]}{semuaCabang ? ` · ${x.cabang}` : ""}{x.lokasi ? ` · ${x.lokasi}` : ""}{x.pj ? ` · PJ ${x.pj}` : ""}</small>
            <small>{[x.noSeri && `No. seri ${x.noSeri}`, x.tglBeli && `Dibeli ${tanggal(x.tglBeli)}`, x.harga != null && `Harga ${rupiah(x.harga)}/unit`].filter(Boolean).join(" · ")}</small>
            {x.catatan && <span>{x.catatan}</span>}
            {x.status === "DILEPAS" && <span className="pill bad">{LEPAS[x.lepasJenis ?? ""] ?? "Dilepas"}: {x.lepasAlasan}</span>}
            {x.status === "AKTIF" && bisaCatat && (
              <details>
                <summary className="btn ghost sm">Ubah atau lepas</summary>
                <form action={ubahInventaris} className="stack" style={{ gap: 6, marginTop: 8 }}>
                  <input type="hidden" name="id" value={x.id} />
                  <div className="rbrow">
                    <select name="kondisi" defaultValue={x.kondisi} aria-label="Kondisi">{Object.entries(KONDISI).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                    <input name="jumlah" inputMode="numeric" defaultValue={x.jumlah} aria-label="Jumlah unit" />
                  </div>
                  <div className="rbrow"><input name="lokasi" defaultValue={x.lokasi ?? ""} placeholder="Letak" aria-label="Letak" maxLength={80} /><input name="pj" defaultValue={x.pj ?? ""} placeholder="Penanggung jawab" aria-label="Penanggung jawab" maxLength={80} /></div>
                  <input name="catatan" defaultValue={x.catatan ?? ""} placeholder="Catatan" aria-label="Catatan" maxLength={300} />
                  <SubmitButton className="btn green sm" steps={["Menyimpan…"]}>Simpan perubahan</SubmitButton>
                </form>
                <form action={lepasInventaris} className="stack" style={{ gap: 6, marginTop: 10 }}>
                  <input type="hidden" name="id" value={x.id} />
                  <div className="rbrow">
                    <select name="jenis" defaultValue="RUSAK_BERAT" aria-label="Alasan dilepas">{Object.entries(LEPAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                    <input name="alasan" required minLength={5} placeholder="Keterangan pelepasan" aria-label="Keterangan pelepasan" autoComplete="off" />
                  </div>
                  <TombolKonfirmasi bahaya className="btn ghost danger-outline sm" judul="Lepas barang dari inventaris aktif?" pesan="Barang tidak dihapus: tetap tercatat di daftar barang yang sudah dilepas beserta alasannya." labelYa="Ya, lepas" steps={["Memproses…"]}>Lepas barang</TombolKonfirmasi>
                </form>
              </details>)}
          </article>))} />)}
      {d && d.items.length === 0 && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="layers" size={28} /></span><b>{dilepas ? "Belum ada barang yang dilepas" : "Belum ada barang tercatat"}</b></div>}
    </main>
  );
}
