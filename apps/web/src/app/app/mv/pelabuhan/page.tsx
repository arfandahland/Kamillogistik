import type { Metadata } from "next";
import Link from "next/link";
import Daftar from "@/components/Daftar";
import MvPesan from "@/components/MvPesan";
import MvSelesaiForm from "@/components/MvSelesaiForm";
import SubmitButton from "@/components/SubmitButton";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { MV_BACA, MV_TULIS } from "@/lib/mv";
import { kabarVendor, simpanHpp, vendorAmbil } from "../actions";

export const metadata: Metadata = { title: "Kota tanpa cabang" };
export const dynamic = "force-dynamic";
type X = { id: string; resiNo: string; status: string; asal: string; kota: string; penerima: string; hpPenerima: string | null; alamat: string | null; koli: number; lunas: boolean;
  manifestId: string | null; manifest: string | null; kapal: string | null; eta: string | null; allocId: string | null; allocStatus: string | null; hpp: number | null; vendor: string | null; hpVendor: string | null; lokasi: string | null; lokasiAt: string | null };
const BACK = "/app/mv/pelabuhan";
const waktu = (s: string) => new Date(s).toLocaleString("id-ID", { timeZone: "Asia/Makassar", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const DI_JALAN = ["ARRIVED_DEST_PORT", "OUT_FOR_DELIVERY"];

/** Kiriman ke kota tanpa cabang: vendor mengambil di pelabuhan (tanpa akun), MV cabang asal mencatat sampai diterima. */
export default async function PelabuhanMv({ searchParams }: { searchParams: Promise<{ hal?: string; ok?: string; e?: string }> }) {
  const me = await requireRole(MV_BACA.filter((r) => r !== "FINANCE")); const sp = await searchParams;
  const tulis = MV_TULIS.includes(me.role);
  const [r, v] = await Promise.all([
    staffRpc<X[]>("mv_pelabuhan_list"),
    tulis ? staffRpc<{ name: string }[]>("mv_vendor_list", { p_status: "AKTIF" }) : Promise.resolve({ data: [] as { name: string }[], error: null }),
  ]);
  const d = r.data ?? [];
  const jalan = d.filter((x) => DI_JALAN.includes(x.status));
  const grup = new Map<string, X[]>();
  for (const x of d.filter((y) => y.status === "IN_TRANSIT_SEA")) grup.set(x.manifestId ?? x.id, [...(grup.get(x.manifestId ?? x.id) ?? []), x]);
  const kapal = [...grup.values()];
  const belum = d.filter((x) => !DI_JALAN.includes(x.status) && x.status !== "IN_TRANSIT_SEA");
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <div className="pghead"><div><h1>Kota tanpa cabang</h1><p className="muted">Driver memuat ke kapal, vendor mengambil di pelabuhan tujuan, lalu Anda mencatat kabarnya sampai barang diterima.</p></div></div>
      <MvPesan ok={sp.ok} e={sp.e} galat={[r.error, v.error]} />
      {!r.error && d.length === 0 && <div className="card" style={{ textAlign: "center" }}><b>Tidak ada kiriman</b><p className="muted" style={{ margin: "4px 0 0" }}>Resi ke kota tanpa cabang muncul di sini sejak Kasir membuatnya.</p></div>}
      <datalist id="vendor-aktif">{(v.data ?? []).map((y) => <option key={y.name} value={y.name} />)}</datalist>

      {kapal.length > 0 && <h2 className="cardh">Di kapal, menunggu diambil vendor</h2>}
      {kapal.map((g) => (
        <article key={g[0]!.id} className="card stack">
          <header className="toprow"><b>{g[0]!.asal} → {g[0]!.kota}</b><span className="pill go">Di kapal</span></header>
          <p className="muted" style={{ margin: 0 }}>{[g[0]!.manifest, g[0]!.kapal, g[0]!.eta ? `perkiraan tiba ${waktu(g[0]!.eta)}` : null].filter(Boolean).join(" · ")}</p>
          <ul className="rows">{g.map((x) => <li key={x.id}><Link href={`/app/resi/${x.id}`} className="mono"><b>{x.resiNo}</b></Link> <span className="muted">{x.penerima} · {x.koli} koli{x.vendor ? ` · ${x.vendor}` : ""}</span></li>)}</ul>
          {tulis && (
            <form action={vendorAmbil} className="stack">
              {g.map((x) => <input key={x.id} type="hidden" name="resi" value={x.id} />)}
              <div className="rbf"><label className="f" htmlFor={`v-${g[0]!.id}`}>Vendor yang mengambil</label>
                <input id={`v-${g[0]!.id}`} name="vendor" list="vendor-aktif" required={g.some((x) => !x.vendor)} minLength={2} maxLength={80} autoComplete="off" defaultValue={g[0]!.vendor ?? ""} />
                <p className="hint">Nama baru tersimpan otomatis di daftar Vendor.</p></div>
              <SubmitButton className="btn green" steps={["Mencatat pengambilan…"]}>Vendor sudah ambil barang</SubmitButton>
            </form>
          )}
        </article>))}

      {jalan.length > 0 && <h2 className="cardh">Di tangan vendor</h2>}
      <Daftar p={sp.hal} path={BACK} satuan="resi" kelas="stack" items={jalan.map((x) => (
        <article key={x.id} className="card stack">
          <header className="toprow"><Link href={`/app/resi/${x.id}`} className="mono"><b>{x.resiNo}</b></Link><span className="pill go">{x.status === "OUT_FOR_DELIVERY" ? "Dalam perjalanan" : "Diambil vendor"}</span></header>
          <p style={{ margin: 0 }}>{x.asal} → <b>{x.kota}</b> · {x.koli} koli · Vendor: <b>{x.vendor ?? "-"}</b>{x.hpVendor ? ` (${x.hpVendor})` : ""}</p>
          <p className="muted" style={{ margin: 0 }}>{x.penerima}{x.hpPenerima ? ` · ${x.hpPenerima}` : ""}{x.alamat ? ` · ${x.alamat}` : ""}</p>
          {x.lokasi && <p style={{ margin: 0 }}>Kabar terakhir: <b>{x.lokasi}</b>{x.lokasiAt ? <span className="muted"> · {waktu(x.lokasiAt)}</span> : null}</p>}
          {!x.lunas && <p className="err" style={{ margin: 0 }}>Belum lunas. Barang tidak bisa diselesaikan sebelum pembayaran ditandai.</p>}
          {tulis && (
            <form action={kabarVendor} className="stack">
              <input type="hidden" name="shipment" value={x.id} />
              <div className="rbf"><label className="f" htmlFor={`l-${x.id}`}>Kabar perjalanan (tampil ke pelanggan)</label><input id={`l-${x.id}`} name="lokasi" required minLength={3} maxLength={80} autoComplete="off" placeholder="Contoh: sudah sampai Samboja" /></div>
              <div className="rbf"><label className="f" htmlFor={`c-${x.id}`}>Catatan internal (boleh kosong)</label><input id={`c-${x.id}`} name="catatan" maxLength={300} autoComplete="off" /></div>
              <SubmitButton className="btn ghost" steps={["Menyimpan kabar…"]}>Simpan kabar</SubmitButton>
            </form>
          )}
          {tulis && x.allocId && x.hpp == null && (
            <form action={simpanHpp} className="stack">
              <input type="hidden" name="back" value={BACK} /><input type="hidden" name="alloc" value={x.allocId} />
              <div className="rbf"><label className="f" htmlFor={`h-${x.id}`}>Biaya vendor / HPP (Rp)</label><input id={`h-${x.id}`} name="hpp" inputMode="numeric" required autoComplete="off" /></div>
              <SubmitButton className="btn ghost" steps={["Menyimpan HPP…"]}>Simpan HPP</SubmitButton>
            </form>
          )}
          {x.hpp != null && <p className="muted" style={{ margin: 0 }}>HPP: <span className="mono">Rp {x.hpp.toLocaleString("id-ID")}</span></p>}
          {tulis && x.allocId && <MvSelesaiForm alloc={x.allocId} back={BACK} penerimaAwal={x.penerima} />}
        </article>))} />

      {belum.length > 0 && <>
        <h2 className="cardh">Belum dimuat ke kapal</h2>
        <ul className="rows card">{belum.map((x) => <li key={x.id}><Link href={`/app/resi/${x.id}`} className="mono"><b>{x.resiNo}</b></Link> <span className="muted">{x.asal} → {x.kota} · {x.koli} koli · {x.manifest ? `manifest ${x.manifest}` : "belum masuk manifest"}</span></li>)}</ul>
      </>}
    </main>
  );
}
