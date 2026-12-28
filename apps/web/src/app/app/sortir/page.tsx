import Daftar from "@/components/Daftar";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getMe, staffRpc } from "@/lib/supabase/server";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import PilihSemua from "@/components/PilihSemua";
import SubmitButton from "@/components/SubmitButton";
import UmurHub from "@/components/UmurHub";
import { tanggalWaktu } from "@/lib/brand";
import { batalSortir, kirimSortir } from "./actions";

export const metadata: Metadata = { title: "Sortir Tujuan Akhir" };
export const dynamic = "force-dynamic";
type R = { id: string; resiNo: string; penerima: string; provinsi: string; tujuan: string; kecamatan: string | null; koli: number; hari: number; perluQc: boolean };
type K = { id: string; resiNo: string; jalur: "ARMADA" | "MV"; pada: string; driver: string | null; bisaBatal: boolean };
type Papan = { hub: boolean; kota: string | null; driver: { id: string; nama: string }[]; resi: R[]; terkirim: K[] };

/** Sortir di hub: pilih resi, lalu antar dengan armada Kamil (driver) atau serahkan ke divisi MV. */
export default async function Sortir({ searchParams }: { searchParams: Promise<{ ok?: string; e?: string; hal?: string }> }) {
  const sp = await searchParams;
  const me = (await getMe()).data;
  if (!me || !["HUB_MANAGER", "SUPER_ADMIN"].includes(me.role)) redirect("/app");
  const r = await staffRpc<Papan>("sortir_list");
  const p = r.data;
  const grup = new Map<string, R[]>();
  for (const x of p?.resi ?? []) { const k = `${x.provinsi} · ${x.tujuan}`; grup.set(k, [...(grup.get(k) ?? []), x]); }
  const merah = (p?.resi ?? []).filter((x) => x.hari >= 5).length;
  const kuning = (p?.resi ?? []).filter((x) => x.hari >= 3 && x.hari < 5).length;
  return (
    <main className="wrap section stack">
      <BackLink />
      <div className="pghead"><h1>Sortir tujuan akhir</h1></div>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {(sp.e || r.error) && <div className="err" role="alert">{sp.e ?? r.error}</div>}
      {p && !p.hub && <div className="card"><p className="muted" style={{ margin: 0 }}>Sortir hanya dipakai di gudang hub.</p></div>}
      {p?.hub && (
        <>
          <p className="muted" style={{ margin: 0 }}>Barang yang sudah dibongkar di {p.kota}. Centang resi, lalu pilih cara meneruskannya. Nomor resi tidak berubah.</p>
          {(merah > 0 || kuning > 0) && <div className="err" role="alert">{merah > 0 && <b>{merah} resi tertahan 5 hari atau lebih. </b>}{kuning > 0 && <span>{kuning} resi tertahan 3 sampai 4 hari.</span>}</div>}
          {p.resi.length === 0 && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="check" size={28} /></span><b>Semua barang sudah disortir</b><p className="muted" style={{ margin: "4px 0 0" }}>Tidak ada barang yang menunggu di gudang.</p></div>}
          {p.resi.length > 0 && (
            <form action={kirimSortir} className="stack">
              <PilihSemua />
              {[...grup.entries()].map(([k, list]) => (
                <section key={k} className="card stack">
                  <h2 style={{ margin: 0 }}><Icon name="pin" size={18} /> {k} <span className="muted">· {list.length} resi</span></h2>
                  {list.map((x) => (
                    <label key={x.id} className="pilihbaris">
                      <input type="checkbox" name="ids" value={x.id} disabled={x.perluQc} />
                      <Link href={`/app/resi/${x.id}`} className="mono">{x.resiNo}</Link>
                      <span className="muted">{x.penerima}{x.kecamatan ? ` · ${x.kecamatan}` : ""} · {x.koli} koli</span>
                      <UmurHub hari={x.hari} />
                      {x.perluQc && <Link href="/app/gudang?tab=qc" className="pill warn">Periksa QC dulu</Link>}
                    </label>
                  ))}
                </section>
              ))}
              <div className="card stack">
                <div className="rbf"><label className="f" htmlFor="sortir-driver">Driver (untuk armada Kamil)</label>
                  <select id="sortir-driver" name="driver" defaultValue=""><option value="">Pilih driver…</option>{p.driver.map((d) => <option key={d.id} value={d.id}>{d.nama}</option>)}</select>
                  {p.driver.length === 0 && <p className="hint">Belum ada akun driver aktif di gudang ini.</p>}</div>
                <div className="pilihaksi">
                  <SubmitButton name="jalur" value="ARMADA" className="btn" steps={["Menyerahkan ke driver…"]}>Antar: armada Kamil</SubmitButton>
                  <SubmitButton name="jalur" value="MV" className="btn ghost" steps={["Menyerahkan ke MV…"]}>Serahkan ke divisi MV</SubmitButton>
                </div>
                <p className="hint" style={{ margin: 0 }}>Armada Kamil: driver menutup resi dengan foto dan tanda tangan penerima. Divisi MV: MV memilih vendor, lalu menutup resi dan menerima surat jalan kembali.</p>
              </div>
            </form>
          )}
          {p.terkirim.length > 0 && (
            <section className="card stack">
              <h2 style={{ margin: 0 }}>Sudah disortir, belum diterima <span className="muted">· {p.terkirim.length}</span></h2>
              <Daftar p={sp.hal} path="/app/sortir" kelas="stack" satuan="resi" items={p.terkirim.map((x) => (
                <form key={x.id} action={batalSortir} className="pilihbaris">
                  <input type="hidden" name="id" value={x.id} />
                  <Link href={`/app/resi/${x.id}`} className="mono">{x.resiNo}</Link>
                  <span className="muted">{x.jalur === "ARMADA" ? `Armada Kamil · ${x.driver ?? "-"}` : "Divisi MV"} · {tanggalWaktu(x.pada)}</span>
                  {x.bisaBatal && <SubmitButton className="btn ghost" steps={["Membatalkan…"]}>Batalkan</SubmitButton>}
                </form>
              ))} />
            </section>
          )}
        </>
      )}
    </main>
  );
}
