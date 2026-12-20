import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import { staffRpc } from "@/lib/supabase/server";
import { tanggalWaktu } from "@/lib/brand";
import StatRow from "@/components/StatRow";
import { requireRole } from "@/lib/auth";
import Daftar from "@/components/Daftar";
import SubmitButton from "@/components/SubmitButton";
import { terimaSemuaSerah, batalkanSerah } from "../actions";
import BackLink from "@/components/BackLink";

export const metadata: Metadata = { title: "Serah Terima" };

export default async function Serah({ searchParams }: { searchParams: Promise<{ hal?: string; ok?: string; e?: string }> }) {
  const sp = await searchParams;
  await requireRole(["HUB_MANAGER","DRIVER","CONTAINER_DRIVER","MITRA_POS"]);
  const p = await staffRpc<{ id: string; shipmentId: string; resiNo: string; fromName: string; createdAt: string }[]>("my_pending_handovers");
  const list = p.data ?? [];
  const keluar = await staffRpc<{ id: string; shipmentId: string; resiNo: string; toName: string; createdAt: string }[]>("my_outgoing_handovers");
  const out = keluar.data ?? [];
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Serah terima</h1><p className="muted">Barang yang diserahkan kepada Anda. Periksa barangnya, lalu terima.</p></div></div>
      <StatRow items={[{ ikon: "swap", n: list.length, label: "Menunggu diterima", sub: list.length ? "Ketuk untuk memeriksa" : "Semua sudah diterima", warm: list.length > 0 }]} />
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}{sp.e && <div className="err" role="alert">{sp.e}</div>}
      {p.error && <div className="err">{p.error}</div>}
      {list.length > 0 && <form action={terimaSemuaSerah}><SubmitButton className="btn green" steps={["Menerima…"]}>{list.length > 1 ? `Terima semua (${list.length} barang)` : "Terima barang"}</SubmitButton></form>}
      <Daftar p={sp.hal} path="/app/serah" params={{  }} kelas="rlist stagger" satuan="barang" items={list.map((h) => (
          <div key={h.id} className="stack" style={{ gap: 6 }}>
          <Link href={`/app/resi/${h.shipmentId}`} className="card resi lift">
            <span className="ic warm"><Icon name="swap" size={24} /></span>
            <span className="meta"><span className="toprow"><b className="no">{h.resiNo}</b><span className="pill new">Perlu diterima</span></span><small>Dari {h.fromName}</small><small>{tanggalWaktu(h.createdAt)}</small></span>
          </Link>
          <details className="card"><summary>Bukan untuk saya? Tolak serah terima</summary>
            <form action={batalkanSerah} className="stack" style={{ gap: 6, marginTop: 8 }}><input type="hidden" name="hid" value={h.id} />
              <label className="f" htmlFor={`tl-${h.id}`}>Alasan menolak (wajib)</label><input id={`tl-${h.id}`} name="alasan" required minLength={3} maxLength={300} />
              <SubmitButton className="btn ghost" steps={["Menolak…"]}>Tolak serah terima</SubmitButton></form></details>
          </div>
        ))} />
      {out.length > 0 && (
        <section className="stack" style={{ gap: 8 }} aria-label="Serah terima keluar">
          <h2 style={{ margin: 0 }}>Anda serahkan, belum diterima ({out.length})</h2>
          {out.map((h) => (
            <details key={h.id} className="card"><summary><b className="no">{h.resiNo}</b> · ke {h.toName} · {tanggalWaktu(h.createdAt)}</summary>
              <form action={batalkanSerah} className="stack" style={{ gap: 6, marginTop: 8 }}><input type="hidden" name="hid" value={h.id} />
                <label className="f" htmlFor={`bt-${h.id}`}>Alasan menarik kembali (wajib)</label><input id={`bt-${h.id}`} name="alasan" required minLength={3} maxLength={300} placeholder="Mis. salah orang" />
                <SubmitButton className="btn ghost" steps={["Menarik…"]}>Tarik kembali</SubmitButton></form></details>
          ))}
        </section>
      )}
      <div>
        {list.length === 0 && !p.error && (
          <div className="card kosong">
            <span className="kic"><Icon name="check" size={28} /></span>
            <b>Tidak ada yang menunggu</b>
            <p className="muted">Semua barang yang diserahkan kepada Anda sudah diterima.</p>
          </div>
        )}
      </div>
    </main>
  );
}
