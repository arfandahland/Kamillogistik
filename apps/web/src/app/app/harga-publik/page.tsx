import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { rupiah } from "@/lib/brand";
import Daftar from "@/components/Daftar";
import BackLink from "@/components/BackLink";
import SubmitButton from "@/components/SubmitButton";
import { simpanCatatan, simpanHarga, tambahHarga } from "./actions";

export const metadata: Metadata = { title: "Harga publik" };
type Baris = { id: string; no: number; origin: string; region: string; city: string; rate: number; minKg: number; eta: string; active: boolean };
const ASAL: [string, string][] = [["JKT", "Jakarta"], ["MKS", "Makassar"], ["SUB", "Surabaya"], ["BDG", "Bandung"]];

export default async function HargaPublik({ searchParams }: { searchParams: Promise<{ asal?: string; hal?: string; e?: string; ok?: string }> }) {
  const me = await requireRole(["SUPER_ADMIN", "OWNER"]);
  const sp = await searchParams;
  const asal = ASAL.some(([k]) => k === sp.asal) ? sp.asal! : "JKT";
  const bisaUbah = me.role === "SUPER_ADMIN";
  const r = await staffRpc<Baris[]>("price_list_admin", { p_origin: asal });
  const rows = r.data ?? [];
  const cat = (await staffRpc<{ sheet: string; layanan: string; lines: string[] }[]>("price_list_notes_admin", { p_origin: asal })).data ?? [];
  const wilayah = [...new Set(rows.map((x) => x.region))];
  const items = rows.map((x) => (
    <form key={x.id} action={simpanHarga} className="card hp-row" style={{ display: "grid", gap: 8, padding: "12px 14px", opacity: x.active ? 1 : 0.6 }}>
      <input type="hidden" name="id" value={x.id} /><input type="hidden" name="asal" value={asal} /><input type="hidden" name="kota" value={x.city} />
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "baseline", flexWrap: "wrap" }}>
        <b>{x.city}</b><span className="pill">{x.region}</span>
      </div>
      <div className="hp-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 8 }}>
        <label className="f">Tarif per kg<input name="rate" inputMode="numeric" defaultValue={x.rate} disabled={!bisaUbah} aria-label={`Tarif ${x.city}`} /></label>
        <label className="f">Minimal (kg)<input name="min" inputMode="numeric" defaultValue={x.minKg} disabled={!bisaUbah} aria-label={`Minimal ${x.city}`} /></label>
        <label className="f">Estimasi (hari)<input name="eta" defaultValue={x.eta} placeholder="4-6" disabled={!bisaUbah} aria-label={`Estimasi ${x.city}`} /></label>
      </div>
      {bisaUbah ? (
        <div style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
          <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" name="active" defaultChecked={x.active} style={{ width: 22, height: 22 }} /> Tampil di halaman ongkir</label>
          <SubmitButton className="btn sm" steps={["Menyimpan…", "Memperbarui halaman ongkir…"]}>Simpan</SubmitButton>
        </div>
      ) : <small className="muted">Sekarang {rupiah(x.rate)}/kg, minimal {x.minKg} kg. Hanya Super Admin yang dapat mengubah.</small>}
    </form>
  ));
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Harga publik</h1>
        <p className="muted">Daftar harga yang tampil ke pelanggan di halaman Hitung ongkir. Mengubah di sini tidak mengubah harga resi Kasir (itu di Tarif dan rute). {bisaUbah ? "Perubahan langsung tampil dan tercatat di catatan aktivitas." : "Anda dapat melihat saja."}</p></div></div>
      <nav className="dp-chips" aria-label="Kota asal">
        {ASAL.map(([k, n]) => <a key={k} href={`/app/harga-publik?asal=${k}`} className={`dp-chip ${k === asal ? "on" : ""}`} aria-current={k === asal ? "page" : undefined}>Dari {n}</a>)}
      </nav>
      {sp.e && <div className="err" role="alert">{sp.e}</div>}
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {r.error && <div className="err">{r.error}</div>}
      {bisaUbah && (
        <details className="card">
          <summary><b>Tambah kota tujuan</b></summary>
          <form action={tambahHarga} className="stack" style={{ marginTop: 10 }}>
            <input type="hidden" name="asal" value={asal} />
            <label className="f">Wilayah<input name="wilayah" list="hp-wilayah" required placeholder="Contoh: Sulawesi Selatan" maxLength={80} /></label>
            <datalist id="hp-wilayah">{wilayah.map((w) => <option key={w} value={w} />)}</datalist>
            <label className="f">Kota tujuan<input name="kota" required maxLength={80} /></label>
            <div className="hp-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 8 }}>
              <label className="f">Tarif per kg<input name="rate" inputMode="numeric" required /></label>
              <label className="f">Minimal (kg)<input name="min" inputMode="numeric" defaultValue="50" required /></label>
              <label className="f">Estimasi (hari)<input name="eta" placeholder="4-6" required /></label>
            </div>
            <SubmitButton steps={["Menambahkan…", "Memperbarui halaman ongkir…"]}>Tambah</SubmitButton>
          </form>
        </details>
      )}
      {cat.length > 0 && (
        <details className="card">
          <summary><b>Catatan layanan per kelompok tabel ({cat.length})</b></summary>
          <div className="stack" style={{ marginTop: 10 }}>
            {cat.map((c) => (
              <form key={c.sheet} action={simpanCatatan} className="stack" style={{ borderTop: "1px solid var(--line)", paddingTop: 10 }}>
                <input type="hidden" name="asal" value={asal} /><input type="hidden" name="sheet" value={c.sheet} />
                <b>{c.sheet}</b>
                <label className="f">Layanan<input name="layanan" defaultValue={c.layanan} maxLength={120} required disabled={!bisaUbah} /></label>
                <label className="f">Catatan (satu baris satu butir)<textarea name="lines" rows={Math.min(8, c.lines.length + 1)} defaultValue={c.lines.join("\n")} disabled={!bisaUbah} /></label>
                {bisaUbah && <SubmitButton className="btn sm" steps={["Menyimpan…", "Memperbarui halaman ongkir…"]}>Simpan catatan</SubmitButton>}
              </form>
            ))}
          </div>
        </details>
      )}
      {rows.length === 0 ? <div className="card"><b>Belum ada data harga untuk kota ini.</b></div> : <Daftar items={items} p={sp.hal} path="/app/harga-publik" params={{ asal }} satuan="kota" kelas="stack" />}
    </main>
  );
}
