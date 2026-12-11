import Ringkas from "./Ringkas";
import Potong from "./Potong";
import Link from "next/link";
import { STATUS_LABEL, type AnyStatus, ROLE_LABEL } from "@kamil/core";
import Icon from "./Icon";
import StatRow from "./StatRow";
import { rupiah, waLink } from "@/lib/brand";

export type HubData = {
  cabang: string; tanggal: string;
  papan: { k: string; n: number; kg: number }[];
  mengendap: { id: string; resiNo: string; status: AnyStatus; receiverName: string; receiverPhone: string | null; jam: number }[];
  agenda: { berangkat: Agenda[]; tiba: Agenda[] };
  tim: { nama: string; role: string; hariIni: number; minggu: number }[];
  target: { hariIni: number; rata: number | null; tren: { d: string; n: number }[] };
  selisih: { id: string; manifestId: string; code: string; expected: number; found: number }[];
  piutang: { belumLunas: number; jatuhTempo: number; lembar: number; lembarLewat: number; terlamaHari: number };
  serah: { id: string; shipmentId: string; resiNo: string; dari: string; ke: string; jam: number }[];
  jemput: { baru: number; tertuaJam: number };
  hari: { resiBaru: number; diterima: number; dimuat: number; terkirim: number };
};
type Agenda = { id: string; code: string; kota: string; status: string; mode: string; waktu: string | null };

const PERAN: Record<string, string> = { ...ROLE_LABEL, MITRA_POS: "Kasir", DRIVER: "Driver", DEPO: "PIC Depo" };
const jam = (n: number) => (n >= 48 ? `${Math.floor(n / 24)} hari` : `${n} jam`);
const wkt = (iso: string | null) => (iso ? new Date(iso).toLocaleString("id-ID", { timeZone: "Asia/Makassar", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).replace(/\./g, ":") : "jadwal belum diisi");
const STMAN: Record<string, string> = { OPEN: "Sedang diisi", SEALED: "Siap berangkat", IN_TRANSIT: "Di perjalanan", ARRIVED: "Sudah tiba" };

/** Dashboard Kepala gudang: empat angka, satu daftar perlu tindakan, agenda manifest, dan ringkasan shift. Data berasal dari satu panggilan hub_dashboard. */
export default function HubDashboard({ d, pesanOwner }: { d: HubData; pesanOwner?: string }) {
  const totalGudang = d.papan.reduce((a, x) => a + x.n, 0), kgGudang = d.papan.reduce((a, x) => a + Number(x.kg), 0);
  const maksPapan = Math.max(1, ...d.papan.map((x) => x.n));
  const perhatian = d.mengendap.length + d.serah.length + d.selisih.length;
  const ringkas = `*Ringkasan shift ${d.cabang}*\n${new Date(d.tanggal).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}\n\n• Resi baru: ${d.hari.resiBaru}\n• Barang diterima gudang: ${d.hari.diterima}\n• Barang dimuat: ${d.hari.dimuat}\n• Barang sampai ke penerima: ${d.hari.terkirim}\n• Barang di gudang sekarang: ${totalGudang} (${kgGudang.toFixed(1)} kg)\n• Mengendap lebih 24 jam: ${d.mengendap.length}\n• Serah terima macet: ${d.serah.length}\n• Selisih manifest terbuka: ${d.selisih.length}\n• Piutang cabang: ${rupiah(d.piutang.belumLunas)} (lewat tempo ${rupiah(d.piutang.jatuhTempo)})`;
  return (
    <section className="hub stack" aria-label="Dashboard manajer gudang">
      <h1 className="sr-only">Dashboard {d.cabang}</h1>
      <StatRow items={[
        { ikon: "layers", n: totalGudang, label: "Di gudang sekarang", sub: `${kgGudang.toFixed(1)} kg` },
        { ikon: "down", n: d.hari.diterima, label: "Diterima gudang hari ini" },
        { ikon: "truck", n: d.hari.dimuat, label: "Dimuat hari ini" },
        { ikon: "check", n: d.hari.terkirim, label: "Sampai ke penerima hari ini" },
      ]} />
      <div className="hubhead card">
        <div><small>Gudang</small><b>{d.cabang}</b></div>
        <div className={`hubalert ${perhatian ? "warn" : "ok"}`}><Icon name={perhatian ? "clock" : "check"} size={18} /> {perhatian ? `${perhatian} hal perlu perhatian` : "Semua terkendali"}</div>
      </div>


      <div className="hubgrid">
        {/* Perlu tindakan: barang mengendap, selisih manifest, serah terima macet dalam satu kartu */}
        <article className={`card hubcard span2 ${perhatian ? "flag" : "nol"}`}>
          <header><span className="hi warm"><Icon name="clock" size={20} /></span><h2>Perlu tindakan</h2><span className="pill">{perhatian}</span></header>
          {perhatian === 0 ? <p className="muted">Tidak ada barang mengendap, selisih manifest, atau serah terima yang macet.</p> : (
            <div className="stack">
              {d.mengendap.length > 0 && <div><h3>Barang diam lebih dari 24 jam</h3>
                <Potong tag="ul" kelas="rows" batas={4} satuan="resi" items={d.mengendap.map((m) => (
                  <li key={m.id}><Link href={`/app/resi/${m.id}`}><b>{m.resiNo}</b><small>{STATUS_LABEL[m.status] ?? m.status} · {m.receiverName}</small></Link><span className="age">{jam(m.jam)}</span></li>
                ))} /></div>}
              {d.selisih.length > 0 && <div><h3>Selisih manifest</h3><ul className="rows">{d.selisih.map((s) => <li key={s.id}><Link href={`/app/manifest/${s.manifestId}`}><b>{s.code}</b><small>seharusnya {s.expected}, ditemukan {s.found}</small></Link></li>)}</ul></div>}
              {d.serah.length > 0 && <div><h3>Serah terima macet</h3><ul className="rows">{d.serah.map((s) => <li key={s.id}><Link href={`/app/resi/${s.shipmentId}`}><b>{s.resiNo}</b><small>{s.dari} → {s.ke}</small></Link><span className="age">{jam(s.jam)}</span></li>)}</ul></div>}
            </div>
          )}
        </article>

        {/* 4. Agenda manifest */}
        <article className="card hubcard span2">
          <header><span className="hi"><Icon name="ship" size={20} /></span><h2>Agenda manifest</h2><Link href="/app/manifest" className="more">Semua</Link></header>
          <div className="agenda">
            <div><h3>Berangkat dari sini</h3>{d.agenda.berangkat.length === 0 ? <p className="muted">Belum ada yang dijadwalkan.</p> : <ul className="rows">{d.agenda.berangkat.map((a) => <li key={a.id}><Link href={`/app/manifest/${a.id}`}><b>{a.code}</b><small>ke {a.kota} · {STMAN[a.status] ?? a.status} · {wkt(a.waktu)}</small></Link></li>)}</ul>}</div>
            <div><h3>Tiba di sini</h3>{d.agenda.tiba.length === 0 ? <p className="muted">Tidak ada muatan menuju gudang ini.</p> : <ul className="rows">{d.agenda.tiba.map((a) => <li key={a.id}><Link href={`/app/manifest/${a.id}`}><b>{a.code}</b><small>dari {a.kota} · {STMAN[a.status] ?? a.status} · {wkt(a.waktu)}</small></Link></li>)}</ul>}</div>
          </div>
        </article>

      </div>

      <Ringkas judul="Lainnya" ringkas="Papan gudang, kinerja tim, laporan shift">
        <div className="hubgrid">
        {/* 1. Papan gudang */}
        <article className="card hubcard span2">
          <header><span className="hi"><Icon name="layers" size={20} /></span><h2>Papan gudang</h2><b className="big">{totalGudang}<small> barang · {kgGudang.toFixed(1)} kg</small></b></header>
          {d.papan.length === 0 ? <p className="muted">Gudang sedang kosong.</p> : (
            <ul className="bars">{d.papan.map((x) => <li key={x.k}><span>{x.k}</span><i style={{ width: `${Math.max(6, (x.n / maksPapan) * 100)}%` }} /><b>{x.n}<small> · {Number(x.kg).toFixed(1)} kg</small></b></li>)}</ul>
          )}
        </article>

        {/* 9. Kinerja tim */}
        <article className="card hubcard span2">
          <header><span className="hi"><Icon name="users" size={20} /></span><h2>Kinerja tim gudang</h2></header>
          {d.tim.length === 0 ? <p className="muted">Belum ada petugas lain di gudang ini.</p> : (
            <ul className="rows tim">{d.tim.map((t) => <li key={t.nama}><span><b>{t.nama}</b><small>{PERAN[t.role] ?? t.role}</small></span><span className="num"><b>{t.hariIni}</b><small>hari ini</small></span><span className="num"><b>{t.minggu}</b><small>7 hari</small></span></li>)}</ul>
          )}
        </article>

        {/* 10. Ringkasan shift ke WhatsApp */}
        <article className="card hubcard span2 shift">
          <header><span className="hi"><Icon name="chat" size={20} /></span><h2>Laporan akhir shift</h2></header>
          <a className="btn" href={pesanOwner ? `https://wa.me/${pesanOwner}?text=${encodeURIComponent(ringkas)}` : waLink(ringkas)} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={20} /> Kirim ringkasan ke Pemilik</a>
          <p className="hint" style={{ margin: "6px 0 0" }}>Pesan sudah terisi angka hari ini. Tinggal tekan kirim di WhatsApp.</p>
        </article>
        </div>
      </Ringkas>
    </section>
  );
}
