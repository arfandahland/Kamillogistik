import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import StatRow from "@/components/StatRow";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import Daftar from "@/components/Daftar";
import { tanggal } from "@/lib/brand";
import { ST_ARMADA, jatuhTempo, type DaftarArmada } from "@/lib/armada";
import FormKendaraan from "./FormKendaraan";

export const metadata: Metadata = { title: "Armada dan Driver" };

type KurirPilihan = { id: string; nama: string; status: "IDLE" | "ON_DUTY"; tugas: number; antar: number };
type Armada = { kurir: (KurirPilihan & { cabang: string | null; terakhir: string | null })[]; belumDitugaskan: number; terlewat: number };

export default async function ArmadaHalaman({ searchParams }: { searchParams: Promise<{ hal?: string; t?: string; ok?: string; e?: string }> }) {
  const sp = await searchParams;
  const me = await requireRole(["SUPER_ADMIN", "OWNER", "KEPALA_OPS"]);
  const tabDriver = sp.t === "driver";
  const [q, a] = await Promise.all([tabDriver ? staffRpc<Armada>("staff_fleet") : Promise.resolve({ data: null as Armada | null, error: null }),
    tabDriver ? Promise.resolve({ data: null as DaftarArmada | null, error: null }) : staffRpc<DaftarArmada>("armada_daftar")]);
  const d = q.data;
  const idle = d?.kurir.filter((k) => k.status === "IDLE").length ?? 0;
  const duty = (d?.kurir.length ?? 0) - idle;
  const v = a.data, items = v?.items ?? [];
  const ubah = me.role !== "OWNER";
  const tempo = items.filter((k) => v && jatuhTempo(k, v.hariIni).length > 0).length;
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <h1>Armada dan driver</h1>
      <div className="chips"><Link className={`chip${tabDriver ? "" : " on"}`} href="/app/armada">Kendaraan</Link><Link className={`chip${tabDriver ? " on" : ""}`} href="/app/armada?t=driver">Driver</Link></div>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {(sp.e || q.error || a.error) && <div className="err" role="alert">{sp.e ?? q.error ?? a.error}</div>}
      {!tabDriver && v && (
        <>
          <StatRow items={[
            { ikon: "truck", n: items.filter((k) => k.status === "SIAP").length, label: "Siap dipakai" },
            { ikon: "alert", n: items.filter((k) => k.status === "SERVIS" || k.status === "RUSAK").length, label: "Servis atau rusak" },
            { ikon: "clock", n: tempo, label: "Surat atau servis jatuh tempo", warm: tempo > 0 },
          ]} />
          {ubah && <details className="card admnew"><summary><Icon name="plus" size={20} /> Tambah kendaraan</summary><FormKendaraan cabang={v.cabang} /></details>}
          {items.length === 0 && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="truck" size={28} /></span><b>Belum ada kendaraan</b></div>}
          <Daftar p={sp.hal} path="/app/armada" satuan="kendaraan" kelas="stack" items={items.map((k) => (
            <article key={k.id} className="card stack" style={{ gap: 4 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b className="mono">{k.plat}</b><span className={`pill ${k.status === "SIAP" ? "ok" : k.status === "NONAKTIF" ? "" : "bad"}`}>{ST_ARMADA[k.status]}</span></div>
              <div>{k.jenis}{k.kg ? ` · ${k.kg.toLocaleString("id-ID")} kg` : ""}{k.cbm ? ` · ${k.cbm.toLocaleString("id-ID")} CBM` : ""}</div>
              <div className="muted small">{k.cabang}{k.catatan ? ` · ${k.catatan}` : ""}</div>
              <div className="muted small">{([["STNK", k.stnk], ["KIR", k.kir], ["Asuransi", k.asuransi], ["Servis", k.servis]] as const).map(([n, t]) => `${n} ${t ? tanggal(t) : "belum diisi"}`).join(" · ")}</div>
              {jatuhTempo(k, v.hariIni).length > 0 && <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{jatuhTempo(k, v.hariIni).map((x) => <span key={x.nama} className={`pill ${x.sisa < 0 ? "bad" : "wait"}`}>{x.teks}</span>)}</div>}
              {ubah && <details><summary style={{ cursor: "pointer" }}>▾ Ubah data</summary><FormKendaraan k={k} cabang={v.cabang} /></details>}
            </article>))} />
        </>)}
      {tabDriver && (
        <>
          <p className="muted">Driver bertugas bila punya tugas atau barang yang sedang diantar. Selain itu dianggap bebas dan siap diberi tugas.</p>
      <StatRow items={[
        { ikon: "users", n: idle, label: "Driver bebas" },
        { ikon: "truck", n: duty, label: "Sedang bertugas" },
      ]} />
      <Daftar p={sp.hal} path="/app/armada" params={{ t: "driver" }} satuan="kurir" kelas="stagger fstack" items={(d?.kurir ?? []).map((k) => (
          <article key={k.id} className="card stack" style={{ gap: 4 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><b>{k.nama}</b><span className={`pill ${k.status === "IDLE" ? "ok" : "go"}`}>{k.status === "IDLE" ? "Bebas" : "Bertugas"}</span></div>
            <div className="muted">{k.cabang ?? "Semua cabang"} · {k.tugas} tugas jemput · {k.antar} barang diantar</div>
            {k.terakhir && <div className="muted">Aktivitas terakhir {new Date(k.terakhir).toLocaleString("id-ID", { timeZone: "Asia/Makassar", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>}
          </article>
        ))} />
      {(d?.kurir ?? []).length === 0 && !q.error && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="truck" size={28} /></span><b>Belum ada driver di cabang ini</b><p className="muted" style={{ margin: "4px 0 0" }}>Pemilik membuat akun driver di menu Petugas.</p></div>}
        </>)}
    </main>
  );
}
