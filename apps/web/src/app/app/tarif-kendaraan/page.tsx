import type { Metadata } from "next";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import Pager from "@/components/Pager";
import SubmitButton from "@/components/SubmitButton";
import { halamanDari } from "@/lib/halaman";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { rupiah, tanggalWaktu } from "@/lib/brand";
import { simpanTarifKendaraan } from "./actions";

export const metadata: Metadata = { title: "Tarif Kendaraan" };
type T = { id: string; kategori: "KENDARAAN" | "ALAT_BERAT"; tipe: string; asalId: string; tujuanId: string; asal: string; tujuan: string; harga: number; mulai: string; nanti: boolean };
type D = { cabang: { id: string; nama: string; kota: string }[]; tarif: T[] };
const KAT = { KENDARAAN: "Kendaraan", ALAT_BERAT: "Alat berat" } as const;
const tgl = (d: string) => tanggalWaktu(`${d}T12:00:00+07:00`).split(",")[0];

export default async function TarifKendaraan({ searchParams }: { searchParams: Promise<{ ok?: string; e?: string; hal?: string }> }) {
  const me = await requireRole(["FINANCE", "SUPER_ADMIN", "OWNER"]); const sp = await searchParams;
  const q = await staffRpc<D>("tarif_kendaraan_daftar");
  const cabang = q.data?.cabang ?? [], tarif = q.data?.tarif ?? [];
  const bisa = me.role !== "OWNER";
  const hariIni = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
  const h = halamanDari(tarif, sp.hal);
  const pilih = (n: string, label: string) => (
    <div><label className="f" htmlFor={`tk-${n}`}>{label}</label><select id={`tk-${n}`} name={n} required defaultValue=""><option value="" disabled>Pilih…</option>{cabang.map((c) => <option key={c.id} value={c.id}>{c.kota} · {c.nama}</option>)}</select></div>
  );
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <h1>Tarif kendaraan</h1>
      <p className="muted" style={{ marginTop: -6 }}>Harga awal per unit saat Kasir membuat resi kendaraan atau alat berat. Kasir boleh mengubahnya. Resi yang sudah dibuat tidak ikut berubah.</p>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}{sp.e && <div className="err" role="alert">{sp.e}</div>}{q.error && <div className="err">{q.error}</div>}
      {bisa && (
        <details className="card admnew" open={!!sp.e || tarif.length === 0}><summary><Icon name="plus" size={20} /> Tambah tarif</summary>
          <form action={simpanTarifKendaraan} className="stack" style={{ gap: 8 }}>
            <label className="f" htmlFor="tk-kategori">Kategori</label>
            <select id="tk-kategori" name="kategori" defaultValue="KENDARAAN"><option value="KENDARAAN">Kendaraan</option><option value="ALAT_BERAT">Alat berat</option></select>
            <label className="f" htmlFor="tk-tipe">Tipe</label>
            <input id="tk-tipe" name="tipe" required minLength={2} maxLength={80} placeholder="Contoh: Motor matic" autoComplete="off" />
            <div className="row">{pilih("asal", "Dari")}{pilih("tujuan", "Ke")}</div>
            <label className="f" htmlFor="tk-harga">Harga per unit (Rp)</label>
            <input id="tk-harga" name="harga" inputMode="numeric" required placeholder="Contoh: 1500000" autoComplete="off" />
            <label className="f" htmlFor="tk-mulai">Mulai berlaku</label>
            <input id="tk-mulai" name="mulai" type="date" min={hariIni} defaultValue={hariIni} required />
            <SubmitButton steps={["Menyimpan tarif…"]}>Simpan tarif</SubmitButton>
          </form>
        </details>)}
      <div className="stagger">
        {h.tampil.map((t) => (
          <details key={t.id} className="card admitem">
            <summary>
              <span className="ic"><Icon name="tag" size={22} /></span>
              <span className="meta"><b>{t.tipe}</b><small>{t.asal} → {t.tujuan} · {KAT[t.kategori]} · {t.nanti ? "mulai" : "sejak"} {tgl(t.mulai)}</small></span>
              <span className={`pill ${t.nanti ? "wait" : ""}`}>{t.harga === 0 ? "Dihentikan" : rupiah(t.harga)}</span>
            </summary>
            {bisa && <div className="admbody">
              <form action={simpanTarifKendaraan} className="stack" style={{ gap: 8 }}>
                <input type="hidden" name="kategori" value={t.kategori} /><input type="hidden" name="tipe" value={t.tipe} /><input type="hidden" name="asal" value={t.asalId} /><input type="hidden" name="tujuan" value={t.tujuanId} />
                <label className="f" htmlFor={`h-${t.id}`}>Harga baru (Rp), 0 untuk menghentikan</label>
                <input id={`h-${t.id}`} name="harga" inputMode="numeric" defaultValue={t.harga} required />
                <label className="f" htmlFor={`m-${t.id}`}>Mulai berlaku</label>
                <input id={`m-${t.id}`} name="mulai" type="date" min={hariIni} defaultValue={t.nanti ? t.mulai : hariIni} required />
                <SubmitButton className="btn ghost" steps={["Menyimpan tarif…"]}>Simpan perubahan</SubmitButton>
              </form>
            </div>}
          </details>))}
      </div>
      {tarif.length === 0 && !q.error && <p className="muted">Belum ada tarif kendaraan.</p>}
      <Pager h={h} path="/app/tarif-kendaraan" params={{}} satuan="tarif" />
    </main>
  );
}
