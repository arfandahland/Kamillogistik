import type { Metadata } from "next";
import Link from "next/link";
import Pemindai from "@/components/PemindaiLoader";
import TimbangForm from "@/components/TimbangForm";
import TimbangBalon from "@/components/TimbangBalon";
import TimbangKelompok from "@/components/TimbangKelompok";
import TimbangKelompokCepat, { type KelompokTercatat } from "@/components/TimbangKelompokCepat";
import Icon from "@/components/Icon";
import { requireRole } from "@/lib/auth";
import { rupiah } from "@/lib/brand";
import { staffRpc } from "@/lib/supabase/server";
import { cariBarangTimbang } from "./actions";
import BackLink from "@/components/BackLink";
import FotoBarangKartu from "@/components/FotoBarangKartu";

export const metadata: Metadata = { title: "Timbang Barang" };
export const dynamic = "force-dynamic";
type Info = { resiId: string; resiNo: string; status: string; barcode: string; index: number; total: number; weighed: number; weightKg: number | null; lCm: number | null; wCm: number | null; hCm: number | null;
  mode: string; basis?: string | null; items: { barcode: string; weightKg: number | null; cbm?: number | null }[]; receiver: string; destCity: string; pieces: number; contents: string | null; estWeightKg: number | null; packaging: string | null; fragile: boolean; declaredValue: number | null; note: string | null; bisa: boolean };

/** Timbang cepat: pindai barcode satu barang, isi berat dan ukurannya, simpan, lalu pindai berikutnya. Resi otomatis "Sudah ditimbang" bila semua barang tercatat. */
export default async function Timbang({ searchParams }: { searchParams: Promise<{ kode?: string; ok?: string; e?: string }> }) {
  const me = await requireRole(["HUB_MANAGER", "DEPO", "MITRA_POS"]);
  const sp = await searchParams;
  const kode = (sp.kode ?? "").trim().slice(0, 80);
  const r = kode ? await staffRpc<Info>("item_for_weighing", { p_code: kode }) : null;
  const d = r?.data ?? null;
  const kel = d ? (await staffRpc<KelompokTercatat[]>("timbang_kelompok_resi", { p_shipment: d.resiId })).data ?? [] : [];
  const sudah = d ? d.items.filter((x) => x.weightKg != null).length : 0;
  return (
    <main className="wrap narrow section stack tbpage">
      <BackLink />
      <header className="pghead">
        <div><h1>Timbang barang</h1><p className="muted">Pindai satu barang, isi berat dan ukurannya (akun kubikasi: ukuran saja), simpan. Balon timbang terbuka otomatis setelah barcode dipindai. Setelah simpan, pindai barang berikutnya. Beberapa petugas boleh menimbang bersamaan, bahkan dengan satu akun.</p></div>
      </header>
      <p style={{ margin: 0 }}><Link className="btn" href="/app/timbang/banyak">Timbang banyak resi sekaligus (berat sama, satu foto)</Link></p>
      <p style={{ margin: 0 }}><Link href="/app/timbang/uji-kamera" className="muted">Uji ukur dengan kamera (percobaan)</Link></p>
      {!d && sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {!d && (sp.e || r?.error) && <div className="err" role="alert">{sp.e ?? r?.error}</div>}

      {d && (
        <TimbangBalon judul={`Timbang resi ${d.resiNo}`}>
          {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
          {(sp.e || r?.error) && <div className="err" role="alert">{sp.e ?? r?.error}</div>}

          <section className="card tbhead">
            <div className="tbtop">
              <div className="tbring"><b>{d.contents ?? "Barang"}</b><small>{d.destCity} · untuk {d.receiver}</small></div>
              <div className="tbkoli" aria-label={`Barang ${d.index} dari ${d.total}`}><small>BARANG KE</small><b>{d.index}</b><i>dari {d.total}</i>{d.fragile && <span className="pill warn">Rapuh</span>}</div>
            </div>
            <div className="stepbar" role="progressbar" aria-valuemin={0} aria-valuemax={d.total} aria-valuenow={sudah} aria-label={`${sudah} dari ${d.total} barang sudah ditimbang`}>
              {d.items.map((x, i) => <i key={x.barcode} className={x.weightKg != null ? "on" : ""} title={`Barang ${i + 1}`} />)}
            </div>
            <small className="muted">{sudah} dari {d.total} barang sudah ditimbang</small>
          </section>

          <details className="card">
            <summary><b>Data lengkap dari Kasir</b></summary>
            <dl className="infogrid">
              <div><dt>Isi barang</dt><dd>{d.contents ?? "-"}</dd></div>
              <div><dt>Tujuan</dt><dd>{d.destCity}<small>untuk {d.receiver}</small></dd></div>
              <div><dt>Kemasan</dt><dd>{d.packaging ?? "-"}</dd></div>
              {d.declaredValue != null && <div><dt>Nilai barang</dt><dd>{rupiah(d.declaredValue)}</dd></div>}
              {d.note && <div><dt>Catatan</dt><dd>{d.note}</dd></div>}
            </dl>
          </details>

          {d.bisa && <TimbangKelompokCepat kode={d.barcode} kelompok={kel} sisa={Math.max(0, d.total - d.weighed)} kubik={d.basis === "M3"} />}

          <section className="card">
            <h2 className="cardh">Data timbang</h2>
            {!d.bisa ? (
              <div className="banner">Barang ini tidak bisa ditimbang sekarang (sudah masuk manifest atau sudah punya invoice, atau belum tiba di gudang ini).</div>
            ) : (
              <>
                {d.weightKg != null && <p className="hint" style={{ marginTop: 0 }}>Sudah tercatat {d.basis === "M3" ? `${(((d.lCm ?? 0) * (d.wCm ?? 0) * (d.hCm ?? 0)) / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 4 })} m³` : `${Number(d.weightKg).toLocaleString("id-ID")} kg`}. Simpan lagi untuk memperbaiki.</p>}
                <TimbangForm key={d.barcode} kode={d.barcode} mode={d.mode} basis={d.basis ?? null} sisa={Math.max(0, d.total - d.weighed)} awal={{ berat: d.weightKg, l: d.lCm, w: d.wCm, h: d.hCm }} />
                {d.total - d.weighed > 1 && <details className="card" open={d.total - d.weighed > 20} style={{ marginTop: 10 }}><summary><b>Banyak kelompok sekaligus</b> <span className="muted">(barang A sekian koli, barang B sekian koli)</span></summary><div style={{ marginTop: 8 }}><TimbangKelompok key={`k-${d.barcode}`} kode={d.barcode} mode={d.mode} basis={d.basis ?? null} sisa={Math.max(0, d.total - d.weighed)} /></div></details>}
              </>
            )}
          </section>

          <FotoBarangKartu resi={d.resiId} role={me.role} kembali={`/app/timbang?kode=${encodeURIComponent(d.barcode)}`} catatanAwal={`Barang ${d.index} dari ${d.total}`} judul="Foto barang (opsional)" />

          <section className="card">
            <h2 className="cardh">Semua barang di resi ini</h2>
            <ul className="tblist">
              {d.items.map((x, i) => (
                <li key={x.barcode} className={x.barcode === d.barcode ? "now" : ""}>
                  <Link href={`/app/timbang?kode=${encodeURIComponent(x.barcode)}`}>
                    <span className="tbn">{i + 1}</span>
                    <span className="tbc"><b>Barang {i + 1}</b><small>{x.barcode}</small></span>
                    <span className={`tbs ${x.weightKg != null ? "ok" : ""}`}>{x.weightKg != null ? (d.basis === "M3" ? `${Number(x.cbm ?? 0).toLocaleString("id-ID", { maximumFractionDigits: 4 })} m³` : `${Number(x.weightKg).toLocaleString("id-ID")} kg`) : "Belum"}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={`/app/resi/${d.resiId}`} className="btn ghost"><Icon name="arrow" size={18} /> Buka resi lengkap</Link>
          </section>
        </TimbangBalon>
      )}

      <section className="card">
        <h2 className="cardh">{d ? "Pindai barang berikutnya" : "Pindai barang"}</h2>
        <Pemindai onKode={cariBarangTimbang} langsung petunjuk="Arahkan kamera ke barcode di label barang. Layar timbang terbuka otomatis." />
      </section>
    </main>
  );
}
