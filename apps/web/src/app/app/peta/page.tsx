import Daftar from "@/components/Daftar";
import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import { requireOwnerView } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { tanggalWaktu } from "@/lib/brand";
import BackLink from "@/components/BackLink";
import PetaNyata, { type TitikDriver } from "@/components/PetaNyata";
import SegarkanBerkala from "@/components/SegarkanBerkala";

export const metadata: Metadata = { title: "Peta Pantauan" };
export const dynamic = "force-dynamic";
type Node = { id: string; code: string; city: string; type: string; lat: number; lng: number; active: number; stuck: number };
type Lane = { id: string; code: string; status: string; mode: string; from: string; to: string; fromCity: string; toCity: string; resi: number; carrier: string | null; eta: string | null; late: boolean };
const LANE_LABEL: Record<string, string> = { OPEN: "Sedang diisi", SEALED: "Disegel, siap berangkat", IN_TRANSIT: "Dalam perjalanan", ARRIVED: "Tiba, menunggu dibongkar" };

export default async function Peta({ searchParams }: { searchParams: Promise<{ hal?: string }> }) {
  await requireOwnerView();
  const sp = await searchParams;
  const [r, d] = await Promise.all([staffRpc<{ nodes: Node[]; lanes: Lane[] }>("owner_map"), staffRpc<TitikDriver[]>("driver_posisi_list")]);
  const nodes = r.data?.nodes ?? [], lanes = r.data?.lanes ?? [], driver = d.data ?? [];
  const lateN = lanes.filter((l) => l.late).length, stuckN = nodes.reduce((a, n) => a + n.stuck, 0);
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <SegarkanBerkala />
      <BackLink />
      <h1>Peta pantauan</h1>
      <p className="muted" style={{ marginTop: -6 }}>Kota, muatan antar kota, dan posisi driver. Diperbarui sendiri tiap 30 detik.</p>
      {r.error && <div className="err">{r.error}</div>}
      <div className="stats" style={{ marginTop: 12 }}>
        <div className="stat"><div className="si"><Icon name="layers" size={22} /></div><b>{lanes.length}</b><span>Muatan aktif</span></div>
        <div className={`stat ${lateN ? "warm" : ""}`}><div className="si"><Icon name="clock" size={22} /></div><b>{lateN}</b><span>Lewat perkiraan tiba</span></div>
        <div className={`stat ${stuckN ? "warm" : "dx"}`}><div className="si"><Icon name="alert" size={22} /></div><b>{stuckN}</b><span>Resi tertahan 24 jam+</span></div>
        <div className="stat dx"><div className="si"><Icon name="pin" size={22} /></div><b>{driver.length}</b><span>Driver terpantau</span></div>
      </div>
      <div className="card">
        <PetaNyata kota={nodes} jalur={lanes} driver={driver} />
        <div className="petaket"><span><i className="pkota on" /> Kota (angka = resi aktif)</span><span><i className="pkota tahan" /> Ada resi tertahan</span><span><i className="pdriver" /> Driver</span><span><i className="pgaris" /> Muatan berjalan</span></div>
      </div>
      <h2 style={{ margin: "6px 2px 0" }}>Muatan</h2>
      <Daftar p={sp.hal} path="/app/peta" kelas="stagger fstack" satuan="muatan" items={lanes.map((l) => (
          <Link key={l.id} href={`/app/manifest/${l.id}`} className={`card resi lift ${l.late ? "latecard" : ""}`}>
            <span className="ic"><Icon name={l.mode === "UDARA" ? "plane" : l.mode === "DARAT" ? "truck" : "ship"} size={24} /></span>
            <span className="meta"><span className="toprow"><b className="no">{l.fromCity} → {l.toCity}</b><span className={`pill ${l.late ? "warn" : ""}`}>{LANE_LABEL[l.status] ?? l.status}</span></span>
              <small>{l.code}</small><small>{l.resi} resi{l.carrier ? ` · ${l.carrier}` : ""}{l.eta ? ` · tiba ${tanggalWaktu(l.eta)}` : ""}{l.late ? " · LEWAT PERKIRAAN" : ""}</small></span>
          </Link>
        ))} />
      {lanes.length === 0 && !r.error && <div className="card" style={{ textAlign: "center" }}><b>Tidak ada muatan berjalan</b><p className="muted" style={{ margin: "4px 0 0" }}>Muatan akan tampil di sini setelah gudang membuat manifest.</p></div>}
    </main>
  );
}
