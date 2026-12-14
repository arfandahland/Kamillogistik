import Potong from "./Potong";
import Link from "next/link";
import SubmitButton from "@/components/SubmitButton";
import { kirimLaporanShift } from "@/app/app/gudang/actions";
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
export default function HubDashboard({ d, pesanOwner, kendala = 0, transit = 0 }: { d: HubData; pesanOwner?: string; kendala?: number; transit?: number }) {
  const totalGudang = d.papan.reduce((a, x) => a + x.n, 0), kgGudang = d.papan.reduce((a, x) => a + Number(x.kg), 0);
  const belum = Number(d.papan.find((x) => x.k === "Menunggu ditimbang")?.n ?? 0), siapKirim = Number(d.papan.find((x) => x.k === "Siap dimuat")?.n ?? 0);
  const maksPapan = Math.max(1, ...d.papan.map((x) => x.n));
  const perhatian = d.mengendap.length + d.serah.length + d.selisih.length;
  const ringkas = `*Ringkasan shift ${d.cabang}*\n${new Date(d.tanggal).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}\n\n• Resi baru: ${d.hari.resiBaru}\n• Barang diterima gudang: ${d.hari.diterima}\n• Barang dimuat: ${d.hari.dimuat}\n• Barang sampai ke penerima: ${d.hari.terkirim}\n• Barang di gudang sekarang: ${totalGudang} (${kgGudang.toFixed(1)} kg)\n• Mengendap lebih 24 jam: ${d.mengendap.length}\n• Serah terima macet: ${d.serah.length}\n• Selisih manifest terbuka: ${d.selisih.length}\n• Piutang cabang: ${rupiah(d.piutang.belumLunas)} (lewat tempo ${rupiah(d.piutang.jatuhTempo)})`;
  return (
    <section className="hub stack" aria-label="Dashboard manajer gudang">
      <h1 className="sr-only">Dashboard {d.cabang}</h1>
      <div className="card stack" style={{ gap: 6 }}>
        <b>Yang perlu kamu lakukan</b>
        {belum > 0 ? (<><Link className="btn block" href="/app/pindai">Proses barang berikutnya</Link><small className="muted">{belum} barang menunggu: terima, timbang, cek kondisi, taruh di rak. Pindai kodenya untuk mulai.</small></>)
          : d.selisih.length + d.serah.length > 0 ? (<><Link className="btn block" href="/app/serah">Selesaikan serah terima dan selisih</Link><small className="muted">{d.serah.length} serah terima dan {d.selisih.length} selisih muatan menunggu.</small></>)
          : <p className="muted" style={{ margin: 0 }}>Tidak ada barang menunggu. Pindai barang yang baru datang.</p>}
      </div>
      <StatRow items={[
        { ikon: "scale", n: belum, label: "Menunggu diproses", sub: "Terima, ukur, QC, tempatkan", href: "/app/pindai", warm: belum > 0 },
        { ikon: "check", n: siapKirim, label: "Stok siap kirim", sub: "Sudah ditimbang dan ditempatkan", href: "/app/gudang" },
        { ikon: "flip", n: transit, label: "Transit / sortir tujuan akhir", sub: "Teruskan ke gudang tujuan", href: "/app/sortir" },
        { ikon: "down", n: d.hari.diterima, label: "Barang masuk hari ini", href: "/app/arus?a=MASUK" },
        { ikon: "truck", n: d.hari.dimuat, label: "Barang keluar hari ini", href: "/app/arus?a=KELUAR" },
        { ikon: "alert", n: kendala, label: "Kendala pengiriman", sub: kendala > 0 ? "Perlu ditangani" : "Tidak ada", href: "/app/kendala", warm: kendala > 0 },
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

      <div className="hubgrid">
        {/* 1. Papan gudang */}
        <article className="card hubcard span2">
          <header><span className="hi"><Icon name="layers" size={20} /></span><h2>Papan gudang</h2><b className="big">{totalGudang}<small> barang · {kgGudang.toFixed(1)} kg</small></b></header>
          {d.papan.length === 0 ? <p className="muted">Gudang sedang kosong.</p> : (
            <ul className="bars">{d.papan.map((x) => <li key={x.k}><span>{x.k}</span><i style={{ width: `${Math.max(6, (x.n / maksPapan) * 100)}%` }} /><b>{x.n}<small> · {Number(x.kg).toFixed(1)} kg</small></b></li>)}</ul>
          )}
        </article>

        {/* 10. Ringkasan shift ke WhatsApp */}
        <article className="card hubcard span2 shift">
          <header><span className="hi"><Icon name="chat" size={20} /></span><h2>Laporan akhir shift</h2></header>
          <ul className="shiftgrid" aria-label="Isi laporan">
            <li><span className="si"><Icon name="plus" size={18} /></span><b>{d.hari.resiBaru}</b><small>Resi baru</small></li>
            <li><span className="si"><Icon name="down" size={18} /></span><b>{d.hari.diterima}</b><small>Diterima</small></li>
            <li><span className="si"><Icon name="truck" size={18} /></span><b>{d.hari.dimuat}</b><small>Dimuat</small></li>
            <li><span className="si"><Icon name="check" size={18} /></span><b>{d.hari.terkirim}</b><small>Sampai</small></li>
            <li><span className="si"><Icon name="layers" size={18} /></span><b>{totalGudang}</b><small>Di gudang</small></li>
            <li><span className="si"><Icon name="alert" size={18} /></span><b>{kendala}</b><small>Kendala</small></li>
          </ul>
          <a className="btn shine" href={pesanOwner ? `https://wa.me/${pesanOwner}?text=${encodeURIComponent(ringkas)}` : waLink(ringkas)} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={20} /> Kirim ringkasan ke Pemilik</a>
          <form action={kirimLaporanShift}><SubmitButton className="btn ghost block" steps={["Mengirim laporan…"]}>Kirim laporan ke aplikasi Pemilik</SubmitButton></form>
          <p className="hint" style={{ margin: "6px 0 0" }}>WhatsApp: pesan sudah terisi angka hari ini, tinggal tekan kirim. Laporan juga masuk ke aplikasi Pemilik otomatis tiap malam pukul 23.30 Wita.</p>
        </article>
        </div>
    </section>
  );
}
