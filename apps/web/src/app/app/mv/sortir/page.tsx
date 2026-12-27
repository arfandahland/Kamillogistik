import type { Metadata } from "next";
import Link from "next/link";
import Daftar from "@/components/Daftar";
import MvPesan from "@/components/MvPesan";
import MvSelesaiForm from "@/components/MvSelesaiForm";
import SubmitButton from "@/components/SubmitButton";
import UmurHub from "@/components/UmurHub";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { MODA_NAMA, MV_BACA, MV_TULIS } from "@/lib/mv";
import { serahSjVendor, simpanHpp, tambahLeg, ubahStatusAlokasi } from "../actions";

export const metadata: Metadata = { title: "Kiriman dari sortir" };
export const dynamic = "force-dynamic";
type X = { id: string; resiNo: string; mode: keyof typeof MODA_NAMA; penerima: string; hpPenerima: string | null; alamat: string | null; tujuan: string; hub: string; koli: number; hari: number;
  allocId: string | null; allocStatus: string | null; hpp: number | null; vendor: string | null };
const BACK = "/app/mv/sortir";

/** Antrean MV dari sortir hub: pilih vendor, serahkan surat jalan, lalu selesaikan dengan foto penerima. */
export default async function SortirMv({ searchParams }: { searchParams: Promise<{ hal?: string; ok?: string; e?: string }> }) {
  const me = await requireRole(MV_BACA.filter((r) => r !== "FINANCE")); const sp = await searchParams;
  const tulis = MV_TULIS.includes(me.role);
  const [r, v] = await Promise.all([
    staffRpc<X[]>("sortir_mv_antrean"),
    tulis ? staffRpc<{ id: string; name: string }[]>("mv_vendor_list", { p_status: "AKTIF" }) : Promise.resolve({ data: [] as { id: string; name: string }[], error: null }),
  ]);
  const d = r.data ?? [];
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <div className="pghead"><div><h1>Kiriman dari sortir</h1><p className="muted">Resi yang diserahkan gudang hub ke divisi MV. Selesaikan sampai barang diterima dan surat jalan kembali.</p></div></div>
      <MvPesan ok={sp.ok} e={sp.e} galat={[r.error, v.error]} />
      {!r.error && d.length === 0 && <div className="card" style={{ textAlign: "center" }}><b>Tidak ada antrean</b><p className="muted" style={{ margin: "4px 0 0" }}>Resi muncul di sini setelah gudang memilih &quot;Serahkan ke divisi MV&quot; di Sortir.</p></div>}
      <Daftar p={sp.hal} path={BACK} satuan="resi" kelas="stack" items={d.map((x) => (
        <article key={x.id} className="card stack">
          <header className="toprow"><Link href={`/app/resi/${x.id}`} className="mono"><b>{x.resiNo}</b></Link><UmurHub hari={x.hari} /></header>
          <p style={{ margin: 0 }}>{x.hub} → <b>{x.tujuan}</b> · {MODA_NAMA[x.mode]} · {x.koli} koli</p>
          <p className="muted" style={{ margin: 0 }}>{x.penerima}{x.hpPenerima ? ` · ${x.hpPenerima}` : ""}{x.alamat ? ` · ${x.alamat}` : ""}</p>
          <p style={{ margin: 0 }}>{x.allocId ? <>Vendor: <b>{x.vendor ?? "-"}</b></> : <span className="pill warn">Vendor belum dipilih</span>}</p>
          {tulis && !x.allocId && (
            <form action={tambahLeg} className="stack">
              <input type="hidden" name="back" value={BACK} /><input type="hidden" name="shipment" value={x.id} />
              <div className="rbf"><label className="f" htmlFor={`v-${x.id}`}>Vendor</label>
                <select id={`v-${x.id}`} name="vendor" required defaultValue=""><option value="" disabled>Pilih vendor…</option>{(v.data ?? []).map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}</select>
                <p className="hint">Vendor belum ada di daftar? <Link href="/app/mv/vendor">Catat di halaman Vendor</Link>.</p></div>
              <SubmitButton className="btn green" steps={["Menyimpan vendor…"]}>Pilih vendor</SubmitButton>
            </form>
          )}
          {tulis && x.allocId && x.hpp == null && x.allocStatus !== "SELESAI" && (
            <form action={simpanHpp} className="stack">
              <input type="hidden" name="back" value={BACK} /><input type="hidden" name="alloc" value={x.allocId} />
              <div className="rbf"><label className="f" htmlFor={`h-${x.id}`}>HPP ruas ini (Rp)</label><input id={`h-${x.id}`} name="hpp" inputMode="numeric" required autoComplete="off" />
                <p className="hint">{x.mode === "DARAT" ? "Wajib diisi sebelum surat jalan diserahkan." : "Biaya vendor dari gudang hub ke penerima."}</p></div>
              <SubmitButton className="btn ghost" steps={["Menyimpan HPP…"]}>Simpan HPP</SubmitButton>
            </form>
          )}
          {x.hpp != null && <p className="muted" style={{ margin: 0 }}>HPP ruas ini: <span className="mono">Rp {x.hpp.toLocaleString("id-ID")}</span></p>}
          {tulis && x.allocId && (x.allocStatus === "HPP_DIISI" || (x.allocStatus === "VENDOR_DIPILIH" && x.mode !== "DARAT")) && (
            <form action={serahSjVendor} className="stack">
              <input type="hidden" name="back" value={BACK} /><input type="hidden" name="alloc" value={x.allocId} />
              <div className="rbf"><label className="f" htmlFor={`s-${x.id}`}>Surat jalan diterima di vendor oleh</label><input id={`s-${x.id}`} name="ke" required minLength={2} maxLength={80} autoComplete="off" /></div>
              <SubmitButton className="btn green" steps={["Mencatat surat jalan…"]}>Serahkan surat jalan dan berangkat</SubmitButton>
            </form>
          )}
          {tulis && x.allocId && x.allocStatus === "BERANGKAT" && (
            <form action={ubahStatusAlokasi}>
              <input type="hidden" name="back" value={BACK} /><input type="hidden" name="alloc" value={x.allocId} /><input type="hidden" name="status" value="TIBA" />
              <SubmitButton className="btn ghost" steps={["Mencatat tiba…"]}>Tandai tiba di tujuan</SubmitButton>
            </form>
          )}
          {tulis && x.allocId && (x.allocStatus === "BERANGKAT" || x.allocStatus === "TIBA") && <MvSelesaiForm alloc={x.allocId} back={BACK} penerimaAwal={x.penerima} />}
        </article>))} />
    </main>
  );
}
