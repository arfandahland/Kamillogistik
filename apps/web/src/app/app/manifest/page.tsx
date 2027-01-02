import Kosong from "@/components/ui/Kosong";
import type { Metadata } from "next";
import BatasData from "@/components/BatasData";
import Link from "next/link";
import { MANIFEST_STATUS_LABEL, OWNER_VIEW } from "@kamil/core";
import Icon from "@/components/Icon";
import { getMe, staffRpc } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import Daftar from "@/components/Daftar";
import { tanggal } from "@/lib/brand";
import BackLink from "@/components/BackLink";
import SaringDropdown from "@/components/SaringDropdown";
import { buatManifestOtomatis } from "./actions";
import TombolKonfirmasi from "@/components/ui/Konfirmasi";

export const metadata: Metadata = { title: "Manifest" };
type Row = { id: string; code: string; status: string; mode: string; origin: string; dest: string; carrier: string | null; container: string | null; eta: string | null; resi: number; items: number; pendingToMe: boolean; iAmHolder: boolean; openCase: boolean };
type Siap = { dest: string; kota: string; mode: string; resi: number; kg: number };
type Lewat = Siap & { isi: string };
type Tahan = { id: string; code: string; asal: string; tujuan: string; jam: number; telat: boolean; resi: number; menunggu: string };
const lama = (jam: number) => (jam < 1 ? "baru saja disegel" : jam < 24 ? `disegel ${jam} jam lalu` : `disegel ${Math.floor(jam / 24)} hari lalu`);
const MODA: Record<string, string> = { LAUT: "Laut", DARAT: "Darat", UDARA: "Udara" };
const TABS = [{ k: "", t: "Semua" }, { k: "OPEN", t: "Sedang diisi" }, { k: "SEALED", t: "Siap berangkat" }, { k: "IN_TRANSIT", t: "Di perjalanan" }, { k: "ARRIVED", t: "Sudah tiba" }, { k: "UNLOADED", t: "Selesai" }];

export default async function Manifest({ searchParams }: { searchParams: Promise<{ s?: string; hal?: string; e?: string }> }) {
  await requireRole(["SUPER_ADMIN","OWNER","MITRA_POS","DEPO","HUB_MANAGER","KEPALA_OPS","CONTAINER_DRIVER","DRIVER","MV","MV_MASTER"]);
  const sp = await searchParams;
  const tab = TABS.find((t) => t.k === sp.s)?.k ?? "";
  const [me, r] = await Promise.all([getMe(), staffRpc<Row[]>("manifest_list", { p_status: tab || null, p_limit: 300 })]);
  const rows = r.data ?? [];
  const role = me.data?.role;
  const bisaBuat = role === "MITRA_POS";
  const siap = bisaBuat ? (await staffRpc<Siap[]>("manifest_siap_muat", {})).data ?? [] : []; // hanya Kasir yang menentukan isi manifest; gudang dan sopir menerima serta membongkar muatan
  const lewat = bisaBuat && siap.length ? (await staffRpc<Lewat[]>("manifest_siap_lewat_hub", {})).data ?? [] : [];
  const kandidat = bisaBuat && siap.length ? (await staffRpc<{ id: string; resiNo: string; dest: string; receiverName: string }[]>("staff_list_shipments", { p_status: "SORTED_INVOICED", p_q: null, p_limit: 100 })).data ?? [] : [];
  const menunggu = rows.filter((x) => x.pendingToMe);
  // Petunjuk sesuai tugas tiap peran; tombol Tugas operasional hanya untuk yang boleh membukanya.
  const aturTugas = ["SUPER_ADMIN", "OWNER", "KEPALA_OPS"].includes(role ?? "");
  const terima: [string, string] = ["Terima muatan", "Manifest yang menunggu Anda diberi tanda \u201cMenunggu Anda\u201d. Buka, lalu terima."];
  const periksa: [string, string] = ["Periksa isi", "Cocokkan jumlah resi dan barang. Bila kurang atau rusak, catat sebagai selisih, jangan diterima begitu saja."];
  const langkah: [string, string][] = aturTugas
    ? [["Serahkan ke PIC", "Manifest yang sudah disegel Kasir diserahkan ke PIC dari menu Tugas."], ["Tugaskan driver", "Pilih driver untuk jemputan dan muatan dari menu yang sama."], ["Pantau keberangkatan", "Manifest yang disegel tetapi belum berangkat tampil di bagian atas halaman ini."]]
    : role === "MV" || role === "MV_MASTER"
    ? [["Lihat muatan", "Buka manifest untuk melihat isi dan statusnya."], ["Tutup bila perlu", "Jika kota tujuan belum punya petugas gudang, Divisi MV yang menutup manifestnya setelah barang tiba."]]
    : role === "DEPO"
    ? [terima, periksa, ["Lanjutkan muatan", "PIC asal menekan Berlayar saat muatan berangkat. PIC tujuan menandai tiba, lalu membongkar."]]
    : role === "HUB_MANAGER"
    ? [terima, periksa, ["Bongkar saat tiba", "Bongkar manifest yang tiba di gudang Anda supaya resinya masuk stok gudang."]]
    : [terima, periksa];
  // Pengingat: sudah disegel tetapi belum berangkat (dilihat dari kota asal).
  const tahan = ["SUPER_ADMIN", "OWNER", "KEPALA_OPS", "MV", "DEPO", "HUB_MANAGER", "MITRA_POS"].includes(role ?? "") ? (await staffRpc<Tahan[]>("manifest_belum_berangkat")).data ?? [] : [];
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead">
        <div><h1>Manifest</h1><p className="muted">Satu manifest = satu muatan (kontainer, pesawat, atau truk) ke satu kota tujuan.{!bisaBuat && <> Manifest dibuat oleh Kasir; di sini Anda hanya melihat dan menerima muatan.</>}</p></div>
        {bisaBuat && <div className="pgaksi"><Link href="/app/manifest/baru" className="btn shine"><Icon name="plus" size={20} /> Buat manifest</Link><Link href="/app/manifest/jadwal" className="btn ghost"><Icon name="ship" size={20} /> Jadwal kapal</Link></div>}
      </div>
      {sp.e && <div className="err">{sp.e}</div>}
      {tahan.length > 0 && (
        <section className="card stack belumjalan" aria-label="Manifest belum berangkat" style={{ gap: 8 }}>
          <h2 style={{ margin: 0 }}>Disegel, belum berangkat <span className="pill wait">{tahan.length}</span></h2>
          {tahan.map((x) => (
            <Link key={x.id} href={`/app/manifest/${x.id}`} className={`card mrow lift ${x.telat ? "telat" : ""}`}>
              <Icon name={x.telat ? "alert" : "clock"} size={22} />
              <span className="mk"><b>{x.asal} → {x.tujuan} · {x.resi} resi</b><small>{x.code}</small></span>
              <span className="mr"><span>{lama(x.jam)}{x.telat ? " · terlambat" : ""}</span><small>{x.menunggu}</small></span>
            </Link>
          ))}
        </section>
      )}
      {!bisaBuat && (
        <section className="card stack" aria-label="Fungsi manifest" style={{ gap: 8 }}>
          <b>Fungsi manifest untuk Anda</b>
          <ol className="langkahmini">
            {langkah.map(([judul, isi]) => <li key={judul}><b>{judul}.</b> {isi}</li>)}
          </ol>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{aturTugas && <Link href="/app/operasi" className="btn sm">Buka Tugas operasional</Link>}{menunggu.length > 0 && <span className="pill wait">{menunggu.length} menunggu Anda</span>}</div>
        </section>)}
      {siap.length > 0 && (
        <section className="stack" aria-label="Siap dimuat">
          <h2 style={{ margin: 0 }}>Siap dimuat, sudah dikelompokkan per tujuan</h2>
          <p className="muted" style={{ margin: 0 }}>Resi otomatis terkelompok menurut kota tujuan dan jalur. Pilih kelompok, periksa isinya, lalu satu ketukan membuat manifestnya. Setelah dibuat, Manajer Operasional hanya menerima manifest yang sudah disegel, lalu menentukan kontainer atau curah.</p>
          {siap.map((g) => (
            <form key={g.dest + g.mode} action={buatManifestOtomatis} className="card">
              <input type="hidden" name="tujuan" value={g.dest} /><input type="hidden" name="jalur" value={g.mode} />
              <b>{g.kota} · {MODA[g.mode] ?? g.mode}</b>
              <p className="muted" style={{ margin: "2px 0 8px" }}>Kode kelompok <span className="mono">{g.dest}-{g.mode.slice(0, 1)}</span> · {g.resi} resi · {Number(g.kg).toLocaleString("id-ID")} kg</p>
              {kandidat.some((k) => k.dest === g.kota) && (
                <details style={{ margin: "0 0 8px" }}>
                  <summary className="muted" style={{ cursor: "pointer" }}>Lihat resi di kelompok ini</summary>
                  <ul className="muted" style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                    {kandidat.filter((k) => k.dest === g.kota).map((k) => <li key={k.id}><Link href={`/app/resi/${k.id}`}><span className="mono">{k.resiNo}</span></Link> · {k.receiverName}</li>)}
                  </ul>
                </details>
              )}
              <TombolKonfirmasi judul="Proses manifest?" pesan={`${g.resi} resi (${Number(g.kg).toLocaleString("id-ID")} kg) ke ${g.kota} akan dimasukkan ke satu manifest baru.`} labelYa="Ya, proses manifest" steps={["Membuat kode manifest…", "Memasukkan resi…"]}>Buat manifest dan masukkan semua</TombolKonfirmasi>
            </form>
          ))}
          {lewat.map((g) => (
            <form key={"lewat" + g.dest + g.mode} action={buatManifestOtomatis} className="card">
              <input type="hidden" name="tujuan" value={g.dest} /><input type="hidden" name="jalur" value={g.mode} /><input type="hidden" name="lewatHub" value="1" />
              <b>Lewat {g.kota} · {MODA[g.mode] ?? g.mode}</b>
              <p className="muted" style={{ margin: "2px 0 8px" }}>{g.resi} resi · {Number(g.kg).toLocaleString("id-ID")} kg · tujuan akhir {g.isi}. Pilih ini bila barang singgah dulu di {g.kota}; bila diangkut langsung, pakai kelompok per kota di atas. Resi FCL tidak ikut.</p>
              <TombolKonfirmasi judul={`Buat manifest lewat ${g.kota}?`} pesan={`${g.resi} resi (tujuan akhir ${g.isi}) akan dimasukkan ke manifest menuju ${g.kota}. Tujuan akhir tiap resi tetap tercatat.`} labelYa="Ya, buat manifest" steps={["Membuat kode manifest…", "Memasukkan resi…"]}>Buat manifest lewat {g.kota}</TombolKonfirmasi>
            </form>
          ))}
        </section>
      )}
      {menunggu.length > 0 && <div className="banner"><b>{menunggu.length} manifest menunggu Anda menerima.</b> Buka manifestnya lalu tekan tombol terima.</div>}
      <div className="saring-bar"><SaringDropdown label="Status manifest" nilai={tab} opsi={TABS.map((t) => ({ k: t.k, t: t.t }))} dasar="/app/manifest" nama="s" /></div>
      {r.error && <div className="err">{r.error}</div>}
      <BatasData n={rows.length} batas={300} satuan="manifest" />
      <Daftar p={sp.hal} path="/app/manifest" params={{ s: tab }} kelas="mlist" satuan="manifest" ukuran={10} tanpaSaring items={rows.map((m) => (
          <Link key={m.id} href={`/app/manifest/${m.id}`} className="card mrow lift">
            <Icon name={m.mode === "UDARA" ? "plane" : m.mode === "DARAT" ? "truck" : "ship"} size={22} />
            <span className="mk"><b>{m.code}</b><small>{[m.carrier, m.container].filter(Boolean).join(" · ") || "Pengangkut belum diisi"}</small></span>
            <span className="mr"><span>{m.origin} → {m.dest}</span><small>{m.resi} resi · {m.items} barang{m.eta ? ` · ETA ${tanggal(m.eta)}` : ""}{m.pendingToMe ? " · menunggu Anda" : ""}{m.openCase ? " · ada selisih" : ""}</small></span>
            <span className="ms"><span className={`pill ${m.status === "UNLOADED" ? "done" : ""}`}>{MANIFEST_STATUS_LABEL[m.status] ?? m.status}</span></span>
          </Link>
        ))} />
      <div>
        {!r.error && rows.length === 0 && <div className="card"><Kosong ikon="ship" judul="Belum ada manifest" teks={OWNER_VIEW.includes(role ?? "") ? "Manifest muncul di sini setelah Kasir membuat dan menyegelnya." : bisaBuat ? "Tekan Buat manifest untuk mulai memuat barang ke satu kota tujuan." : "Manifest yang sudah disegel Kasir dan menuju gudang Anda akan muncul di sini."} aksi={bisaBuat ? { href: "/app/manifest/baru", label: "Buat manifest" } : undefined} /></div>}
      </div>
    </main>
  );
}
