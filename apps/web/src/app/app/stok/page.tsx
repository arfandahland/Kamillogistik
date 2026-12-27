import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import BackLink from "@/components/BackLink";
import Daftar from "@/components/Daftar";
import Icon from "@/components/Icon";
import SaringDropdown from "@/components/SaringDropdown";
import { tanggal } from "@/lib/brand";

export const metadata: Metadata = { title: "Stok Gudang" };

type Baris = { id: string; resiNo: string; receiver: string; tujuan: string; status: string; qc: string | null; qcAt: string | null; hariIni: boolean; gudang: string | null; manifest: string | null; koli: number; kg: number; cbm: number; grup: Grup; urut: number };
type Grup = "proses_saya" | "bermasalah" | "menunggu_ops" | "dalam_proses" | "selesai" | "tiba";
type Data = { hari: string; rows: Baris[]; gudang: { nama: string; koli: number; resi: number }[] };

const FILTER_KELUAR: { k: string; t: string; ket: string }[] = [
  { k: "semua", t: "Semua barang keluar", ket: "Semua barang dari gudang ini yang akan atau sedang dikirim ke gudang tujuan" },
  { k: "hari", t: "Dikerjakan hari ini", ket: "Selesai Anda proses hari ini" },
  { k: "proses_saya", t: "Perlu saya proses", ket: "Menunggu ditimbang, QC, dan ditempatkan" },
  { k: "bermasalah", t: "Bermasalah", ket: "Barang rusak atau kurang hasil QC, atau ada kendala" },
  { k: "menunggu_ops", t: "Siap kirim", ket: "Sudah ditimbang dan diperiksa, siap diproses lanjut oleh Manajer Operasional" },
  { k: "dalam_proses", t: "Dalam proses kirim", ket: "Sudah masuk manifest atau dalam perjalanan" },
  { k: "selesai", t: "Sudah terkirim", ket: "Sudah berangkat dari gudang ini (14 hari terakhir)" },
];
const FILTER_MASUK: { k: string; t: string; ket: string }[] = [
  { k: "semua", t: "Semua barang masuk", ket: "Semua barang yang menuju gudang ini, dari kota mana pun" },
  { k: "belum_berangkat", t: "Belum berangkat", ket: "Masih di kota asal, belum dimuat atau belum berangkat" },
  { k: "dalam_perjalanan", t: "Dalam perjalanan", ket: "Sedang menuju gudang ini" },
  { k: "siap_ambil", t: "Siap diambil di gudang", ket: "Sudah tiba dan tujuan akhirnya kota ini: siap diambil penerima atau diantar driver" },
  { k: "transit", t: "Transit, tunggu distribusi", ket: "Sudah tiba tetapi tujuan akhirnya kota lain: tanggung jawab Manajer Operasional untuk diteruskan" },
  { k: "sudah_tiba", t: "Semua yang sudah tiba", ket: "Semua barang yang sudah sampai di gudang ini" },
];
type Masuk = { arah?: "LOKAL" | "TRANSIT"; id: string; resiNo: string; receiver: string; asal: string; status: string; manifest: string | null; eta: string | null; koli: number; kg: number; fase: "belum_berangkat" | "dalam_perjalanan" | "sudah_tiba" };
const FASE: Record<Masuk["fase"], { t: string; p: string }> = { belum_berangkat: { t: "Belum berangkat", p: "wait" }, dalam_perjalanan: { t: "Dalam perjalanan", p: "go" }, sudah_tiba: { t: "Sudah tiba", p: "done" } };
const LABEL: Record<Grup, { t: string; p: string }> = {
  proses_saya: { t: "Perlu diproses", p: "wait" },
  bermasalah: { t: "Bermasalah", p: "bad" },
  menunggu_ops: { t: "Siap kirim, tunggu manifest", p: "wait" },
  dalam_proses: { t: "Dalam proses", p: "go" },
  selesai: { t: "Selesai", p: "done" },
  tiba: { t: "Tiba di sini", p: "go" },
};
const jam = (iso: string) => new Date(iso).toLocaleTimeString("id-ID", { timeZone: "Asia/Makassar", hour: "2-digit", minute: "2-digit" });
const num = (n: number) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(n);

export default async function Stok({ searchParams }: { searchParams: Promise<{ t?: string; f?: string; hal?: string }> }) {
  const me = await requireRole(["HUB_MANAGER", "MITRA_POS"]);
  const sp = await searchParams;
  const tab = sp.t === "masuk" ? "masuk" : "keluar";
  const [r, rm] = await Promise.all([staffRpc<Data>("gudang_stok"), staffRpc<{ rows: Masuk[] }>("gudang_masuk")]);
  const d = r.data ?? { hari: "", rows: [], gudang: [] };
  const keluarAll = d.rows.filter((x) => x.grup !== "tiba");
  const masukAll = rm.data?.rows ?? [];
  const daftarF = tab === "masuk" ? FILTER_MASUK : FILTER_KELUAR;
  // Kepala Gudang: tanpa pilihan, daftar barang keluar menampilkan yang sudah ditimbang dan siap diproses lanjut.
  const bawaan = me.role === "HUB_MANAGER" && tab === "keluar" ? "menunggu_ops" : "semua";
  const f = daftarF.some((x) => x.k === sp.f) ? (sp.f as string) : bawaan;
  const aktif = daftarF.find((x) => x.k === f)!;
  const keluar = keluarAll.filter((x) => f === "semua" ? true : f === "hari" ? x.hariIni : x.grup === f);
  const tiba = (x: Masuk) => x.fase === "sudah_tiba";
  const cocokMasuk = (x: Masuk, k: string) => k === "semua" ? true : k === "siap_ambil" ? tiba(x) && x.arah !== "TRANSIT" : k === "transit" ? tiba(x) && x.arah === "TRANSIT" : x.fase === k;
  const masuk = masukAll.filter((x) => cocokMasuk(x, f));
  const hk = (k: string) => k === "semua" ? keluarAll.length : k === "hari" ? keluarAll.filter((x) => x.hariIni).length : keluarAll.filter((x) => x.grup === k).length;
  const hm = (k: string) => masukAll.filter((x) => cocokMasuk(x, k)).length;
  const opsi = daftarF.map((x) => ({ k: x.k, t: `${x.t} (${tab === "masuk" ? hm(x.k) : hk(x.k)})` }));
  const kg = (tab === "masuk" ? masuk : keluar).reduce((a, x) => a + Number(x.kg || 0), 0);
  const koli = (tab === "masuk" ? masuk : keluar).reduce((a, x) => a + Number(x.koli || 0), 0);
  const jml = tab === "masuk" ? masuk.length : keluar.length;
  const err = r.error || rm.error;

  return (
    <main className="wrap section stack">
      <BackLink />
      <div className="pghead"><div><h1>Stok gudang</h1><p className="muted">Barang masuk: yang akan tiba di gudang Anda. Barang keluar: stok siap kirim ke gudang tujuan.</p></div></div>
      {err && <div className="err" role="alert">{err}</div>}

      <nav className="pil2" aria-label="Arah barang">
        <Link href="/app/stok?t=masuk" className={tab === "masuk" ? "on" : ""} aria-current={tab === "masuk" ? "page" : undefined}>Barang masuk <b>{masukAll.length}</b></Link>
        <Link href="/app/stok?t=keluar" className={tab === "keluar" ? "on" : ""} aria-current={tab === "keluar" ? "page" : undefined}>Barang keluar <b>{keluarAll.length}</b></Link>
      </nav>

      <div className="saring-bar"><SaringDropdown label={tab === "masuk" ? "Saring barang masuk" : "Saring barang keluar"} nilai={f} opsi={opsi} dasar="/app/stok" nama="f" params={{ t: tab }} /></div>
      <p className="muted" style={{ margin: 0 }}>{aktif.ket}. {jml} resi · {koli} koli · {num(kg)} kg</p>

      {!err && jml === 0 && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="check" size={28} /></span><b>Tidak ada resi pada saringan ini</b></div>}
      {tab === "masuk" ? (
        <Daftar key="masuk" p={sp.hal} path="/app/stok" params={{ t: "masuk", f: f === "semua" ? undefined : f }} satuan="resi" kelas="crows" ukuran={10} tanpaSaring items={masuk.map((x) => (
          <Link key={x.id} href={`/app/resi/${x.id}`} className="card crow lift">
            <span className="ck"><b>{x.resiNo}</b><small>{x.receiver} · dari {x.asal}</small>
              <small>{x.koli} koli · {num(Number(x.kg))} kg{x.manifest ? ` · ${x.manifest}` : ""}{x.eta ? ` · ETA ${tanggal(x.eta)}` : ""}</small></span>
            <span className="cm">{tiba(x) ? (x.arah === "TRANSIT" ? <span className="pill wait">Transit, tunggu distribusi</span> : <span className="pill done">Siap diambil di gudang</span>) : <span className={`pill ${FASE[x.fase].p}`}>{FASE[x.fase].t}</span>}</span>
          </Link>
        ))} />
      ) : (
        <Daftar key="keluar" p={sp.hal} path="/app/stok" params={{ t: "keluar", f: f === bawaan ? undefined : f }} satuan="resi" kelas="crows" ukuran={10} tanpaSaring items={keluar.map((x) => (
          <Link key={x.id} href={x.grup === "proses_saya" ? `/app/terima/${x.id}` : `/app/resi/${x.id}`} className="card crow lift">
            <span className="ck"><b>{x.resiNo}</b><small>{x.receiver} · ke {x.tujuan}</small>
              <small>{x.koli} koli · {num(Number(x.kg))} kg · {num(Number(x.cbm))} m³{x.gudang ? ` · ${x.gudang}` : ""}{x.manifest ? ` · ${x.manifest}` : ""}</small>
              {x.hariIni && x.qcAt && <small>Diproses pukul {jam(x.qcAt)}</small>}
            </span>
            <span className="cm">{x.qc && <span className={`pill ${x.qc === "LOLOS" ? "done" : "bad"}`}>QC {x.qc === "LOLOS" ? "lolos" : x.qc === "RUSAK" ? "rusak" : "kurang"}</span>}<span className={`pill ${LABEL[x.grup].p}`}>{LABEL[x.grup].t}</span></span>
          </Link>
        ))} />
      )}
    </main>
  );
}
