import SortirHitung from "@/components/SortirHitung";
import { requireRole } from "@/lib/auth";
import { PERAN_MANIFEST } from "@/lib/peranManifest";
import type { Metadata } from "next";
import Link from "next/link";
import { MANIFEST_STATUS_LABEL, MODA_LABEL, OWNER_VIEW } from "@kamil/core";
import Icon from "@/components/Icon";
import BiayaManifest from "@/components/BiayaManifest";
import SubmitButton from "@/components/SubmitButton";
import ManifestPindai from "@/components/ManifestPindai";
import FotoDokumen from "@/components/FotoDokumen";
import ResiTambahBaris from "@/components/ResiTambahBaris";
import { BRAND, tanggalWaktu, waLink } from "@/lib/brand";
import { getMe, staffRpc } from "@/lib/supabase/server";
import JagaAntreanBongkar from "@/components/JagaAntreanBongkar";
import { tundaBelumTersortir, gudangTerimaManifest, setDriverTujuan, koliDitemukan, setUkuranKontainer, kunciKontainer, bukaKunciKontainer, pindahCurah, isiCurah, terimaPic, sortirPic, sortirPicSemua, ikatJadwal, isiModa, serahkanKurirSemua, bukaSegel, hapusManifest, bongkarSemuaLengkap, berangkatManifest, isiVoyage, keluarkanResi, segelManifest, selesaiBongkar, selesaikanSelisih, revisiEta, serahkanManifest, tambahResiForm, terimaManifest, tibaManifest, ubahManifest, tutupManifestMv } from "../actions";
import Potong from "@/components/Potong";
import BackLink from "@/components/BackLink";
import ReconPanel, { type Recon } from "@/components/ReconPanel";
import TombolKonfirmasi from "@/components/ui/Konfirmasi";

export const metadata: Metadata = { title: "Manifest" };
type Place = { code: string; city: string; name: string };
type JadwalRow = { id: string; kapal: string; voyage: string | null; asalKode: string; tujuanKode: string; etd: string; eta: string | null; status: string };
type M = {
  id: string; code: string; status: "OPEN" | "SEALED" | "IN_TRANSIT" | "ARRIVED" | "UNLOADED"; mode: "LAUT" | "DARAT" | "UDARA"; seal: string | null; container: string | null; carrier: string | null; voyage?: string | null; scheduleId?: string | null; modaDetail?: Record<string, string>; portLoad?: string | null; portUnload?: string | null;
  departureAt: string | null; eta: string | null; etaAuto?: boolean; etaMin?: string | null; sjTujuan?: "KONTAINER" | "CURAH" | null; note: string | null; createdAt: string; origin: Place; dest: Place; holder: string | null; picNama?: string | null; perluGudang?: boolean; driverTujuanNama?: string | null; driverTujuanAt?: string | null; gudangTerimaAt?: string | null; gudangTerimaOleh?: string | null; picTerimaCatatan?: string | null; picTerimaFoto?: boolean; picAda?: boolean; iAmHolder: boolean; pendingTo: string | null; pendingToMe: boolean;
  shipments: { id: string; resiNo: string; status: string; receiver: string; tipe?: string; lunas?: boolean | null; sjKembali?: boolean | null; basis?: string | null; items: { barcode: string; kg: number | null; cbm?: number; scanned: boolean }[]; koliTotal?: number }[];
  totals: { resi: number; items: number; scanned: number; kg: number; cbm?: number };
  cases: { id: string; expected: number; found: number; status: string; note: string | null }[];
  recon?: Recon[];
};
type Cand = { id: string; resiNo: string; receiver: string; items: number; kg: number; koliTotal?: number };
type Dir = { id: string; name: string; role: string; branchName: string | null }[];
const STEPS = ["OPEN", "SEALED", "IN_TRANSIT", "ARRIVED", "UNLOADED"] as const;
const SHORT: Record<string, string> = { OPEN: "Diisi", SEALED: "Disegel", IN_TRANSIT: "Jalan", ARRIVED: "Tiba", UNLOADED: "Dibongkar" };
const dtl = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() + 8 * 3600_000).toISOString().slice(0, 16) : "");

export default async function ManifestDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ e?: string; ok?: string; hitung?: string; koli?: string; sudah?: string }> }) {
  await requireRole(PERAN_MANIFEST);
  const { id } = await params;
  const sp = await searchParams;
  const [me, r] = await Promise.all([getMe(), staffRpc<M>("manifest_get", { p_id: id })]);
  if (r.error || !r.data || !me.data) return <main className="wrap section stack"><BackLink href="/app/manifest" /><div className="err">{r.error ?? "Manifest tidak ditemukan."}</div></main>;
  const m = r.data, role = me.data.role, bn = me.data.branchName;
  const wh = role === "HUB_MANAGER" || role === "MITRA_POS"; // gerai: akun Kasir menjalankan gudang tujuannya sendiri
  const kepala = role === "HUB_MANAGER" || role === "MITRA_POS"; // serah terima dan bongkar di kota tujuan adalah tugas Kepala gudang
  const ops = role === "KEPALA_OPS"; // melepas manifest di kota asal (serah ke sopir dan berangkat) hanya tugas Kepala operasional
  const kasirAsal = role === "MITRA_POS" && bn === m.origin.name; // isi, data pengangkutan, dan segel manifest ditentukan Kasir cabang asal
  const jadwalPilihan = kasirAsal && m.mode === "LAUT" && ["OPEN", "SEALED"].includes(m.status) ? ((await staffRpc<JadwalRow[]>("jadwal_kapal_list", { p_scope: "AKTIF" })).data ?? []).filter((x) => x.status === "OPEN" && x.asalKode === m.origin.code && x.tujuanKode === m.dest.code || x.id === m.scheduleId) : [];
  const atOrigin = ops && bn === m.origin.name, atDest = wh && bn === m.dest.name;
  const sopir = role === "CONTAINER_DRIVER" || role === "DRIVER" || role === "HUB_MANAGER";
  const mvRole = (role as string) === "MV"; // pengendali jadwal pengangkutan, boleh menekan Berangkat
  const picAsal = role === "DEPO" && bn === m.origin.name, picTujuan = role === "DEPO" && bn === m.dest.name; // PIC kontainer/curah: terima, sortir, berlayar di asal; tiba dan bongkar di tujuan
  const picSaya = picAsal && m.status === "SEALED" ? ((await staffRpc<{ id: string; diterima: string | null }[]>("pic_manifest_saya")).data ?? []).find((x) => x.id === m.id) : undefined;
  const picSiap = !!picSaya?.diterima;
  const asingM = role === "DEPO" || role === "KEPALA_OPS" || role === "OWNER" || role === "SUPER_ADMIN" ? (await staffRpc<{ id: string; kode: string; resi: string | null; manifestLain: string | null; status: string }[]>("asing_manifest", { p_id: m.id })).data ?? [] : [];
  const sortir = picSiap ? (await staffRpc<{ disortir: number; total: number }>("pic_sortir_status", { p_id: m.id })).data : null;
  const cur = STEPS.indexOf(m.status);
  const modaIcon = m.mode === "UDARA" ? "plane" : m.mode === "DARAT" ? "truck" : "ship";
  type Risk = { berisiko: boolean; belumLunas: number; tanpaInvoice: number; tanpaBiaya: boolean };
  const risk = m.status === "SEALED" && !m.pendingTo && ((ops && atOrigin) || mvRole || picSiap) ? (await staffRpc<Risk>("manifest_depart_check", { p_id: id })).data : null;
  const bisaTutupMv = (mvRole || role === "SUPER_ADMIN") && ["IN_TRANSIT", "ARRIVED"].includes(m.status) && (await staffRpc<boolean>("mv_manifest_bisa_tutup", { p_id: id })).data === true;
  const [cands, dir] = await Promise.all([
    m.status === "OPEN" && kasirAsal ? staffRpc<Cand[]>("manifest_candidates", { p_id: id }).then((x) => x.data ?? []) : Promise.resolve([] as Cand[]),
    (m.status === "SEALED" && atOrigin && (m.iAmHolder || !m.holder) && !m.pendingTo) || (m.status === "ARRIVED" && sopir && m.iAmHolder && !m.pendingTo) || (m.status === "UNLOADED" && atDest) ? staffRpc<Dir>("staff_directory").then((x) => x.data ?? []) : Promise.resolve([] as Dir),
  ]);
  const sopirList = dir.filter((u) => u.role === "CONTAINER_DRIVER" || u.role === "DRIVER");
  const gudangTujuan = dir.filter((u) => u.role === "HUB_MANAGER" && u.branchName === m.dest.name);
  const bongkar = m.status === "ARRIVED" && (atDest || picTujuan) && !m.pendingTo; // gudang tujuan membongkar langsung, tanpa syarat serah terima dari sopir
  const kunci = !!m.modaDetail?.kunciAt;
  const kurang = m.totals.items - m.totals.scanned;
  type Muatan = { kg: number; m3: number; ukuran: string | null; kapKg: number | null; kapM3: number | null; persenKg: number | null; persenM3: number | null; melebihi: boolean; barangTanpaUkuran: number };
  const muatan = ["OPEN", "SEALED"].includes(m.status) && m.mode === "LAUT" && m.sjTujuan === "KONTAINER" && (kasirAsal || picAsal || ops || wh) ? (await staffRpc<Muatan>("manifest_muatan", { p_id: id })).data : null;
  const gudangSt = m.status === "UNLOADED" && m.perluGudang && atDest ? (await staffRpc<{ scanned: number; expected: number }>("manifest_gudang_status", { p_id: id })).data : null;
  const bisaDriverTujuan = atDest && ["IN_TRANSIT", "ARRIVED", "UNLOADED"].includes(m.status) && !m.gudangTerimaAt && (ops || wh || role === "DEPO" || role === "SUPER_ADMIN");
  const driverTujuanOpsi = bisaDriverTujuan ? (await staffRpc<{ id: string; nama: string }[]>("manifest_driver_tujuan_opsi", { p_id: id })).data ?? [] : [];
  const bukaKasus = m.cases.filter((c) => c.status === "OPEN");
  // Satu kalimat tugas berikutnya untuk peran yang sedang membuka halaman (null bila tidak ada tugas).
  const tugas: string | null =
    m.pendingToMe ? "Periksa muatan, lalu tekan \"Ya, manifest sudah saya terima\"."
    : m.status === "OPEN" && kasirAsal ? "Tambahkan resi yang sudah ditimbang, isi data pengangkutan, lalu segel manifest."
    : m.status === "SEALED" && picAsal ? (picSiap ? (m.sjTujuan === "CURAH" && !m.modaDetail?.tonase ? "Isi tonase dan nama kapal, lalu sortir dan berangkatkan manifest." : m.sjTujuan === "KONTAINER" && m.mode === "LAUT" && !kunci ? "Sortir barang, isi nomor kontainer dan segel lalu kunci kontainer, baru tekan Berlayar." : "Sortir barang, lalu berangkatkan manifest.") : "Terima manifest dari gudang asal.")
    : m.status === "SEALED" && atOrigin && (m.iAmHolder || !m.holder) && !m.pendingTo ? "Serahkan manifest ke sopir atau PIC."
    : m.status === "IN_TRANSIT" && (atDest || picTujuan || sopir) ? "Menunggu manifest tiba. Tandai tiba saat kapal atau truk sampai."
    : bongkar ? "Pindai barang satu per satu untuk membongkar manifest."
    : m.status === "ARRIVED" && sopir && m.iAmHolder && !m.pendingTo ? "Serahkan manifest ke gudang tujuan."
    : null;

  return (
    <main className="wrap section stack detail">
      <BackLink href="/app/manifest" ke="daftar manifest" />
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {sp.e && <div className="err" role="alert">{sp.e}</div>}
      {tugas && <div className="card tugasbox" role="note"><b>Yang perlu kamu lakukan</b><p style={{ margin: "4px 0 0" }}>{tugas}</p></div>}

      <div className="dcols">
        <div className="dkol">
        <div className="card">
          <span className="muted">Kode manifest</span>
          <h1 className="resicode">{m.code}</h1>
          <p><span className={`pill ${m.status === "UNLOADED" ? "done" : ""}`}>{MANIFEST_STATUS_LABEL[m.status]}</span> <span className="muted">{m.origin.city} → {m.dest.city}</span></p>
          <p className="chipsrow"><span className="tag moda"><Icon name={modaIcon} size={14} /> {MODA_LABEL[m.mode]}</span><span className="tag"><Icon name="box" size={14} /> {m.totals.resi} resi · {m.totals.items} barang{Number(m.totals.kg) > 0 ? ` · ${Number(m.totals.kg).toLocaleString("id-ID")} kg` : ""}</span><span className="tag"><Icon name="box" size={14} /> {Number(m.totals.cbm ?? 0).toLocaleString("id-ID", { maximumFractionDigits: 3 })} m³</span></p>
          <ol className="mstep" aria-label="Tahap manifest">
            {STEPS.map((s, i) => <li key={s} className={i < cur ? "done" : i === cur ? "now" : ""}><span className="mn"><Icon name={i < cur ? "check" : i === 0 ? "layers" : i === 1 ? "lock" : i === 2 ? modaIcon : i === 3 ? "pin" : "box"} size={16} /></span>{SHORT[s]}</li>)}
          </ol>
          <dl className="kv">
            {m.container && (<><dt>Kontainer / AWB</dt><dd>{m.container}</dd></>)}
            {m.carrier && (<><dt>{m.mode === "UDARA" ? "Penerbangan" : m.mode === "DARAT" ? "Truk" : "Kapal"}</dt><dd>{m.carrier}</dd></>)}
            {m.voyage && (<><dt>Nomor voyage</dt><dd>{m.voyage}</dd></>)}
            {Object.entries(m.modaDetail ?? {}).filter(([k]) => !["kunciAt", "kunciOleh", "segelFoto"].includes(k)).map(([k, v]) => (<span key={k} style={{ display: "contents" }}><dt>{({ sopir: "Sopir", sopirHp: "HP sopir", segelBox: "Segel box", hubTransit: "Hub transit", smu: "SMU / AWB", maskapai: "Maskapai", penerbangan: "Penerbangan", xray: "X-Ray", berbahaya: "Barang berbahaya", reroute: "Alih penerbangan", kapalCurah: "Nama kapal curah", tonase: "Tonase (ton)" } as Record<string, string>)[k] ?? k}</dt><dd>{v}</dd></span>))}
            {m.portLoad && (<><dt>Pelabuhan muat</dt><dd>{m.portLoad}</dd></>)}
            {m.portUnload && (<><dt>Pelabuhan bongkar</dt><dd>{m.portUnload}</dd></>)}
            {m.seal && (<><dt>Nomor segel</dt><dd>{m.seal}</dd></>)}
            {m.departureAt && (<><dt>Berangkat</dt><dd>{tanggalWaktu(m.departureAt)}</dd></>)}
            {m.eta && (<><dt>Perkiraan tiba</dt><dd>{m.etaAuto && m.etaMin ? `${tanggalWaktu(m.etaMin)} sampai ${tanggalWaktu(m.eta)} (otomatis, 5 sampai 10 hari)` : tanggalWaktu(m.eta)}</dd></>)}
            {m.sjTujuan && (<><dt>Surat jalan untuk</dt><dd>{m.sjTujuan === "CURAH" ? "PIC Curah" : "PIC Kontainer"}</dd></>)}
            <dt>Dipegang</dt><dd>{m.iAmHolder ? "Anda" : m.holder ?? (m.picNama ? `PIC ${m.picNama}` : m.status === "SEALED" ? "Menunggu gudang asal menyerahkan ke driver atau PIC" : "-")}{m.pendingTo ? ` (menunggu ${m.pendingTo} menerima)` : ""}</dd>
            {m.note && (<><dt>Catatan</dt><dd>{m.note}</dd></>)}
          </dl>
          {m.mode === "LAUT" && m.sjTujuan && <p className="hint" style={{ marginBottom: 8 }}>Jenis kapal: <strong>{m.sjTujuan === "CURAH" ? "Kapal curah" : "Kapal kontainer"}</strong>. Mengikuti pilihan saat resi dibuat; surat jalan otomatis ke {m.sjTujuan === "CURAH" ? "PIC Curah" : "PIC Kontainer"}.</p>}
          <details className="dokumen"><summary className="btn ghost"><Icon name="file" size={20} /> Dokumen: cetak, unduh, kirim WA</summary><div className="resiact"><Link className="btn" href={`/app/manifest/${m.id}/cetak`}><Icon name="print" size={20} /> Cetak manifest Kamil (lengkap)</Link>{m.mode === "LAUT" && <Link className="btn ghost" href={`/app/manifest/${m.id}/cetak?jenis=pelayaran`}><Icon name="print" size={20} /> Cetak manifest pelayaran (volume)</Link>}{m.status !== "OPEN" && <Link className="btn ghost" href={`/app/manifest/${m.id}/surat-jalan`}><Icon name="file" size={20} /> Surat jalan pelabuhan</Link>}{m.mode === "LAUT" && m.sjTujuan && m.status !== "OPEN" && <Link className="btn ghost" href={`/app/manifest/${m.id}/verifikasi`}><Icon name="print" size={20} /> Lembar verifikasi muatan</Link>}<a className="btn ghost" href={`/app/manifest/${m.id}/unduh`}><Icon name="file" size={20} /> Unduh manifest Kamil (CSV)</a>{m.mode === "LAUT" && <a className="btn ghost" href={`/app/manifest/${m.id}/unduh?jenis=pelayaran`}><Icon name="file" size={20} /> Unduh manifest pelayaran (CSV)</a>}<a className="btn wabtn" href={waLink(`Manifest ${m.code}\n${m.origin.city} → ${m.dest.city} (${MODA_LABEL[m.mode]})\nStatus: ${MANIFEST_STATUS_LABEL[m.status]}\n${m.totals.resi} resi, ${m.totals.items} barang, ${Number(m.totals.kg).toLocaleString("id-ID")} kg${m.container ? `\n${m.mode === "UDARA" ? "AWB" : m.mode === "DARAT" ? "Plat truk" : "Kontainer"}: ${m.container}` : ""}${m.carrier ? `\nPengangkut: ${m.carrier}` : ""}${m.seal ? `\nSegel: ${m.seal}` : ""}`).replace("https://wa.me/" + BRAND.whatsappNumber, "https://wa.me/")} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={20} /> Kirim lewat WhatsApp</a></div></details>
        </div>
        </div>
        <div className="dkol">
        {m.pendingToMe && (
          <form action={terimaManifest} className="card banner"><input type="hidden" name="id" value={m.id} />
            <b>{m.holder} menyerahkan manifest ini kepada Anda ({m.totals.resi} resi, {m.totals.items} barang).</b>
            <p className="muted" style={{ margin: "6px 0 10px" }}>Periksa muatannya dulu ({m.sjTujuan === "CURAH" ? "jumlah sesuai" : "segel utuh, jumlah sesuai"}), baru tekan terima. Setelah itu seluruh barang menjadi tanggung jawab Anda.</p>
            <SubmitButton steps={["Memeriksa serah terima…", "Memindahkan tanggung jawab semua barang…"]}>Ya, manifest sudah saya terima</SubmitButton>
          </form>
        )}

        {m.status === "OPEN" && kasirAsal && (
          <>
            <div className="card"><h2 className="cardh">Tambah resi ke manifest</h2>
              <p className="muted" style={{ marginTop: 0 }}>Hanya resi yang sudah ditimbang, tujuan {m.dest.city}, jalur {MODA_LABEL[m.mode].toLowerCase()}.</p>
              {cands.length > 0 ? (<><h3 style={{ marginTop: 6 }}>Resi siap dimuat ({cands.length})</h3>
                <p className="hint" style={{ marginTop: 0 }}>Ketuk resi untuk melihat ringkasannya, lalu tekan Tambah. Tidak perlu memindai.</p>
                <Potong kelas="cand" batas={8} satuan="resi" label="Lihat semua resi siap" items={cands.map((c) => <ResiTambahBaris key={c.id} c={c} manifestId={m.id} aksi={tambahResiForm} />)} /></>)
                : <p className="hint" style={{ marginTop: 0 }}>Belum ada resi yang siap untuk jalur dan tujuan ini. Resi muncul di sini setelah diterima gudang, ditimbang, ditagih, dan lolos pemeriksaan. Cek antrean di beranda.</p>}
              <details className="rbopsi" style={{ marginTop: 14 }}><summary>Punya label di tangan? Pindai atau ketik kode</summary><ManifestPindai id={m.id} mode="tambah" /></details>
            </div>
  {kasirAsal && m.mode === "LAUT" && ["OPEN", "SEALED"].includes(m.status) && (
            <form action={ikatJadwal} className="card rbsek">
              <h2 className="cardh">Jadwal kapal</h2><input type="hidden" name="id" value={m.id} />
              <p className="hint" style={{ marginTop: 0 }}>{m.scheduleId ? "Manifest terikat ke jadwal kapal. Nama kapal, voyage, berangkat, dan tiba mengikuti jadwal, dan terlihat pelanggan saat cek resi." : "Ikat manifest ke jadwal kapal supaya pelanggan melihat kapal dan perkiraan tiba saat cek resi."}</p>
              <div className="rbf"><label className="f" htmlFor="jadwal">Pilih jadwal</label>
                <select id="jadwal" name="jadwal" defaultValue={m.scheduleId ?? ""}>
                  <option value="">{jadwalPilihan.length ? "Tanpa jadwal kapal" : "Belum ada jadwal terbuka untuk rute ini"}</option>
                  {jadwalPilihan.map((j) => <option key={j.id} value={j.id}>{j.kapal}{j.voyage ? ` · ${j.voyage}` : ""} · berangkat {tanggalWaktu(j.etd)}</option>)}
                </select></div>
              <SubmitButton className="btn ghost" steps={["Menyimpan…"]}>Simpan jadwal</SubmitButton>
              <p className="hint" style={{ marginBottom: 0 }}><Link href="/app/manifest/jadwal">Kelola jadwal kapal</Link></p>
            </form>)}
  {kasirAsal && (          <form action={ubahManifest} className="card rbsek">
              <h2 className="cardh">Data pengangkutan</h2><input type="hidden" name="id" value={m.id} />
              <div className="rbf"><label className="f" htmlFor="kontainer">Nomor kontainer / AWB / plat truk</label><input id="kontainer" name="kontainer" defaultValue={m.container ?? ""} autoComplete="off" /></div>
              {m.scheduleId ? (<>
                <input type="hidden" name="pengangkut" value={m.carrier ?? ""} /><input type="hidden" name="berangkat" value={dtl(m.departureAt)} /><input type="hidden" name="tiba" value={dtl(m.eta)} />
                <p className="hint" style={{ margin: "0 0 8px" }}>Kapal, jam berangkat, dan perkiraan tiba mengikuti jadwal kapal yang dipilih. Tidak perlu diisi lagi.</p>
              </>) : (<>
                <div className="rbf"><label className="f" htmlFor="pengangkut">Nama kapal / nomor penerbangan</label><input id="pengangkut" name="pengangkut" defaultValue={m.carrier ?? ""} autoComplete="off" /></div>
                <div className="rbrow"><div className="rbf"><label className="f" htmlFor="berangkat">Perkiraan berangkat</label><input id="berangkat" name="berangkat" type="datetime-local" defaultValue={dtl(m.departureAt)} /></div>
                  <div className="rbf"><label className="f" htmlFor="tiba">Perkiraan tiba</label><input id="tiba" name="tiba" type="datetime-local" defaultValue={dtl(m.eta)} /></div></div>
              </>)}
              <div className="rbf"><label className="f" htmlFor="catatan">Catatan</label><input id="catatan" name="catatan" defaultValue={m.note ?? ""} autoComplete="off" /></div>
              <SubmitButton className="btn ghost" steps={["Menyimpan…"]}>Simpan data pengangkutan</SubmitButton>
            </form>)}
  {kasirAsal && (m.status as string) === "SEALED" && !m.pendingTo && (
            <form action={bukaSegel} className="card rbsek">
              <input type="hidden" name="id" value={m.id} />
              <h2 className="cardh">Koreksi manifest</h2>
              <p className="hint">Salah isi atau salah segel? Buka segelnya selama manifest belum diserahkan atau berangkat. Resi kembali ke &quot;Sudah ditimbang&quot;, lalu Anda bisa mengubah isinya dan menyegel ulang atau menghapus manifest ini.</p>
              <SubmitButton className="btn ghost" steps={["Membuka segel…"]}>Buka segel manifest</SubmitButton>
            </form>)}
  {kasirAsal && m.status === "OPEN" && (
            <form action={hapusManifest} className="card rbsek">
              <input type="hidden" name="id" value={m.id} />
              <h2 className="cardh">Hapus manifest</h2>
              <p className="hint">{m.shipments.length === 0 ? "Manifest ini masih kosong. Kalau dibuat keliru, hapus saja lalu buat yang baru." : `Manifest ini berisi ${m.shipments.length} resi. Bila dihapus, semua resi dilepas dan kembali ke "Sudah ditimbang", siap dimasukkan ke manifest lain.`}</p>
              <TombolKonfirmasi bahaya className="btn ghost danger-outline" judul="Hapus manifest ini?" pesan="Manifest dihapus dan resi di dalamnya dilepas kembali. Tindakan ini tidak bisa dibatalkan." labelYa="Ya, hapus manifest" steps={["Menghapus manifest…"]}>Hapus manifest</TombolKonfirmasi>
            </form>)}
  {kasirAsal && (          <form action={segelManifest} className="card rbsek">
              <h2 className="cardh">Ikat dan serahkan ke Operasional</h2><input type="hidden" name="id" value={m.id} />
              <p className="hint">Setelah diikat, manifest <b>otomatis masuk daftar &quot;Siap berangkat&quot; Kepala Operasional</b> dan semua resi tercatat sudah dimuat. Resi tidak bisa ditambah atau dikeluarkan lagi (segel bisa dibuka bila salah).</p>
              {m.sjTujuan === "CURAH"
                ? <p className="hint">Kapal curah tidak memakai segel, jadi tidak ada nomor segel yang perlu diisi.</p>
                : <div className="rbf"><label className="f" htmlFor="segel">Nomor segel (boleh kosong)</label><input id="segel" name="segel" autoComplete="off" placeholder="Kosong = otomatis" /></div>}
              <SubmitButton steps={["Memeriksa muatan…", "Mengikat manifest…", "Meneruskan ke Kepala Operasional…"]} >Ikat dan serahkan ke Operasional ({m.totals.resi} resi)</SubmitButton>
            </form>)}
          </>
        )}

        {m.status === "SEALED" && atOrigin && (m.iAmHolder || !m.holder) && !m.pendingTo && sopirList.length > 0 && (
          <form action={serahkanManifest} className="card rbsek"><input type="hidden" name="id" value={m.id} />
            <h2 className="cardh">Serahkan manifest ke sopir</h2>
            <label className="f" htmlFor="ke">Diserahkan kepada</label>
            {sopirList.length === 1 ? (<><input type="hidden" name="ke" value={sopirList[0]!.id} /><p style={{ margin: "4px 0 8px" }}><b>{sopirList[0]!.name}</b>{sopirList[0]!.branchName ? ` (${sopirList[0]!.branchName})` : ""}</p></>) : (
              <select id="ke" name="ke" required defaultValue=""><option value="" disabled>Pilih sopir…</option>{sopirList.map((u) => <option key={u.id} value={u.id}>{u.name}{u.branchName ? ` (${u.branchName})` : ""}</option>)}</select>)}
            <p className="hint">Semua {m.totals.resi} resi berpindah tanggung jawab sekaligus setelah sopir menekan terima.</p>
            <SubmitButton className="btn ghost" steps={["Memeriksa penerima…", "Mengirim permintaan serah terima…"]}>Serahkan manifest</SubmitButton>
          </form>
        )}

        {picSaya && !picSaya.diterima && (
          <form action={terimaPic} className="card banner"><input type="hidden" name="id" value={m.id} />
            <b>Manifest ini diserahkan kepada Anda ({m.totals.resi} resi, {m.totals.items} barang).</b>
            <p className="muted" style={{ margin: "6px 0 10px" }}>Terima dari Driver, lalu sortir barang sesuai surat jalan {m.sjTujuan === "CURAH" ? "kapal curah" : "kapal kontainer"}. Setelah itu tekan Berlayar.</p>
            <FotoDokumen label="Foto muatan dari Driver (atau isi catatan di bawah)" />
            <div className="rbf"><label className="f" htmlFor="pic-catatan">Catatan serah terima (wajib bila tanpa foto, minimal 10 huruf)</label><input id="pic-catatan" name="catatan" autoComplete="off" placeholder="Contoh: dari Driver Andi, segel utuh, muatan lengkap" /></div>
            <SubmitButton steps={["Mencatat penerimaan…"]}>Ya, manifest sudah saya terima</SubmitButton>
          </form>
        )}

        {picSiap && sortir && sortir.disortir > 0 && sortir.disortir < sortir.total && !kunci && (
          <form action={tundaBelumTersortir} className="card rbsek"><input type="hidden" name="id" value={m.id} />
            <h2 className="cardh">Ada barang yang tidak terbawa Driver?</h2>
            <p className="muted" style={{ margin: "0 0 8px" }}>{sortir.total - sortir.disortir} barang belum tersortir. Resi yang belum lengkap dilepas dari manifest dan ditandai <b>tertunda</b>; Kasir dan Owner melihatnya, lalu dijadwalkan ulang ke manifest berikutnya. Sisanya bisa Berlayar.</p>
            <div className="rbf"><label className="f" htmlFor="tunda-alasan">Alasan (minimal 10 huruf)</label><input id="tunda-alasan" name="alasan" required minLength={10} autoComplete="off" placeholder="Contoh: dus 3 tidak ikut dibawa Driver" /></div>
            <SubmitButton className="btn ghost" steps={["Menunda barang yang belum tersortir…"]}>Tunda yang belum tersortir</SubmitButton>
          </form>
        )}

        {picSiap && sortir && sp.hitung && Number(sp.koli) > 1 && (
          <SortirHitung key={sp.hitung} manifestId={m.id} resi={sp.hitung} koli={Number(sp.koli)} sudah={Number(sp.sudah) || 0} />)}
        {picSiap && sortir && (
          <section className="card rbsek">
            <h2 className="cardh">Sortir sesuai surat jalan</h2>
            <p className="muted" style={{ margin: "0 0 8px" }}>Tersortir <b>{sortir.disortir}</b> dari <b>{sortir.total}</b> barang. Pindai resi atau barcode barang; yang tidak ada di manifest ini akan ditolak.</p>
            <form action={sortirPic} className="row" style={{ gap: 8 }}>
              <input type="hidden" name="id" value={m.id} />
              <label className="f" htmlFor="sortir-kode" style={{ display: "none" }}>Kode resi atau barcode</label>
              <input id="sortir-kode" name="kode" placeholder="Kode resi atau barcode barang" autoComplete="off" autoCapitalize="characters" style={{ flex: 1, minWidth: 0 }} />
              <SubmitButton steps={["Memeriksa…"]}>Catat</SubmitButton>
            </form>
            {sortir.disortir < sortir.total && (
              <form action={sortirPicSemua} style={{ marginTop: 8 }}><input type="hidden" name="id" value={m.id} />
                <details><summary className="btn ghost" style={{ cursor: "pointer" }}>Tidak bisa dipindai satu per satu?</summary>
                  <div className="stack" style={{ gap: 6, marginTop: 8 }}>
                    <label className="f" htmlFor="sortir-alasan">Alasan wajib diisi (tercatat di riwayat)</label>
                    <input id="sortir-alasan" name="alasan" minLength={10} required placeholder="Contoh: label rusak, dicek manual bersama driver" autoComplete="off" />
                    <TombolKonfirmasi judul="Tandai semua barang sudah disortir?" pesan="Barang yang belum dipindai ikut ditandai sesuai. Alasan Anda dicatat dan bisa dilihat Kepala Operasional." labelYa="Ya, semua sesuai" steps={["Mencatat…"]}>Semua sesuai, sudah saya periksa</TombolKonfirmasi>
                  </div></details>
              </form>
            )}
          </section>
        )}

        {asingM.length > 0 && (
          <section className="card stack" aria-label="Barang di luar manifest" style={{ gap: 6, borderColor: "var(--st-bad, #be123c)" }}>
            <b>Barang di luar manifest ini ({asingM.length})</b>
            <ul className="rows">{asingM.map((a) => <li key={a.id}><span className="mono">{a.resi ?? a.kode}</span> <small className="muted">{a.manifestLain ? `tercatat di ${a.manifestLain}` : "tidak terdaftar di manifest mana pun"}</small> <span className={`pill ${a.status === "TERBUKA" ? "wait" : "done"}`}>{a.status === "TERBUKA" ? "Menunggu tindak lanjut" : "Sudah ditindak"}</span></li>)}</ul>
            <small className="muted">Barang tetap diangkut. Kepala Operasional dan Pemilik sudah diberi tahu.</small>
          </section>)}

        {picAsal && picSiap && m.mode === "LAUT" && m.sjTujuan === "KONTAINER" && m.status === "SEALED" && (
          kunci ? (
            <section className="card stack" aria-label="Kontainer terkunci" style={{ gap: 8 }}>
              <h2 className="cardh"><Icon name="lock" size={18} /> Kontainer terkunci</h2>
              <dl className="kv"><dt>Nomor kontainer</dt><dd className="mono">{m.container}</dd><dt>Nomor segel</dt><dd className="mono">{m.seal}</dd><dt>Dikunci</dt><dd>{tanggalWaktu(m.modaDetail?.kunciAt ?? "")}{m.modaDetail?.kunciOleh ? ` oleh ${m.modaDetail.kunciOleh}` : ""}</dd></dl>
              <details><summary className="btn ghost" style={{ cursor: "pointer" }}>Isi kontainer perlu dikoreksi? Buka kunci</summary>
                <form action={bukaKunciKontainer} className="stack" style={{ gap: 6, marginTop: 8 }}><input type="hidden" name="id" value={m.id} />
                  <label className="f" htmlFor="kunci-alasan">Alasan wajib diisi (tercatat di riwayat)</label>
                  <input id="kunci-alasan" name="alasan" required minLength={10} placeholder="Contoh: ada koli yang harus dipindah ke kapal curah" autoComplete="off" />
                  <TombolKonfirmasi judul="Buka kunci kontainer?" pesan="Kontainer harus dikunci ulang sebelum Berlayar. Alasan Anda dicatat." labelYa="Ya, buka kunci" steps={["Membuka kunci…"]}>Buka kunci</TombolKonfirmasi>
                </form></details>
            </section>
          ) : (<>
            {(m.shipments.length > 1 || (m.shipments[0]?.items.length ?? 0) > 1) && (
              <details className="card rbopsi"><summary style={{ cursor: "pointer", fontWeight: 700 }}>Kontainer penuh? Pindahkan barang ke kapal curah</summary>
                <form action={pindahCurah} className="stack" style={{ gap: 8, marginTop: 8 }}><input type="hidden" name="id" value={m.id} />
                  <p className="hint" style={{ margin: 0 }}>Barang yang dipilih keluar dari manifest ini (semua koli, atau sebagian) dan kembali ke stok siap muat Kasir dengan jenis kapal curah, tinggal dimasukkan ke manifest curah. Lakukan sebelum kunci kontainer.</p>
                  <label className="f" htmlFor="pc-resi">Resi yang dipindah</label>
                  <select id="pc-resi" name="resi" required defaultValue=""><option value="" disabled>Pilih resi</option>{m.shipments.map((x) => <option key={x.id} value={x.resiNo}>{x.resiNo} ({x.items.length} koli)</option>)}</select>
                  <label className="f" htmlFor="pc-jumlah">Jumlah koli yang dipindah (kosongkan bila semua)</label>
                  <input id="pc-jumlah" name="jumlah" type="number" inputMode="numeric" min={1} />
                  <label className="f" htmlFor="pc-alasan">Alasan (wajib, minimal 10 huruf)</label>
                  <input id="pc-alasan" name="alasan" required minLength={10} maxLength={120} placeholder="Contoh: kontainer sudah penuh" autoComplete="off" />
                  <TombolKonfirmasi judul="Pindahkan barang ke kapal curah?" pesan="Barang yang dipilih keluar dari manifest kontainer ini dan kembali ke stok Kasir untuk kapal curah." labelYa="Ya, pindahkan" steps={["Memindahkan…"]}>Pindahkan ke kapal curah</TombolKonfirmasi>
                </form></details>)}
            <form action={kunciKontainer} className="card rbsek"><input type="hidden" name="id" value={m.id} />
              <h2 className="cardh">Kunci kontainer</h2>
              <p className="hint" style={{ marginTop: 0 }}>Isi nomor kontainer dan nomor segel asli (bukan nomor otomatis). Setelah dikunci, isi kontainer tidak bisa diubah Kasir dan Berlayar baru bisa ditekan.</p>
              <div className="rbrow">
                <div className="rbf"><label className="f" htmlFor="kc-no">Nomor kontainer</label><input id="kc-no" name="kontainer" required minLength={4} maxLength={20} defaultValue={m.container ?? ""} placeholder="Contoh: MSKU1234567" autoCapitalize="characters" autoComplete="off" /></div>
                <div className="rbf"><label className="f" htmlFor="kc-segel">Nomor segel</label><input id="kc-segel" name="segel" required minLength={3} maxLength={40} defaultValue={m.seal && !m.seal.startsWith("AUTO-") ? m.seal : ""} autoCapitalize="characters" autoComplete="off" /></div>
              </div>
              <FotoDokumen label="Foto segel (boleh dilewati)" />
              <SubmitButton steps={["Memeriksa nomor…", "Mengunci kontainer…"]}>Kunci kontainer</SubmitButton>
            </form></>
          )
        )}

        {m.status === "SEALED" && !m.pendingTo && (((atOrigin || mvRole) && !m.picAda) || picSiap) && (
          <form action={berangkatManifest} className="card rbsek"><input type="hidden" name="id" value={m.id} />
            <h2 className="cardh">{picSiap ? "Berlayar" : "Berangkat"}</h2>
            {m.mode === "UDARA" && (!m.modaDetail?.smu || m.modaDetail?.xray !== "LOLOS") && (<div className="err" role="alert"><b>Belum bisa berangkat.</b> Barang udara wajib punya nomor SMU/AWB dan lulus X-Ray. {!m.modaDetail?.smu && "Nomor SMU belum diisi. "}{m.modaDetail?.xray !== "LOLOS" && `Status X-Ray: ${({ BELUM: "belum diperiksa", DITAHAN: "ditahan" } as Record<string, string>)[m.modaDetail?.xray ?? ""] ?? "belum diisi"}.`} Isi di Data penerbangan.</div>)}
            {risk?.berisiko && (<div className="err" role="alert"><b>Periksa dulu sebelum berangkat.</b><ul style={{ margin: "6px 0 0 18px" }}>{risk.belumLunas > 0 && <li>{risk.belumLunas} resi belum lunas.</li>}{risk.tanpaInvoice > 0 && <li>{risk.tanpaInvoice} resi belum ditagih.</li>}{risk.tanpaBiaya && <li>Biaya manifest belum diisi, jadi laba rugi belum bermakna.</li>}</ul>
              <label style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 8 }}><input type="checkbox" name="lanjut" required /> Saya mengerti dan tetap memberangkatkan manifest ini.</label></div>)}
            {m.scheduleId ? (<>
              <input type="hidden" name="pengangkut" value={m.carrier ?? ""} /><input type="hidden" name="berangkat" value={dtl(m.departureAt)} /><input type="hidden" name="tiba" value={dtl(m.eta)} />
              <p className="hint" style={{ margin: "0 0 8px" }}>{m.carrier ? `${m.carrier}. ` : ""}Jadwal berangkat dan perkiraan tiba mengikuti jadwal kapal.</p>
            </>) : (<>
              <div className="rbf"><label className="f" htmlFor="pengangkut">{m.mode === "UDARA" ? "Nomor penerbangan" : m.mode === "DARAT" ? "Plat truk" : "Nama kapal"}</label><input id="pengangkut" name="pengangkut" defaultValue={m.carrier ?? ""} autoComplete="off" /></div>
              <div className="rbrow"><div className="rbf"><label className="f" htmlFor="berangkat">Berangkat</label><input id="berangkat" name="berangkat" type="datetime-local" defaultValue={dtl(m.departureAt)} /></div>
                <div className="rbf"><label className="f" htmlFor="tiba">Perkiraan tiba</label><input id="tiba" name="tiba" type="datetime-local" defaultValue={dtl(m.eta)} /></div></div>
            </>)}
            <SubmitButton steps={["Memeriksa manifest…", "Mencatat keberangkatan semua resi…"]}>{m.mode === "UDARA" ? "Pesawat sudah berangkat" : m.mode === "DARAT" ? "Truk sudah berangkat" : "Kapal sudah berangkat"}</SubmitButton>
          </form>
        )}

        {m.status === "IN_TRANSIT" && ((sopir && m.iAmHolder) || (kepala && atDest) || picTujuan) && (
          <form action={tibaManifest} className="card rbsek"><input type="hidden" name="id" value={m.id} />
            <h2 className="cardh">Sudah tiba?</h2><p className="muted" style={{ marginTop: 0 }}>Kedatangan dicatat untuk semua resi di manifest ini.</p>
            <SubmitButton steps={["Mencatat kedatangan semua resi…"]}>{m.mode === "UDARA" ? "Pesawat sudah mendarat" : m.mode === "DARAT" ? "Truk sudah tiba" : "Kapal sudah sandar"} di {m.dest.city}</SubmitButton>
          </form>
        )}

        {m.status === "ARRIVED" && sopir && m.iAmHolder && !m.pendingTo && (
          <form action={serahkanManifest} className="card rbsek"><input type="hidden" name="id" value={m.id} />
            <h2 className="cardh">Serahkan ke gudang {m.dest.city}</h2>
            <label className="f" htmlFor="ke">Diserahkan kepada</label>
            {gudangTujuan.length === 1 ? (<><input type="hidden" name="ke" value={gudangTujuan[0]!.id} /><p style={{ margin: "4px 0 8px" }}><b>{gudangTujuan[0]!.name}</b></p></>) : (
              <select id="ke" name="ke" required defaultValue=""><option value="" disabled>Pilih Kepala gudang…</option>{gudangTujuan.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select>)}
            <SubmitButton className="btn ghost" steps={["Memeriksa penerima…", "Mengirim permintaan serah terima…"]}>Serahkan manifest</SubmitButton>
          </form>
        )}

        {(["DEPO", "MITRA_POS", "SUPER_ADMIN"].includes(role) || (m.recon ?? []).length > 0) && ["DEPO", "MITRA_POS", "HUB_MANAGER", "SUPER_ADMIN", "OWNER"].includes(role) && (
          <ReconPanel manifestId={m.id} recon={m.recon ?? []} resi={m.shipments.map((x) => ({ id: x.id, resiNo: x.resiNo }))} bisaCatat={["DEPO", "MITRA_POS", "SUPER_ADMIN"].includes(role)} bisaTutup={["MITRA_POS", "HUB_MANAGER", "SUPER_ADMIN"].includes(role)} terkunci={m.status === "UNLOADED"} />)}
        {bisaTutupMv && (
          <form action={tutupManifestMv} className="card rbsek"><input type="hidden" name="id" value={m.id} />
            <h2 className="cardh">Sudah tiba di {m.dest.city}?</h2>
            <p className="hint" style={{ marginTop: 0 }}>Tidak ada petugas gudang di {m.dest.city}. Setelah vendor mengambil barang, tutup manifest ini. Resi tercatat tiba, lalu vendor dan bukti terima diisi di menu Alokasi MV.</p>
            <div className="rbf"><label className="f" htmlFor="tutup-catatan">Catatan (boleh kosong)</label><input id="tutup-catatan" name="catatan" maxLength={300} autoComplete="off" /></div>
            <TombolKonfirmasi judul="Tutup manifest ini?" pesan={`${m.totals.resi} resi dicatat tiba di ${m.dest.city} dan manifest selesai. Tidak bisa dibatalkan.`} labelYa="Ya, sudah tiba" steps={["Mencatat kedatangan…"]}>Sudah tiba, tutup manifest</TombolKonfirmasi>
          </form>
        )}
        {(kasirAsal || mvRole) && <BiayaManifest manifestId={m.id} kembali={`/app/manifest/${m.id}`} peran={role as string} />}

        {((kasirAsal && (m.status === "OPEN" || m.status === "SEALED")) || ((role === "CONTAINER_DRIVER" || role === "DRIVER") && m.iAmHolder && (m.status === "SEALED" || m.status === "IN_TRANSIT"))) && (
          <form action={isiVoyage} className="card rbsek">
            <h2 className="cardh">Voyage dan pelabuhan</h2><input type="hidden" name="id" value={m.id} />
            {m.scheduleId ? <input type="hidden" name="voyage" value={m.voyage ?? ""} /> : (
            <div className="rbf"><label className="f" htmlFor="voyage">Nomor voyage / penerbangan</label><input id="voyage" name="voyage" defaultValue={m.voyage ?? ""} maxLength={40} autoComplete="off" /></div>
            )}
            <div className="rbf"><label className="f" htmlFor="pmuat">Pelabuhan atau bandara muat</label><input id="pmuat" name="muat" defaultValue={m.portLoad ?? ""} maxLength={80} autoComplete="off" /></div>
            <div className="rbf"><label className="f" htmlFor="pbongkar">Pelabuhan atau bandara bongkar</label><input id="pbongkar" name="bongkar" defaultValue={m.portUnload ?? ""} maxLength={80} autoComplete="off" /></div>
            <SubmitButton className="btn ghost" steps={["Menyimpan…"]}>Simpan voyage dan pelabuhan</SubmitButton>
          </form>
        )}

        {picAsal && m.mode === "LAUT" && m.sjTujuan === "CURAH" && ["SEALED", "IN_TRANSIT"].includes(m.status) && (
          <form action={isiCurah} className="card rbsek">
            <h2 className="cardh">Tonase dan nama kapal</h2><input type="hidden" name="id" value={m.id} />
            <p className="hint" style={{ marginTop: 0 }}>Muatan curah dicatat per tonase, bukan per koli.</p>
            <div className="rbf"><label className="f" htmlFor="cr-kapal">Nama kapal</label><input id="cr-kapal" name="kapal" required minLength={2} maxLength={80} defaultValue={m.modaDetail?.kapalCurah ?? ""} autoComplete="off" /></div>
            <div className="rbf"><label className="f" htmlFor="cr-ton">Tonase (ton)</label><input id="cr-ton" name="tonase" required inputMode="decimal" defaultValue={m.modaDetail?.tonase ?? ""} placeholder="Contoh: 12,5" autoComplete="off" /></div>
            <SubmitButton className="btn block" steps={["Menyimpan…"]}>Simpan tonase dan kapal</SubmitButton>
          </form>
        )}

        {m.mode !== "LAUT" && ((kasirAsal && (m.status === "OPEN" || m.status === "SEALED")) || ((role === "CONTAINER_DRIVER" || role === "DRIVER") && m.iAmHolder && (m.status === "SEALED" || m.status === "IN_TRANSIT"))) && (
          <form action={isiModa} className="card rbsek">
            <h2 className="cardh">{m.mode === "DARAT" ? "Data angkutan darat" : "Data penerbangan"}</h2><input type="hidden" name="id" value={m.id} />
            {m.mode === "DARAT" ? (<>
              <div className="rbf"><label className="f" htmlFor="md-sopir">Nama sopir</label><input id="md-sopir" name="sopir" defaultValue={m.modaDetail?.sopir ?? ""} maxLength={120} autoComplete="off" /></div>
              <div className="rbf"><label className="f" htmlFor="md-hp">HP sopir</label><input id="md-hp" name="sopirHp" inputMode="tel" defaultValue={m.modaDetail?.sopirHp ?? ""} maxLength={30} autoComplete="off" /></div>
              <div className="rbf"><label className="f" htmlFor="md-segel">Nomor segel box</label><input id="md-segel" name="segelBox" defaultValue={m.modaDetail?.segelBox ?? ""} maxLength={60} autoComplete="off" /></div>
              <div className="rbf"><label className="f" htmlFor="md-hub">Hub transit (bila ada)</label><input id="md-hub" name="hubTransit" defaultValue={m.modaDetail?.hubTransit ?? ""} maxLength={80} autoComplete="off" /></div>
            </>) : (<>
              <div className="rbf"><label className="f" htmlFor="md-smu">Nomor SMU / AWB</label><input id="md-smu" name="smu" defaultValue={m.modaDetail?.smu ?? ""} maxLength={40} autoComplete="off" /></div>
              <div className="rbf"><label className="f" htmlFor="md-mk">Maskapai</label><input id="md-mk" name="maskapai" defaultValue={m.modaDetail?.maskapai ?? ""} maxLength={60} autoComplete="off" /></div>
              <div className="rbf"><label className="f" htmlFor="md-pn">Nomor penerbangan</label><input id="md-pn" name="penerbangan" defaultValue={m.modaDetail?.penerbangan ?? ""} maxLength={20} autoComplete="off" /></div>
              <div className="rbf"><label className="f" htmlFor="md-xr">Pemeriksaan X-Ray</label><select id="md-xr" name="xray" defaultValue={m.modaDetail?.xray ?? ""}><option value="">Belum diisi</option><option value="BELUM">Belum diperiksa</option><option value="LOLOS">Lolos</option><option value="DITAHAN">Ditahan</option></select></div>
              <div className="rbf"><label className="f" htmlFor="md-bb">Barang berbahaya ditahan</label><input id="md-bb" name="berbahaya" defaultValue={m.modaDetail?.berbahaya ?? ""} maxLength={120} placeholder="Kosongkan bila tidak ada" autoComplete="off" /></div>
              <div className="rbf"><label className="f" htmlFor="md-rr">Catatan alih penerbangan</label><input id="md-rr" name="reroute" defaultValue={m.modaDetail?.reroute ?? ""} maxLength={120} autoComplete="off" /></div>
            </>)}
            <SubmitButton className="btn ghost" steps={["Menyimpan…"]}>Simpan data {m.mode === "DARAT" ? "darat" : "udara"}</SubmitButton>
          </form>
        )}

        {(m.status === "SEALED" || m.status === "IN_TRANSIT") && ((ops && (bn === m.origin.name || bn === m.dest.name)) || ((role === "CONTAINER_DRIVER" || role === "DRIVER") && m.iAmHolder)) && (
          <form action={revisiEta} className="card rbsek">
            <h2 className="cardh">Perkiraan tiba berubah?</h2><input type="hidden" name="id" value={m.id} />
            <p className="hint">Kalau kapal atau truk terlambat, isi perkiraan tiba yang baru. Semua resi di manifest ini ikut diperbarui dan tercatat di riwayatnya.</p>
            <div className="rbf"><label className="f" htmlFor="eta-baru">Perkiraan tiba baru</label><input id="eta-baru" name="tiba" type="datetime-local" required defaultValue={dtl(m.eta)} /></div>
            <div className="rbf"><label className="f" htmlFor="eta-alasan">Alasan</label><input id="eta-alasan" name="alasan" required minLength={3} placeholder="Misalnya cuaca buruk atau antrean sandar" autoComplete="off" /></div>
            <SubmitButton className="btn ghost" steps={["Memeriksa manifest…", "Memperbarui semua resi…"]}>Perbarui perkiraan tiba</SubmitButton>
          </form>
        )}

        {bisaDriverTujuan && (
          <form action={setDriverTujuan} className="card rbsek"><input type="hidden" name="id" value={m.id} />
            <h2 className="cardh">Driver pengantar ke gudang</h2>
            <p className="hint" style={{ margin: 0 }}>Catat siapa Driver yang membawa barang dari pelabuhan ke gudang. Wajib sebelum gudang menekan diterima, supaya tanggung jawab tiap tahap jelas.</p>
            {m.driverTujuanNama && <p style={{ margin: "6px 0" }}>Tercatat: <b>{m.driverTujuanNama}</b>{m.driverTujuanAt ? ` (${tanggalWaktu(m.driverTujuanAt)})` : ""}</p>}
            <div className="rbf"><label className="f" htmlFor="drv-tj">Driver</label>
              <select id="drv-tj" name="driver" required defaultValue=""><option value="" disabled>Pilih Driver…</option>{driverTujuanOpsi.map((d) => <option key={d.id} value={d.id}>{d.nama}</option>)}</select></div>
            <SubmitButton steps={["Mencatat Driver…"]}>{m.driverTujuanNama ? "Ganti Driver" : "Catat Driver"}</SubmitButton>
          </form>
        )}
        {m.driverTujuanNama && !bisaDriverTujuan && <p className="hint">Barang diantar dari pelabuhan ke gudang oleh Driver {m.driverTujuanNama}{m.driverTujuanAt ? ` (${tanggalWaktu(m.driverTujuanAt)})` : ""}.</p>}
        {m.status === "UNLOADED" && m.perluGudang && atDest && (
          <form action={gudangTerimaManifest} className="card banner"><input type="hidden" name="id" value={m.id} />
            <b>Barang sudah dibongkar PIC di pelabuhan. Sudah sampai di gudang?</b>
            <p className="muted" style={{ margin: "6px 0 10px" }}>Tekan setelah barang fisik tiba di gudang Anda. Selama belum ditekan, tanggung jawab masih di PIC.</p>
            {gudangSt && <><p style={{ margin: "0 0 6px" }}><b>{gudangSt.scanned} dari {gudangSt.expected} barang</b> sudah dipindai di gudang. Pindai tiap barang yang turun dari mobil Driver.</p>
              <ManifestPindai id={m.id} mode="gudang" resi={m.shipments.map((s) => ({ no: s.resiNo, koli: s.items.length }))} /></>}
            <div className="rbf"><label className="f" htmlFor="gt-catatan">{gudangSt && gudangSt.scanned < gudangSt.expected ? "Catatan (wajib bila ada barang belum dipindai, minimal 10 huruf)" : "Catatan (boleh kosong)"}</label><input id="gt-catatan" name="catatan" autoComplete="off" minLength={gudangSt && gudangSt.scanned < gudangSt.expected ? 10 : undefined} required={!!gudangSt && gudangSt.scanned < gudangSt.expected} placeholder="Contoh: tiba pukul 16.00, kondisi baik" /></div>
            <SubmitButton steps={["Mencatat penerimaan gudang…"]}>Barang sudah diterima gudang</SubmitButton>
          </form>
        )}
        {m.status === "UNLOADED" && m.perluGudang === false && m.gudangTerimaAt && (
          <p className="hint">Diterima gudang oleh {m.gudangTerimaOleh ?? "-"} pada {tanggalWaktu(m.gudangTerimaAt)}.</p>
        )}
        {m.status === "UNLOADED" && m.perluGudang && !atDest && (
          <p className="hint">Menunggu gudang tujuan menerima barang dari pelabuhan.</p>
        )}
        {m.picTerimaCatatan || m.picTerimaFoto ? (
          <p className="hint">Bukti serah Driver ke PIC: {m.picTerimaFoto ? "foto tercatat" : ""}{m.picTerimaFoto && m.picTerimaCatatan ? "; " : ""}{m.picTerimaCatatan ?? ""}</p>
        ) : null}
        {muatan && m.mode === "LAUT" && m.sjTujuan === "KONTAINER" && (
          <section className="card rbsek">
            <h2 className="cardh">Muatan kontainer</h2>
            <p className="muted" style={{ margin: "0 0 8px" }}>{muatan.kg} kg dan {muatan.m3} m³{muatan.ukuran ? ` dari kapasitas ${muatan.kapKg} kg dan ${muatan.kapM3} m³ (kontainer ${muatan.ukuran} kaki): ${muatan.persenKg}% berat, ${muatan.persenM3}% volume.` : ". Pilih ukuran kontainer untuk melihat sisa kapasitas."}</p>
            {muatan.melebihi && <div className="err" role="alert"><b>Muatan melebihi kapasitas.</b> Pindahkan sebagian resi ke kontainer atau kapal curah lain sebelum dikunci.</div>}
            {muatan.barangTanpaUkuran > 0 && <p className="hint">{muatan.barangTanpaUkuran} barang belum lengkap berat atau ukurannya, jadi hitungan bisa lebih kecil dari sebenarnya.</p>}
            {m.status === "SEALED" && !kunci && (kasirAsal || picAsal) && (
              <form action={setUkuranKontainer} className="rbrow"><input type="hidden" name="id" value={m.id} />
                <div className="rbf"><label className="f" htmlFor="ukuran">Ukuran kontainer</label>
                  <select id="ukuran" name="ukuran" defaultValue={muatan.ukuran ?? "20"}><option value="20">20 kaki</option><option value="40">40 kaki</option><option value="40HC">40 kaki High Cube</option></select></div>
                <SubmitButton className="btn ghost" steps={["Menyimpan ukuran…"]}>Simpan ukuran</SubmitButton>
              </form>
            )}
            <p className="hint">Resi yang tidak muat bisa dipecah per koli: pindahkan sebagian kolinya ke kapal curah. Tagihan dan nomor resi tetap satu.</p>
          </section>
        )}

        {bongkar && (
          <div className="card stack">
            <h2 className="cardh">Bongkar dan cocokkan</h2>
            <p className="muted" style={{ marginTop: 0 }}>Cocokkan barang yang turun dengan daftar manifest di bawah ({m.totals.resi} resi, {m.totals.items} barang). Bila semuanya lengkap dan baik, cukup satu ketukan.</p>
            <form action={bongkarSemuaLengkap}><input type="hidden" name="id" value={m.id} />
              {kurang > 0 && (<div className="rbf"><label className="f" htmlFor="alasan-lengkap">Alasan tanpa pindai (wajib, minimal 10 huruf)</label><input id="alasan-lengkap" name="alasan" required minLength={10} autoComplete="off" placeholder="Contoh: semua sudah dihitung langsung di pelabuhan" /></div>)}
              <SubmitButton className="btn green" steps={["Menandai semua barang…", "Mencatat barang tiba di gudang…"]}>Semua {m.totals.items} barang lengkap dan baik</SubmitButton>
              <p className="hint" style={{ margin: "6px 0 0" }}>Tercatat atas nama Anda beserta waktunya. Bila ada yang kurang atau rusak, buka bagian di bawah.</p>
            </form>
            <details className="potong">
              <summary><span className="p-buka">Ada yang kurang atau rusak? Cocokkan satu per satu</span><span className="p-tutup">Tutup</span></summary>
            <p className="muted" style={{ marginTop: 0 }}>Pindai label tiap barang yang diturunkan. {kurang > 0 ? `Masih ${kurang} barang belum dipindai.` : "Semua barang sudah cocok."}</p>
            <div className="progbar" aria-label={`${m.totals.scanned} dari ${m.totals.items} barang`}><i style={{ width: `${m.totals.items ? Math.round((m.totals.scanned / m.totals.items) * 100) : 0}%` }} /></div>
            <b>{m.totals.scanned} dari {m.totals.items} barang</b>
            <ManifestPindai id={m.id} mode="bongkar" resi={m.shipments.map((s) => ({ no: s.resiNo, koli: s.items.length }))} />
            <form action={selesaiBongkar} style={{ marginTop: 16 }}><input type="hidden" name="id" value={m.id} />
              <JagaAntreanBongkar />
              {kurang > 0 && (<><div className="rbf"><label className="f" htmlFor="catatan">Catatan selisih (wajib bila jumlah kurang)</label><input id="catatan" name="catatan" required autoComplete="off" placeholder="Contoh: barang 2 dari resi … tidak ada di kontainer" /></div></>)}
              <SubmitButton className={kurang > 0 ? "btn ghost" : "btn"} style={{ marginTop: 12 }} steps={["Mencocokkan jumlah barang…", "Mencatat barang tiba di gudang…"]}>{kurang > 0 ? `Selesaikan dengan selisih (${kurang} barang kurang)` : "Selesai membongkar"}</SubmitButton>
            </form>
            </details>
          </div>
        )}

        {m.status === "UNLOADED" && atDest && dir.filter((u) => u.role === "DRIVER" && u.branchName === m.dest.name).length > 0 && (
          <form action={serahkanKurirSemua} className="card rbsek"><input type="hidden" name="id" value={m.id} />
            <h2 className="cardh">Serahkan semua ke driver</h2>
            <p className="muted" style={{ marginTop: 0 }}>Semua resi manifest ini yang masih di gudang tujuan diserahkan ke satu driver sekaligus. Driver menerimanya dengan satu ketukan di menu Serah terima.</p>
            <div className="rbf"><label className="f" htmlFor="kurir">Driver</label>
              <select id="kurir" name="kurir" required defaultValue="">{[<option key="" value="">Pilih driver</option>, ...dir.filter((u) => u.role === "DRIVER" && u.branchName === m.dest.name).map((u) => <option key={u.id} value={u.id}>{u.name}</option>)]}</select></div>
            <SubmitButton steps={["Memeriksa resi…", "Menyerahkan semua resi…"]}>Serahkan semua ke driver</SubmitButton>
          </form>
        )}
        {m.status === "UNLOADED" && (kepala || OWNER_VIEW.includes(role) || role === "FINANCE") && (
          <Link href={`/app/manifest/${m.id}/berita-acara`} className="btn ghost">Berita Acara Bongkar (cetak)</Link>
        )}

        {m.status === "UNLOADED" && bukaKasus.length > 0 && (
          <div className="card banner">
            <h2 style={{ marginTop: 0 }}>Ada selisih jumlah barang</h2>
            {bukaKasus.map((c) => (
              <div key={c.id}><p>Seharusnya {c.expected} barang, yang diterima {c.found}. <i className="muted">{c.note}</i></p>
                {kepala && atDest ? (
                  <>
                  <form action={koliDitemukan} style={{ marginBottom: 12 }}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="kasus" value={c.id} />
                    <p style={{ margin: "0 0 6px" }}><b>Koli belum tiba</b> (centang yang ditemukan menyusul)</p>
                    <div className="itemchips">{m.shipments.flatMap((s) => s.items.filter((it) => !it.scanned).map((it) => <label key={it.barcode} className="itemchip miss"><input type="checkbox" name="koli" value={it.barcode} /> {s.resiNo} · koli {it.barcode.split("-").pop()}</label>))}</div>
                    <div className="rbf"><label className="f" htmlFor={`catk-${c.id}`}>Di mana koli ditemukan</label><input id={`catk-${c.id}`} name="catatan" required autoComplete="off" placeholder="Contoh: terselip di kontainer sebelah" /></div>
                    <button className="btn ghost">Tandai koli ditemukan</button></form>
                  {/* Jangan beri nama "id": form dengan kolom bernama id membuat React tidak mengirim pilihan tombol (ditemukan/hilang). */}
                  <form action={selesaikanSelisih}><input type="hidden" name="mid" value={m.id} /><input type="hidden" name="kasus" value={c.id} />
                    <div className="rbf"><label className="f" htmlFor="catatan2">Catatan penyelesaian</label><input id="catatan2" name="catatan" required autoComplete="off" placeholder="Contoh: barang ditemukan di kontainer sebelah" /></div>
                    <div className="resiact"><button name="hasil" value="ditemukan" className="btn">Barang ditemukan</button><button name="hasil" value="hilang" className="btn ghost">Tidak ditemukan</button></div></form></>
                ) : <small className="muted">Menunggu kepala gudang {m.dest.city} menyelesaikan.</small>}
              </div>
            ))}
          </div>
        )}

        <div className="card">
          <h2 className="cardh">Isi manifest ({m.totals.resi})</h2>
          {m.shipments.some((x) => x.tipe != null) && (() => {
            const hit = (t: string) => m.shipments.filter((x) => x.tipe === t).length;
            const lunas = m.shipments.filter((x) => x.lunas).length, sj = m.shipments.filter((x) => x.sjKembali).length;
            return <p className="hint" style={{ margin: "0 0 8px" }}>Retail {hit("BIASA")} · Korporat {hit("KORPORAT")} · Mitra {hit("MITRA")}{hit("BELUM") > 0 ? ` · Belum diisi ${hit("BELUM")}` : ""} · Lunas {lunas} · Belum lunas {m.shipments.length - lunas} · Surat jalan balik {sj}</p>;
          })()}
          {m.shipments.length === 0 ? <p className="muted" style={{ margin: 0 }}>Belum ada resi.</p> : (
            <Potong tag="ul" kelas="shiplist" batas={6} satuan="resi" items={m.shipments.map((s) => (
              <li key={s.id}>
                <div className="sh1"><span><Link href={`/app/resi/${s.id}`}><code>{s.resiNo}</code></Link><br /><small className="muted">{s.receiver}</small>{(s.koliTotal ?? 0) > s.items.length && <><br /><span className="pill wait">{s.items.length} dari {s.koliTotal} koli di manifest ini</span></>}
                  {s.tipe != null && <span style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
                    <span className={`pill ${s.tipe === "BELUM" ? "bad" : ""}`}>{s.tipe === "KORPORAT" ? "Korporat" : s.tipe === "MITRA" ? "Mitra" : s.tipe === "BIASA" ? "Retail" : "Tipe belum diisi"}</span>
                    <span className={`pill ${s.lunas ? "done" : "bad"}`}>{s.lunas ? "Lunas" : "Belum lunas"}</span>
                    {s.sjKembali && <span className="pill">Surat jalan balik</span>}
                  </span>}</span>
                  {m.status === "OPEN" && kasirAsal && <form action={keluarkanResi}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="resi" value={s.id} /><button className="btn ghost sm" aria-label={`Keluarkan ${s.resiNo}`}>Keluarkan</button></form>}</div>
                <div className="itemchips">{s.items.map((it) => <span key={it.barcode} className={`itemchip ${m.status === "ARRIVED" || m.status === "UNLOADED" ? (it.scanned ? "ok" : "miss") : ""}`}>{it.barcode.split("-").pop()} · {s.basis === "M3" ? `${Number(it.cbm ?? 0).toLocaleString("id-ID", { maximumFractionDigits: 4 })} m³` : it.kg != null ? `${Number(it.kg).toLocaleString("id-ID")} kg` : "?"}{m.status === "ARRIVED" || m.status === "UNLOADED" ? (it.scanned ? " ✓" : " ✗") : ""}</span>)}</div>
              </li>))} />
          )}
        </div>
        </div>
      </div>
    </main>
  );
}
