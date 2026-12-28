import { namaJabatan } from "@/lib/jabatan";
import Link from "next/link";
import { STATUS_LABEL, type AnyStatus, ROLE_LABEL } from "@kamil/core";
import Icon from "./Icon";
import { Spark, HBars } from "./Charts";
import TargetForm from "./TargetForm";
import StatRow from "./StatRow";
import Ringkas from "./Ringkas";
import Potong from "./Potong";
import { hpTampil, rupiah, waLink } from "@/lib/brand";
import { waNumber } from "@/lib/publicRpc";

const jam = (n: number) => (n >= 48 ? `${Math.floor(n / 24)} hari` : `${n} jam`);
const wkt = (iso: string | null) => (iso ? new Date(iso).toLocaleString("id-ID", { timeZone: "Asia/Makassar", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).replace(/\./g, ":") : "belum diisi");
const peta = (alamat: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(alamat)}`;

function Kartu({ ikon, judul, warm, flag, span, children, aksi, lipat, ringkas }: { ikon: string; judul: string; warm?: boolean; flag?: boolean; span?: boolean; children: React.ReactNode; aksi?: React.ReactNode; /** Bagian sekunder: terlipat, judul tetap terlihat. */ lipat?: boolean; ringkas?: string }) {
  if (lipat) return <Ringkas statis className={`hubcard ${span ? "span2" : ""} ${flag ? "flag" : ""}`} judul={judul} lencana={aksi} ringkas={ringkas}>{children}</Ringkas>;
  return <article className={`card hubcard ${span ? "span2" : ""} ${flag ? "flag" : ""}`}><header><span className={`hi ${warm ? "warm" : ""}`}><Icon name={ikon} size={20} /></span><h2>{judul}</h2>{aksi}</header>{children}</article>;
}
const Kosong = ({ t }: { t: string }) => <p className="muted" style={{ margin: 0 }}>{t}</p>;
const Angka = ({ n, l }: { n: number | string; l: string }) => <div><b>{n}</b><small>{l}</small></div>;

/* ================= PEMILIK ================= */
export type OwnerInsight = {
  peringatan: { mengendap: number; serahMacet: number; selisih: number; piutangLewat: number; tagihanLewat: number; klaimTerbuka: number; jemputBaru: number; calonMitra: number; lamaranBaru: number };
  proyeksi: { omzetBulanIni: number; omzetBulanLalu: number; hariBerjalan: number; hariBulan: number; perkiraan: number; target: number };
  cabang: { name: string; type: string; city: string; resi: number; omzet: number; terkirim: number; bermasalah: number }[];
  pelangganTeratas: { nama: string; korporat: boolean; resi: number; omzet: number; hariSejak: number }[];
  rating: { rata: number | null; jumlah: number; bintang1_2: number };
  sistem: { akunAktif: number; perPeran: Record<string, number>; langkah24Jam: number; resiTotal: number; aktivitasTerakhir: string | null };
};
const PERAN: Record<string, string> = { ...ROLE_LABEL, MITRA_POS: "Kasir", DRIVER: "Driver", DEPO: "PIC Depo" };

export type PenjualanOwner = { dari: string; sampai: string; resi: number; omzet: number; omzetSebelumnya: number; omzetSemua: number; harian: { d: string; n: number; omzet: number }[]; items: { id: string; resiNo: string; at: string; pelanggan: string; tujuan: string; status: AnyStatus; total: number | null; invoiceStatus: string | null }[] };

/** Kartu Pemilik: penjualan dari pelanggan yang Kasir tandai "Dari Owner" (bulan berjalan), langsung dari resi yang Kasir buat. */
export function PenjualanOwnerKartu({ d }: { d: PenjualanOwner }) {
  const porsi = d.omzetSemua > 0 ? Math.round((d.omzet / d.omzetSemua) * 100) : 0;
  const naik = d.omzetSebelumnya > 0 ? Math.round(((d.omzet - d.omzetSebelumnya) / d.omzetSebelumnya) * 100) : null;
  const bulan = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "Asia/Makassar" }).format(new Date(d.dari));
  return (
    <Kartu ikon="users" judul={`Penjualan dari Owner (${bulan})`} span flag={d.resi > 0}>
      {d.resi === 0 ? <Kosong t="Belum ada resi yang ditandai Dari Owner bulan ini. Kasir memilih sumber pelanggan saat membuat resi." /> : (<>
        <p style={{ margin: 0 }}><b className="big">{rupiah(d.omzet)}</b><small className="muted"> dari {d.resi} resi · {porsi}% dari seluruh omzet</small></p>
        {naik != null && <p className="hint" style={{ margin: 0 }}><span className={naik >= 0 ? "up" : "down"}>{naik >= 0 ? "▲" : "▼"} {Math.abs(naik)}%</span> dibanding periode sebelumnya ({rupiah(d.omzetSebelumnya)})</p>}
        {d.harian.length > 1 && <div className="sparkbox"><Spark values={d.harian.map((h) => h.omzet)} color="var(--teal)" /></div>}
        <Potong tag="ul" kelas="rows" batas={5} items={d.items.map((r) => <li key={r.id}><Link href={`/app/resi/${r.id}`}><b>{r.resiNo}</b><small>{r.pelanggan} · {r.tujuan} · {STATUS_LABEL[r.status] ?? r.status}</small></Link><span>{r.total != null ? rupiah(r.total) : "belum ada tagihan"}</span></li>)} satuan="resi" />
      </>)}
    </Kartu>
  );
}

export function OwnerInsights({ d }: { d: OwnerInsight }) {
  const p = d.peringatan, pr = d.proyeksi;
  const butir = [
    { n: p.mengendap, t: "barang diam lebih dari 48 jam", href: "/app/peta", ikon: "clock" },
    { n: p.serahMacet, t: "serah terima belum diterima lebih 8 jam", href: "/app/tindak-lanjut", ikon: "swap" },
    { n: p.selisih, t: "selisih manifest terbuka", href: "/app/manifest", ikon: "shield" },
    { n: p.tagihanLewat, t: `tagihan lewat jatuh tempo (${rupiah(p.piutangLewat)})`, href: "/app/tagihan", ikon: "cash" },
    { n: p.klaimTerbuka, t: "klaim atau keluhan belum selesai", href: "/app/klaim", ikon: "shield" },
    { n: p.calonMitra, t: "calon mitra baru menunggu dihubungi", href: "/app/calon-mitra", ikon: "store" },
    { n: p.lamaranBaru, t: "lamaran kerja baru", href: "/app/lamaran", ikon: "users" },
  ].filter((x) => x.n > 0);
  const capai = pr.target ? Math.min(100, Math.round((pr.omzetBulanIni / pr.target) * 100)) : 0;
  const naik = pr.omzetBulanLalu > 0 ? Math.round(((pr.perkiraan - pr.omzetBulanLalu) / pr.omzetBulanLalu) * 100) : null;
  const ratingTeks = d.rating.jumlah > 0 && d.rating.rata != null ? `${String(d.rating.rata).replace(".", ",")} dari 5` : "belum ada";
  return (
    <section className="hub stack" aria-label="Wawasan Pemilik">
      <div className="dcols">
        <div className="dkol">
        <Kartu ikon="clock" judul="Pusat peringatan" warm flag={butir.length > 0} span aksi={<span className="pill">{butir.length}</span>}>
          {butir.length === 0 ? <Kosong t="Tidak ada yang perlu ditindaklanjuti. Semua terkendali." /> : <ul className="rows">{butir.map((b) => <li key={b.t}><Link href={b.href}><b>{b.n}</b><small>{b.t}</small></Link><Icon name={b.ikon} size={18} /></li>)}</ul>}
        </Kartu>
        <Kartu ikon="chart" judul="Proyeksi omzet bulan ini" span>
          <p style={{ margin: 0 }}><b className="big">{rupiah(pr.omzetBulanIni)}</b><small className="muted"> sampai hari ke-{pr.hariBerjalan} dari {pr.hariBulan}</small></p>
          <p style={{ margin: 0 }}>Perkiraan akhir bulan: <b>{rupiah(pr.perkiraan)}</b>{naik != null && <span className={naik >= 0 ? "up" : "down"}> {naik >= 0 ? "▲" : "▼"} {Math.abs(naik)}% dari bulan lalu ({rupiah(pr.omzetBulanLalu)})</span>}</p>
          {pr.target > 0 ? <><div className="meter" role="img" aria-label={`Target tercapai ${capai} persen`}><i style={{ width: `${capai}%` }} /></div><p className="hint" style={{ margin: 0 }}>{capai}% dari target {rupiah(pr.target)}</p></> : <p className="hint" style={{ margin: 0 }}>Belum ada target bulanan.</p>}
          <TargetForm awal={pr.target} />
        </Kartu>
        <Kartu ikon="store" judul="Perbandingan cabang dan mitra (30 hari)" lipat span>
          {d.cabang.length === 0 ? <Kosong t="Belum ada resi dalam 30 hari terakhir." /> : (
            <ul className="rows tim">{d.cabang.map((c, i) => <li key={c.name}><span><b>{i + 1}. {c.name}</b><small>{c.city} · {c.terkirim}/{c.resi} sudah sampai{c.bermasalah ? ` · ${c.bermasalah} bermasalah` : ""}</small></span><span className="num"><b>{c.resi}</b><small>resi</small></span><span className="num"><b>{rupiah(c.omzet).replace("Rp", "")}</b><small>omzet Rp</small></span></li>)}</ul>
          )}
        </Kartu>
        </div>
        <div className="dkol">
        <Kartu ikon="users" judul="Pelanggan teratas (90 hari)" lipat span>
          {d.pelangganTeratas.length === 0 ? <Kosong t="Belum ada data pelanggan." /> : <Potong tag="ul" kelas="rows" batas={5} items={d.pelangganTeratas.map((c) => <li key={c.nama}><span><b>{c.nama}{c.korporat ? " · korporat" : ""}</b><small>{c.resi} resi · terakhir {c.hariSejak === 0 ? "hari ini" : `${c.hariSejak} hari lalu`}</small></span>{c.hariSejak > 30 && <span className="age">Lama tidak kirim</span>}<span className="num"><b>{rupiah(c.omzet)}</b></span></li>)} />}
        </Kartu>
        <Kartu ikon="check" judul="Kepuasan pelanggan (90 hari)" lipat>
          <p style={{ margin: 0 }}><b className="big">{ratingTeks}</b></p>
          <p className="hint" style={{ margin: 0 }}>{d.rating.jumlah} penilaian{d.rating.bintang1_2 ? ` · ${d.rating.bintang1_2} bintang 1–2 perlu dilihat` : ""}</p>
        </Kartu>
        <Kartu ikon="shield" judul="Kesehatan sistem" lipat>
          <p style={{ margin: 0 }}><b className="big">{d.sistem.akunAktif}</b><small className="muted"> akun aktif</small></p>
          <p className="hint" style={{ margin: 0 }}>{d.sistem.langkah24Jam} langkah tercatat 24 jam terakhir · {d.sistem.resiTotal} resi seluruhnya{d.sistem.aktivitasTerakhir ? ` · aktivitas terakhir ${wkt(d.sistem.aktivitasTerakhir)}` : ""}</p>
          <p className="hint" style={{ margin: 0 }}>{Object.entries(d.sistem.perPeran).map(([k, v]) => `${PERAN[k] ?? k} ${v}`).join(" · ")}</p>
        </Kartu>
        </div>
      </div>
    </section>
  );
}

/* ================= KASIR ================= */
export type KasirData = {
  cabang: string; hariIni: { resi: number; tunai: number; transfer: number; dijemput: number };
  belumTutup: { jumlah: number; tunai: number; transfer: number };
  perluTimbang: { id: string; resiNo: string; pengirim: string; status: AnyStatus }[];
  jemputBaru: number; jemputTerlewat: number;
};
export function KasirDash({ d }: { d: KasirData }) {
  const total = d.hariIni.tunai + d.hariIni.transfer;
  const ringkas = `*Setoran kas ${d.cabang}*\n• Resi dibuat: ${d.hariIni.resi}\n• Diterima tunai: ${rupiah(d.hariIni.tunai)}\n• Diterima transfer: ${rupiah(d.hariIni.transfer)}\n• Total uang masuk: ${rupiah(total)}`;
  return (
    <section className="hub stack wrap" aria-label="Dashboard kasir">
      <h1 className="sr-only">Dashboard kasir {d.cabang}</h1>
      <Link href="/app/baru" className="btn tap44 kasir-buat"><Icon name="plus" size={22} /> Buat resi</Link>
      <StatRow items={[
        { ikon: "box", n: d.hariIni.resi, label: "Resi dibuat hari ini" },
        { ikon: "cash", n: rupiah(total).replace("Rp", ""), label: "Uang masuk hari ini (Rp)" },
        { ikon: "lock", n: d.belumTutup.jumlah, label: "Pembayaran belum ditutup", sub: d.belumTutup.jumlah ? "Ketuk untuk tutup kas" : "Kas sudah rapi", href: "/app/kas", warm: d.belumTutup.jumlah > 0 },
      ]} />
      <div className="hubgrid">
        <Kartu ikon="box" judul="Menunggu gudang menimbang" flag={d.perluTimbang.length > 0} aksi={<span className="pill">{d.perluTimbang.length}</span>}>
          {d.perluTimbang.length === 0 ? <Kosong t="Semua resi sudah diproses." /> : <Potong tag="ul" kelas="rows" batas={3} items={d.perluTimbang.map((r) => <li key={r.id}><Link href={`/app/resi/${r.id}`}><b>{r.resiNo}</b><small>{STATUS_LABEL[r.status] ?? r.status} · {r.pengirim}</small></Link></li>)} />}
        </Kartu>
        <Kartu ikon="cash" judul="Kas belum ditutup">
          <dl className="infogrid"><div><dt>Tunai</dt><dd>{rupiah(d.belumTutup.tunai)}</dd></div><div><dt>Transfer</dt><dd>{rupiah(d.belumTutup.transfer)}</dd></div></dl>
          <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
            <Link className="btn" href="/app/kas"><Icon name="lock" size={20} /> Tutup kas</Link>
            <a className="btn ghost" href={waLink(ringkas)} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={20} /> Kirim ringkasan</a>
          </div>
        </Kartu>
      </div>
    </section>
  );
}

/* ================= KURIR ================= */
export type KurirData = {
  dibawa: { id: string; resiNo: string; status: AnyStatus; penerima: string; hpPenerima: string | null; alamat: string | null; alamatJemput: string | null }[];
  menunggu: number; hariIni: { dijemput: number; diantar: number; langkah: number }; minggu: { diantar: number; dijemput: number };
  tren: { d: string; n: number }[]; terakhir: { resiNo: string; status: AnyStatus; waktu: string }[];
};
export function KurirDash({ d }: { d: KurirData }) {
  return (
    <section className="hub stack wrap" aria-label="Dashboard driver">
      <h1 className="sr-only">Dashboard driver</h1>
      <StatRow items={[
        { ikon: "truck", n: d.dibawa.length, label: "Di tangan saya" },
        { ikon: "swap", n: d.menunggu, label: "Menunggu diterima", sub: d.menunggu > 0 ? "Ketuk untuk terima" : undefined, href: "/app/serah", warm: d.menunggu > 0 },
        { ikon: "box", n: d.hariIni.diantar, label: "Diantar hari ini" },
        { ikon: "pin", n: d.hariIni.dijemput, label: "Dijemput hari ini" },
      ]} />
      <div className="hubgrid">
        <Kartu ikon="truck" judul="Barang yang saya bawa" flag={d.dibawa.length > 0} aksi={<span className="pill">{d.dibawa.length}</span>}>
          {d.dibawa.length === 0 ? <Kosong t="Belum ada barang di tangan Anda." /> : (
            <Potong tag="ul" kelas="rows" batas={5} items={d.dibawa.map((r) => { const tujuan = r.alamat ?? r.alamatJemput; const w = waNumber(r.hpPenerima); return (
              <li key={r.id}><Link href={`/app/resi/${r.id}`}><b>{r.resiNo}</b><small>{STATUS_LABEL[r.status] ?? r.status} · {r.penerima}{tujuan ? ` · ${tujuan}` : ""}</small></Link>
                {tujuan && <a className="mini" href={peta(tujuan)} target="_blank" rel="noopener noreferrer" aria-label={`Buka peta ${r.resiNo}`}><Icon name="pin" size={16} /></a>}
                {w && <a className="mini" href={`https://wa.me/${w}?text=${encodeURIComponent(`Halo ${r.penerima.split(" ")[0]}, driver Kamil Logistik membawa kiriman resi ${r.resiNo}. Boleh dipastikan alamat dan waktu Anda ada di lokasi?`)}`} target="_blank" rel="noopener noreferrer" aria-label={`Chat penerima ${r.resiNo}`}><Icon name="chat" size={16} /></a>}</li>); })} />)}
        </Kartu>
        <Kartu ikon="chart" judul="7 hari terakhir" lipat>
          <dl className="infogrid tiga"><div><dt>Diantar</dt><dd>{d.minggu.diantar}</dd></div><div><dt>Dijemput</dt><dd>{d.minggu.dijemput}</dd></div><div><dt>Langkah</dt><dd>{d.hariIni.langkah}<small>hari ini</small></dd></div></dl>
          <div className="sparkbox"><Spark values={d.tren.map((t) => t.n)} color="var(--teal)" /></div>
        </Kartu>
        <Kartu ikon="clock" judul="Aktivitas terakhir" lipat>{d.terakhir.length === 0 ? <Kosong t="Belum ada aktivitas." /> : <Potong tag="ul" kelas="rows" batas={5} items={d.terakhir.map((t, i) => <li key={i}><span><b>{t.resiNo}</b><small>{STATUS_LABEL[t.status] ?? t.status}</small></span><span className="age" style={{ color: "var(--muted)", background: "var(--card)" }}>{wkt(t.waktu)}</span></li>)} />}</Kartu>
      </div>
    </section>
  );
}

/* ================= STAF GUDANG ================= */
export type GudangData = {
  cabang: string; antreanTimbang: { id: string; resiNo: string; pengirim: string; jam: number }[]; antreanMuat: number; menungguBongkar: number; diGudang: number; menunggu: number;
  manifestHariIni: { id: string; code: string; status: string; kota: string }[]; selisih: number; hariIni: { langkah: number; ditimbang: number; dimuat: number }; tren: { d: string; n: number }[];
};
export function GudangDash({ d }: { d: GudangData }) {
  return (
    <section className="hub stack wrap" aria-label="Dashboard staf gudang">
      <h1 className="sr-only">Dashboard staf gudang {d.cabang}</h1>
      <StatRow items={[
        { ikon: "layers", n: d.diGudang, label: "Di gudang" },
        { ikon: "scale", n: d.antreanTimbang.length, label: "Menunggu timbang", href: "/app/timbang", warm: d.antreanTimbang.length > 0 },
        { ikon: "box", n: d.antreanMuat, label: "Siap dimuat" },
        { ikon: "down", n: d.menungguBongkar, label: "Menunggu bongkar" },
      ]} />
      <div className="hubgrid">
        <Kartu ikon="box" judul="Antrean timbang" flag={d.antreanTimbang.length > 0} aksi={<span className="pill">{d.antreanTimbang.length}</span>}>
          {d.antreanTimbang.length === 0 ? <Kosong t="Tidak ada barang yang menunggu ditimbang." /> : <Potong tag="ul" kelas="rows" batas={5} items={d.antreanTimbang.map((r) => <li key={r.id}><Link href={`/app/resi/${r.id}`}><b>{r.resiNo}</b><small>dari {r.pengirim}</small></Link><span className="age">{jam(r.jam)}</span></li>)} />}
        </Kartu>
        <Kartu ikon="ship" judul="Manifest sedang disiapkan" lipat>{d.manifestHariIni.length === 0 ? <Kosong t="Belum ada manifest yang disiapkan." /> : <Potong tag="ul" kelas="rows" batas={5} items={d.manifestHariIni.map((m) => <li key={m.id}><Link href={`/app/manifest/${m.id}`}><b>{m.code}</b><small>ke {m.kota} · {m.status === "SEALED" ? "Siap berangkat" : "Sedang diisi"}</small></Link></li>)} />}</Kartu>
        <Kartu ikon="shield" judul="Selisih manifest" lipat flag={d.selisih > 0}><p style={{ margin: 0 }}><b className="big">{d.selisih}</b><small className="muted"> terbuka</small></p>{d.selisih > 0 && <p className="hint" style={{ margin: 0 }}>Beri tahu kepala gudang untuk menyelesaikannya.</p>}</Kartu>      </div>
    </section>
  );
}


/* ================= KEPALA CABANG (hanya melihat) ================= */
export type KacabData = {
  cabang: string; hari: number; dibuat: number; batal: number; selesaiTujuan: number; akanTiba: number; aktifAsal: number; kendalaTerbuka: number;
  tagihan: { diterbitkan: number; belumLunas: number }; kas: { tutupHariIni: number; selisih: number; selisihJumlah: number };
  tren: { tgl: string; resi: number }[]; petugas: { nama: string; peran: string; resi: number }[];
};
export type KacabHadir = { wajib: number; hadir: number; belum: number; belumLewatJam: number; menungguTinjau: number; daftarBelum: { nama: string; posisi?: string; position?: string }[] };
export type KacabOrang = { nama: string; jabatan: string | null; status: "BELUM" | "HADIR" | "CUTI" | "IZIN" | "SAKIT"; jam: string | null };
export type KacabTim = { nama: string; role: string; hariIni: number; minggu: number };
export function KacabDash({ d, hadir, tim = [] }: { d: KacabData; hadir: KacabOrang[] | null; tim?: KacabTim[] }) {
  const n = (f: (x: KacabOrang) => boolean) => (hadir ?? []).filter(f).length;
  return (
    <section className="hub stack wrap" aria-label="Dashboard kepala cabang">
      <h1 className="sr-only">Dashboard kepala cabang {d.cabang}</h1>
      <p className="muted" style={{ margin: 0 }}>{d.cabang} · {d.hari} hari terakhir · hanya untuk dilihat</p>
      <StatRow items={[
        { ikon: "box", n: d.dibuat, label: "Resi dibuat" },
        { ikon: "down", n: d.akanTiba, label: "Akan tiba" },
        { ikon: "check", n: d.selesaiTujuan, label: "Selesai diantar" },
        { ikon: "alert", n: d.kendalaTerbuka, label: "Kendala terbuka", href: "/app/kendala", warm: d.kendalaTerbuka > 0 },
      ]} />
      <Kartu ikon="user" judul="Kesiapan tim hari ini" flag={n((x) => x.status === "BELUM") > 0}>
        {!hadir ? <Kosong t="Data kehadiran belum tersedia." /> : hadir.length === 0 ? <Kosong t="Belum ada karyawan terdaftar di cabang ini." /> : (<>
          <dl className="infogrid tiga"><div><dt>Hadir</dt><dd>{n((x) => x.status === "HADIR")}</dd></div><div><dt>Izin, cuti, sakit</dt><dd>{n((x) => x.status !== "HADIR" && x.status !== "BELUM")}</dd></div><div><dt>Belum absen</dt><dd>{n((x) => x.status === "BELUM")}</dd></div></dl>
          <Potong tag="ul" kelas="rows" batas={8} satuan="orang" items={hadir.map((x, i) => <li key={i}><b>{x.nama}</b> <span className={`pill ${x.status === "HADIR" ? "ok" : x.status === "BELUM" ? "bad" : "wait"}`}>{x.status === "HADIR" ? `Hadir ${x.jam ?? ""}` : x.status === "BELUM" ? "Belum absen" : x.status.toLowerCase()}</span>{x.jabatan && <small className="muted"> {namaJabatan(x.jabatan)}</small>}</li>)} />
        </>)}
      </Kartu>
      <div className="hubgrid">
        <Kartu ikon="chart" judul="Resi dibuat, 14 hari terakhir"><div className="sparkbox"><Spark values={d.tren.map((t) => t.resi)} color="var(--teal)" /></div>
          <p className="hint" style={{ margin: 0 }}>Masih berjalan di cabang asal: {d.aktifAsal} resi · dibatalkan: {d.batal}</p></Kartu>
        <Kartu ikon="cash" judul="Tagihan cabang" lipat><dl className="infogrid tiga"><div><dt>Diterbitkan</dt><dd>{rupiah(d.tagihan.diterbitkan)}</dd></div><div><dt>Belum lunas</dt><dd>{rupiah(d.tagihan.belumLunas)}</dd></div></dl></Kartu>
        <Kartu ikon="lock" judul="Kas cabang" lipat flag={d.kas.selisihJumlah > 0}><dl className="infogrid tiga"><div><dt>Tutup kas hari ini</dt><dd>{d.kas.tutupHariIni}x</dd></div><div><dt>Selisih kas</dt><dd>{rupiah(d.kas.selisih)}</dd></div></dl>
          {d.kas.selisihJumlah > 0 && <p className="hint" style={{ margin: 0 }}>{d.kas.selisihJumlah} penutupan kas ada selisih.</p>}</Kartu>
        <Kartu ikon="users" judul="Kinerja tim cabang" lipat>{tim.length === 0 ? <Kosong t="Belum ada petugas lain di cabang ini." /> : <Potong tag="ul" kelas="rows tim" batas={6} items={tim.map((t) => <li key={t.nama + t.role}><span><b>{t.nama}</b><small>{PERAN[t.role] ?? t.role}</small></span><span className="num"><b>{t.hariIni}</b><small>hari ini</small></span><span className="num"><b>{t.minggu}</b><small>7 hari</small></span></li>)} />}</Kartu>
        <Kartu ikon="users" judul="Resi dibuat per petugas" lipat>{d.petugas.length === 0 ? <Kosong t="Belum ada resi pada periode ini." /> : <HBars items={d.petugas.map((x) => ({ label: x.nama, value: x.resi }))} satuan="resi" empty="Belum ada data." />}</Kartu>
      </div>
    </section>
  );
}

/* ================= ADMIN DEPO ================= */
export type DepoData = {
  cabang: string; menungguTerima: { id: string; resiNo: string; pengirim: string; jam: number }[]; menungguUkur: { id: string; resiNo: string; pengirim: string; jam: number }[];
  akanTiba: number; siapBongkar: number; intakeBaru: number; selisihTerbuka: number;
  siapMuat: number; diDepo: number; manifestTerbuka: { id: string; code: string; status: string; kota: string }[];
  hariIni: { langkah: number; diterima: number; diukur: number }; tren: { d: string; n: number }[];
};
export type DepoDariOps = { id: string; kode: string; tujuan: string | null; resi: number };
export function DepoDash({ d, dariOps = [], jenis }: { d: DepoData; dariOps?: DepoDariOps[]; jenis?: string | null }) {
  const curah = jenis === "CURAH";
  // Satu tugas berikutnya, satu tombol besar.
  const m0 = dariOps[0];
  const next = m0 ? { href: `/app/manifest/${m0.id}`, t: `Terima manifest ${m0.kode}`, s: `Ke ${m0.tujuan ?? "-"} · ${m0.resi} resi` }
    : d.siapBongkar > 0 ? { href: "/app/depo/masuk", t: "Bongkar manifest yang tiba", s: `${d.siapBongkar} manifest siap dibongkar` }
    : d.siapMuat > 0 ? { href: "/app/depo/muat", t: "Lanjut muat", s: curah ? `${d.siapMuat} barang siap dimuat. Catat tonase dan nama kapal.` : `${d.siapMuat} barang siap dimuat ke kontainer` }
    : null;
  return (
    <section className="hub stack wrap" aria-label="Dashboard admin depo">
      <h1 className="sr-only">Dashboard admin depo {d.cabang}</h1>
      <div className="card stack" style={{ gap: 6 }}>
        <b>Yang perlu kamu lakukan</b>
        {next ? (<><Link className="btn block" href={next.href}>{next.t}</Link><small className="muted">{next.s}</small></>) : <p className="muted" style={{ margin: 0 }}>Belum ada tugas. Pindai barang bila ada yang datang.</p>}
      </div>
      <StatRow items={[
        { ikon: "down", n: d.akanTiba, label: "Manifest akan tiba", sub: d.siapBongkar > 0 ? `${d.siapBongkar} siap dibongkar` : undefined, href: "/app/depo/masuk", warm: d.siapBongkar > 0 },
        { ikon: "box", n: d.siapMuat, label: "Barang siap muat", href: "/app/depo/muat" },
        { ikon: "plus", n: d.intakeBaru, label: "Catatan langsung, menunggu Kasir", href: "/app/depo/langsung", warm: d.intakeBaru > 0 },
        { ikon: "alert", n: d.selisihTerbuka, label: "Selisih muatan terbuka", href: "/app/manifest", warm: d.selisihTerbuka > 0 },
      ]} />
      <div className="hubgrid">
        <Kartu ikon="truck" judul="Siap dikirim dari Kepala Operasional" flag={dariOps.length > 0} aksi={<span className="pill">{dariOps.length}</span>}>
          {dariOps.length === 0 ? <Kosong t="Belum ada manifest yang diserahkan Kepala Operasional kepada Anda." /> : <Potong tag="ul" kelas="rows" batas={5} items={dariOps.map((m) => <li key={m.id}><Link href={`/app/manifest/${m.id}`}><b>{m.kode}</b><small>ke {m.tujuan ?? "-"} · {m.resi} resi</small></Link></li>)} />}
        </Kartu>
        <Kartu ikon="ship" judul="Manifest sedang disiapkan" lipat>{d.manifestTerbuka.length === 0 ? <Kosong t="Belum ada manifest yang disiapkan." /> : <Potong tag="ul" kelas="rows" batas={5} items={d.manifestTerbuka.map((m) => <li key={m.id}><Link href={`/app/manifest/${m.id}`}><b>{m.code}</b><small>ke {m.kota} · {m.status === "SEALED" ? "Segel terpasang" : "Terbuka"}</small></Link></li>)} />}</Kartu>
      </div>
    </section>
  );
}

/* ================= SOPIR KONTAINER ================= */
export type SopirData = {
  aktif: { id: string; code: string; status: string; mode: string; asal: string; tujuan: string; kontainer: string | null; segel: string | null; berangkat: string | null; eta: string | null; resi: number; menunggu: boolean }[];
  selesai30: number; menunggu: number; riwayat: { code: string; asal: string; tujuan: string; selesai: string | null }[];
};
const STM: Record<string, string> = { SEALED: "Segel terpasang", IN_TRANSIT: "Di perjalanan", ARRIVED: "Sudah tiba" };
export function SopirDash({ d }: { d: SopirData }) {
  return (
    <section className="hub stack wrap" aria-label="Dashboard sopir">
      <h1 className="sr-only">Dashboard sopir kontainer</h1>
      <StatRow items={[
        { ikon: "truck", n: d.aktif.length, label: "Muatan saya" },
        { ikon: "swap", n: d.menunggu, label: "Menunggu diterima", sub: d.menunggu > 0 ? "Buka muatan untuk terima" : undefined, warm: d.menunggu > 0 },
        { ikon: "box", n: d.aktif.reduce((a, m) => a + m.resi, 0), label: "Resi di muatan saya" },
        { ikon: "check", n: d.selesai30, label: "Selesai 30 hari terakhir" },
      ]} />
      <div className="hubgrid">
        <Kartu ikon="truck" judul="Muatan saya" flag={d.aktif.length > 0} aksi={<span className="pill">{d.aktif.length}</span>}>
          {d.aktif.length === 0 ? <Kosong t="Tidak ada muatan aktif." /> : <Potong tag="ul" kelas="rows" batas={5} items={d.aktif.map((m) => <li key={m.id}><Link href={`/app/manifest/${m.id}`}><b>{m.code}{m.menunggu ? " · menunggu Anda terima" : ""}</b><small>{m.asal} → {m.tujuan} · {STM[m.status] ?? m.status} · {m.resi} resi{m.kontainer ? ` · ${m.kontainer}` : ""}{m.segel ? ` · segel ${m.segel}` : ""}</small><small>Berangkat {wkt(m.berangkat)} · tiba {wkt(m.eta)}</small></Link></li>)} />}
        </Kartu>
      </div>
    </section>
  );
}

/* ================= ADMIN KONTEN ================= */
export type KontenData = { tayang: number; tersembunyi: number; tanpaKeterangan: number; terbaru: { id: string; title: string; active: boolean; dibuat: string }[]; ratingBintang5: number; ulasanBagus: { stars: number; komentar: string; waktu: string }[] };
export function KontenDash({ d }: { d: KontenData }) {
  return (
    <section className="hub stack" aria-label="Ringkasan konten">
      <div className="hubgrid">
        <Kartu ikon="grid" judul="Slider beranda" span><div className="shiftnums three"><Angka n={d.tayang} l="sedang tayang" /><Angka n={d.tersembunyi} l="disembunyikan" /><Angka n={d.tanpaKeterangan} l="kurang lengkap" /></div>{d.tanpaKeterangan > 0 && <p className="hint" style={{ margin: 0 }}>{d.tanpaKeterangan} foto yang tayang belum punya kutipan atau nama pelanggan. Lengkapi supaya lebih meyakinkan.</p>}</Kartu>
        <Kartu ikon="check" judul="Ulasan bagus yang bisa dijadikan testimoni" span aksi={<span className="pill">{d.ratingBintang5}</span>}>{d.ulasanBagus.length === 0 ? <Kosong t="Belum ada ulasan bintang 4–5 dengan komentar." /> : <Potong tag="ul" kelas="rows" batas={5} items={d.ulasanBagus.map((u, i) => <li key={i}><span><b>{"★".repeat(u.stars)}</b><small>{u.komentar}</small></span></li>)} />}<p className="hint" style={{ margin: 0 }}>Minta izin pelanggan sebelum menayangkan.</p></Kartu>
      </div>
    </section>
  );
}
