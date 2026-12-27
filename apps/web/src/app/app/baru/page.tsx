import PengirimLangganan from "@/components/PengirimLangganan";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CAN_CREATE_ORDER } from "@kamil/core";
import { staffRpc, getMe, type Staff } from "@/lib/supabase/server";
import SubmitButton from "@/components/SubmitButton";
import ModaField from "@/components/ModaField";
import SkemaMuatanField from "@/components/SkemaMuatanField";
import TagihanResiField from "@/components/TagihanResiField";
import JenisKapalField from "@/components/JenisKapalField";
import PelangganField from "@/components/PelangganField";
import WilayahField from "@/components/WilayahField";
import JenisKiriman from "@/components/JenisKiriman";
import MetodeBayar from "@/components/MetodeBayar";
import RincianBarang from "@/components/RincianBarang";
import SuratJalanField from "@/components/SuratJalanField";
import SumberPelanggan from "@/components/SumberPelanggan";
import LangkahResi from "@/components/LangkahResi";
import { randomUUID } from "node:crypto";
import { buatResi } from "../actions";
import BackLink from "@/components/BackLink";
import Link from "next/link";
import Daftar from "@/components/Daftar";
import MenuAksi from "@/components/ui/MenuAksi";
import { STATUS_LABEL, type AnyStatus } from "@kamil/core";
import type { KasirData } from "@/components/PeranDashboard";

export const metadata: Metadata = { title: "Buat Resi Baru" };

export default async function Baru({ searchParams }: { searchParams: Promise<{ e?: string; depo?: string; drv?: string; hal?: string }> }) {
  const { e, depo, drv, hal } = await searchParams;
  const me = (await getMe()).data;
  if (!me || !CAN_CREATE_ORDER.includes(me.role)) redirect("/app");
  const [tujuanR, perR, mktR] = await Promise.all([
    staffRpc<{ id: string; name: string; city: string }[]>("staff_dest_hubs"),
    staffRpc<{ id: string; name: string; top: number }[]>("staff_list_customers"),
    staffRpc<{ id: string; nama: string }[]>("marketing_list"),
  ]);
  const tujuan = tujuanR.data ?? [], perusahaan = perR.data ?? [];
  const kasir = me.role === "MITRA_POS";
  const [kd, mf, drq, antri] = kasir ? await Promise.all([
    staffRpc<KasirData>("kasir_dashboard"),
    staffRpc<{ id: string }[]>("manifest_list", { p_status: null, p_limit: 300 }),
    staffRpc<{ counts: Record<string, number> }>("driver_intake_list", { p_status: "BARU" }),
    staffRpc<{ id: string; resiNo: string; status: AnyStatus; dest: string; senderName: string; receiverName: string }[]>("staff_list_shipments", { p_q: null, p_limit: 100 }),
  ]) : [null, null, null, null];
  const ringkas = kasir ? [
    { t: "Tertahan gudang", v: kd?.data?.perluTimbang?.length ?? 0, href: "/app" },
    { t: "Total manifest", v: mf?.data?.length ?? 0, href: "/app/manifest" },
    { t: "Kiriman driver", v: Number(drq?.data?.counts?.BARU ?? 0), href: "/app/dari-driver" },
    { t: "Input hari ini", v: kd?.data?.hariIni?.resi ?? 0, href: "/app/log" },
  ] : [];
  const depoId = depo && /^[0-9a-f-]{36}$/i.test(depo) ? depo : null;
  const dep0 = depoId ? (await staffRpc<{ items: { status?: string; koliResi?: number; alamatPengirim?: string | null; alamatPenerima?: string | null; sumber?: string; id: string; code: string; pengirim: string; hpPengirim: string | null; penerima: string | null; hpPenerima: string | null; tujuan: string | null; barang: string; qty: number; beratKg: number | null; kontainer: string | null; catatan: string | null; kodePt: string | null; berbahaya: boolean; volumeM3: number | null; beratKontainer: number | null }[] }>("depo_intake_list")).data?.items.find((x) => x.id === depoId) : null;
  const dep = dep0 && dep0.status !== "BATAL" ? dep0 : null; const depBatal = dep0?.status === "BATAL";

  const drvId = drv && /^[0-9a-f-]{36}$/i.test(drv) ? drv : null;
  const dr = drvId ? (await staffRpc<{ items: { id: string; code: string; pengirim: string; hp: string | null; alamat: string | null; catatan: string | null; foto: string; penerima?: string | null; hpPenerima?: string | null; alamatPenerima?: string | null }[] }>("driver_intake_list", { p_status: "BARU", p_id: drvId })).data?.items?.[0] ?? null : null;
  const hariIni = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar" }).format(new Date());
  return (
    <main className="wrap section stack rbpage">
      <BackLink />
      <header className="pghead">
        <div><h1>Buat resi baru</h1><p className="muted">Catat resi setelah barangnya ada, di depo atau di gudang. Ikuti tiga langkah; tombol Buat resi muncul di langkah 3.</p></div>
      </header>
      {depBatal && <div className="err" role="alert">Pesanan ini sudah dibatalkan, jadi resi baru tidak akan ditautkan ke pesanan itu.</div>}
      {dep && (dep.koliResi ?? 0) >= dep.qty && <div className="err" role="alert">Pesanan {dep.code} sudah punya resi untuk {dep.koliResi} dari {dep.qty} koli. Lanjutkan hanya bila ini penerima atau tujuan lain; bila tidak, ini bisa menjadi resi ganda.</div>}
      {dep && <div className="banner"><b>Dari {dep.sumber === "SALES" ? "pesanan Sales" : "catatan depo"} {dep.code}</b><p style={{ margin: "4px 0 0" }}>{dep.barang} · {dep.qty} koli{dep.beratKg != null ? ` · ± ${dep.beratKg} kg` : ""}. {dep.alamatPengirim ? `Alamat pengirim: ${dep.alamatPengirim}. ` : ""}{dep.alamatPenerima ? `Alamat penerima: ${dep.alamatPenerima}. ` : ""}Pengirim: {dep.pengirim}{dep.hpPengirim ? ` (${dep.hpPengirim})` : ""}. Penerima: {dep.penerima ?? "belum diisi"}{dep.hpPenerima ? ` (${dep.hpPenerima})` : ""}{dep.tujuan ? `, tujuan ${dep.tujuan}` : ""}{dep.kontainer ? `, kontainer ${dep.kontainer}` : ""}{dep.kodePt ? `, PT ${dep.kodePt}` : ""}{dep.volumeM3 != null ? `, volume ${dep.volumeM3} m³` : ""}{dep.beratKontainer != null ? `, berat kontainer ${dep.beratKontainer} kg` : ""}{dep.berbahaya ? ", BARANG BERBAHAYA" : ""}.{dep.catatan ? ` Catatan: ${dep.catatan}` : ""} Setelah resi dibuat, catatan ini otomatis terhubung.</p></div>}
      {ringkas.length > 0 && (
        <section className="grid2x2" aria-label="Ringkasan kerja Kasir" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {ringkas.map((k) => (
            <Link key={k.t} href={k.href} className="card lift" style={{ display: "grid", gap: 2, padding: 12, minWidth: 0 }}>
              <small className="muted">{k.t}</small><b className="mono" style={{ fontSize: 26, lineHeight: 1.1 }}>{k.v}</b>
            </Link>))}
        </section>)}
      {dr && (
        <div className="banner"><b>Dari catatan driver {dr.code}</b>
          <p style={{ margin: "4px 0 0" }}>Pengirim: {dr.pengirim}{dr.hp ? ` (${dr.hp})` : ""}.{dr.penerima ? ` Penerima: ${dr.penerima}${dr.hpPenerima ? ` (${dr.hpPenerima})` : ""}.` : ""}{dr.alamat ? ` Alamat jemput: ${dr.alamat}.` : ""}{dr.catatan ? ` Catatan: ${dr.catatan}` : ""} Lengkapi berat, ukuran, tarif, dan rute di bawah.</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={dr.foto} alt="Foto barang dari driver" style={{ maxWidth: 220, maxHeight: 160, objectFit: "cover", borderRadius: 10, marginTop: 6 }} />
        </div>)}
      {e && <div className="err" role="alert">{e}</div>}
      {tujuan.length === 0 ? <section className="card"><p className="muted" style={{ margin: 0 }}>Belum ada gudang tujuan yang aktif. Hubungi pemilik.</p></section> : (
        <form className="rbform" action={buatResi}>
          <input type="hidden" name="ref" value={randomUUID()} />
          <input type="hidden" name="masuk" value="DROPOFF" />
          {dep && <input type="hidden" name="depo" value={dep.id} />}
          {dr && <input type="hidden" name="drv" value={dr.id} />}
          {/* Dua kolom seimbang di komputer: kiri Rute + Penerima, kanan Pengirim + Barang + Pembayaran. Di HP urutan tetap 1 sampai 5 (CSS order). */}
          <LangkahResi aksi={<SubmitButton steps={["Memeriksa data…", "Membuat nomor resi…", "Menyiapkan barang…", "Menyimpan resi…"]}>Buat resi</SubmitButton>}>
            <section className="rbsek rbblok" id="b1">
              <h2 className="tbjudul">Rute dan cara masuk</h2>
              <div className="rbrow r32">
                <div className="rbf">
                  <label className="f" htmlFor="tujuan">Gudang tujuan</label>
                  <select id="tujuan" name="tujuan" required defaultValue="" data-cari>
                    <option value="" disabled>Pilih gudang tujuan</option>
                    {tujuan.map((t) => <option key={t.id} value={t.id}>{t.city} · {t.name}</option>)}
                  </select>
                </div>
                <div className="rbf">
                  <label className="f" htmlFor="moda">Lewat apa?</label>
                  <ModaField />
                </div>
                <JenisKapalField />
              </div>
              <label className="rbcek"><input type="checkbox" name="fcl" value="1" /> FCL (satu kontainer penuh): kirim langsung ke tujuan, tidak lewat hub</label>
              <SkemaMuatanField kodePt={dep?.kodePt ?? ""} berbahaya={dep?.berbahaya ?? false} />
            </section>
            <section className="rbsek rbblok" id="b2">
              <h2 className="tbjudul">Pengirim</h2>
              <PelangganField perusahaan={perusahaan} />
              <PengirimLangganan nama={dr?.pengirim ?? ""} hp={dr?.hp ?? ""} />
              <p className="hint">Wajib diisi dan benar. Dipakai untuk kabar pengiriman dan tagihan lewat WhatsApp.</p>
            </section>
            <section className="rbsek rbblok" id="b3">
              <h2 className="tbjudul">Penerima dan alamat</h2>
              <div className="rbrow r23">
                <div className="rbf">
                  <label className="f" htmlFor="penerima">Nama penerima</label>
                  <input id="penerima" name="penerima" required autoComplete="off" defaultValue={dr?.penerima ?? ""} />
                </div>
                <div className="rbf">
                  <label className="f" htmlFor="hp_penerima">Nomor WhatsApp penerima</label>
                  <input id="hp_penerima" name="hp_penerima" inputMode="tel" placeholder="Contoh: 0812 3456 7890" required defaultValue={dr?.hpPenerima ?? ""} />
                </div>
              </div>
              <p className="hint">Wajib diisi dan benar. Dipakai driver dan tim untuk menghubungi penerima.</p>
              <div className="rbf">
                <label className="f" htmlFor="alamat">Alamat lengkap penerima (jalan, nomor, patokan)</label>
                <textarea id="alamat" name="alamat" required minLength={5} defaultValue={dr?.alamatPenerima ?? ""} />
              </div>
              <WilayahField />
            </section>
            <section className="rbsek rbblok" id="b4">
              <h2 className="tbjudul">Barang</h2>
              <JenisKiriman umum={<>
              <div className="rbf">
                <label className="f" htmlFor="isi">Isi barang</label>
                <input id="isi" name="isi" required minLength={2} maxLength={200} placeholder="Contoh: pakaian, spare part motor, sepeda motor" autoComplete="off" />
              </div>
              <div className="rbrow">
                <div className="rbf">
                  <label className="f" htmlFor="jumlah">Jumlah barang (koli/dus)</label>
                  <input id="jumlah" name="jumlah" type="number" inputMode="numeric" min={1} max={1000} defaultValue={1} required />
                </div>
                <div className="rbf">
                  <label className="f" htmlFor="kemasan">Jenis kemasan (boleh kosong)</label>
                  <select id="kemasan" name="kemasan" defaultValue="">
                    <option value="">Pilih kemasan</option><option>Kardus</option><option>Karung</option><option>Peti kayu</option><option>Palet</option><option>Plastik</option><option>Tanpa kemasan</option><option>Lainnya</option>
                  </select>
                </div>
              </div>
              <RincianBarang />
              <label className="rbcek"><input type="checkbox" name="rapuh" /> Barang mudah pecah atau rapuh</label>
              </>} />
              <div className="rbf">
                <label className="f" htmlFor="nilai">Nilai barang, Rp (boleh kosong)</label>
                <input id="nilai" name="nilai" inputMode="numeric" placeholder="Contoh: 1500000" />
              </div>
              <fieldset className="rbf rincian" aria-label="Ketentuan layanan pelanggan">
                <legend className="f">Penawaran packing kayu dan asuransi (wajib)</legend>
                <p className="hint" style={{ margin: 0 }}>Tawarkan keduanya ke pelanggan, lalu catat jawabannya. Pilihan ini tercetak di POD yang ditandatangani penerima, jadi dasar bila barang bermasalah.</p>
                <div className="kchips" role="radiogroup" aria-label="Packing kayu">
                  <span className="f">Packing kayu</span>
                  <label className="kchip"><input type="radio" name="packing" value="YA" required /> Pakai packing kayu</label>
                  <label className="kchip"><input type="radio" name="packing" value="TOLAK" /> Pelanggan menolak</label>
                  <label className="kchip"><input type="radio" name="packing" value="TIDAK_PERLU" /> Tidak perlu</label>
                </div>
                <details className="rbopsi">
                  <summary>Tambahan packing kayu (opsional)</summary>
                  <div className="rbrow">
                    <div className="rbf"><label className="f" htmlFor="pk_jenis">Jenis packing</label>
                      <select id="pk_jenis" name="packing_jenis" defaultValue=""><option value="">Pilih jenis (boleh kosong)</option><option>Peti kayu penuh</option><option>Kerangka kayu (crate)</option><option>Palet kayu</option><option>Kayu dan bubble wrap</option><option>Sudut dan sisi saja</option><option>Lainnya</option></select></div>
                    <div className="rbf"><label className="f" htmlFor="pk_biaya">Biaya packing, Rp</label><input id="pk_biaya" name="packing_biaya" inputMode="numeric" placeholder="Masuk ke Biaya lain-lain" /></div>
                  </div>
                  <div className="rbf"><label className="f" htmlFor="pk_ket">Keterangan tambahan</label><input id="pk_ket" name="packing_ket" maxLength={120} placeholder="Contoh: ukuran peti 120x80x60, barang pecah belah" /></div>
                  <p className="hint" style={{ margin: 0 }}>Hanya dipakai bila pelanggan memilih Pakai packing kayu. Biayanya otomatis ikut ke tagihan, dan keterangannya ikut tercatat di catatan kondisi barang.</p>
                </details>
                <div className="kchips" role="radiogroup" aria-label="Asuransi">
                  <span className="f">Asuransi</span>
                  <label className="kchip"><input type="radio" name="asuransi" value="ya" required /> Pakai asuransi</label>
                  <label className="kchip"><input type="radio" name="asuransi" value="tidak" /> Pelanggan menolak</label>
                </div>
                <p className="hint" style={{ margin: 0 }}>Bila memakai asuransi, isi Nilai barang di atas dan catat biayanya di Biaya lain-lain.</p>
                <label className="rbcek"><input type="checkbox" name="setuju" required /> Pelanggan sudah diberi tahu ketentuan pengiriman (packing kayu, asuransi, batas tanggung jawab) dan menyetujui pilihannya.</label>
              </fieldset>
              <fieldset className="rbf rincian" aria-label="Biaya lain-lain">
                <legend className="f">Biaya lain-lain (boleh kosong)</legend>
                <p className="hint" style={{ margin: 0 }}>Misalnya packing kayu, buruh bongkar, asuransi, atau penerusan daerah. Terhitung ke tagihan pelanggan lewat invoice Finance Pusat.</p>
                {[0, 1, 2].map((i) => (
                  <div className="rbrow rincian-baris" key={i}>
                    <input name="bl_ket" maxLength={80} placeholder={i === 0 ? "Keterangan, mis. Packing kayu" : "Keterangan"} aria-label={`Keterangan biaya lain ${i + 1}`} />
                    <input name="bl_jml" inputMode="numeric" placeholder="Rp" aria-label={`Jumlah biaya lain ${i + 1} (Rp)`} />
                  </div>
                ))}
              </fieldset>
              <div className="rbf">
                <label className="f" htmlFor="catatan">Catatan kondisi barang (boleh kosong)</label>
                <input id="catatan" name="catatan" placeholder="Contoh: dus sedikit penyok" />
              </div>
              <p className="hint"><b>Berat dan harga boleh dikosongkan.</b> Harga sebenarnya ditentukan setelah ukuran dan berat diketahui di gudang; belum tahu ukurannya, tidak perlu diisi sekarang. Berat dan ukuran bukan tugas Kasir: untuk barang umum, petugas gudang mencatatnya dengan memindai barcode tiap barang. Harga diisi Kasir saat membuat invoice. Data ini ikut terbaca semua petugas yang memproses resi.</p>
            </section>
            <section className="rbsek rbblok" id="b5">
              <h2 className="tbjudul">Jadwal dan pembayaran</h2>
              <div className="rbrow">
                <div className="rbf">
                  <label className="f" htmlFor="tgl_resi">Tanggal resi (kosongkan = hari ini)</label>
                  <input id="tgl_resi" name="tgl_resi" type="date" max={hariIni} />
                  <p className="hint">Isi hanya bila resi ini menyusul atau harus mengikuti tanggal sebelumnya. Tanggal tidak boleh di masa depan.</p>
                </div>
              </div>
              <TagihanResiField />
              <MetodeBayar />
              <SuratJalanField />
              <SumberPelanggan daftar={mktR.data ?? []} />
              <div className="rbf">
                <label className="f" htmlFor="refpel">Nomor referensi pelanggan, misalnya PO (boleh kosong)</label>
                <input id="refpel" name="refpel" maxLength={60} autoComplete="off" />
              </div>
              <p className="hint">Semua isian di atas ikut terbaca petugas gudang, driver, dan Finance pada resi ini.</p>
            </section>
          </LangkahResi>
        </form>
      )}
      {kasir && (
        <section className="stack" aria-label="Antrean gudang dan stok resi">
          <h2 style={{ margin: "8px 0 0" }}>Antrean gudang dan stok resi</h2>
          <form action="/app/cari" role="search" className="card searchcard"><input name="q" placeholder="Cari resi, nama, atau nomor HP" aria-label="Cari resi" autoComplete="off" /><button className="btn sm">Cari</button></form>
          <Daftar p={hal} path="/app/baru" satuan="resi" kelas="stack" tanpaCari items={(antri?.data ?? []).map((r) => (
            <div key={r.id} className="card lift barisbalon" style={{ flexWrap: "wrap" }}>
              <Link href={`/app/resi/${r.id}`} className="isi" style={{ display: "flex", gap: 8, justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", color: "inherit", textDecoration: "none" }}>
                <span style={{ minWidth: 0 }}><b className="mono">{r.resiNo}</b><br /><small className="muted">{r.senderName} → {r.receiverName} · {r.dest}</small></span>
                <span className="pill">{STATUS_LABEL[r.status] ?? r.status}</span>
              </Link>
              <MenuAksi judul={`Resi ${r.resiNo}`} label={`Aksi untuk resi ${r.resiNo}`}
                ringkas={[["Pengirim", r.senderName], ["Penerima", r.receiverName], ["Tujuan", r.dest], ["Status", STATUS_LABEL[r.status] ?? r.status]]}
                aksi={[
                  { t: "Lihat detail", d: "Buka resi lengkap", ikon: "eye", href: `/app/resi/${r.id}` },
                  { t: "Ubah data", d: "Perbaiki data resi di halaman resi", ikon: "sliders", href: `/app/resi/${r.id}` },
                  { t: "Cetak label", d: "Label dan lembar resi", ikon: "print", href: `/app/resi/${r.id}/cetak` },
                  { t: "Batalkan resi", d: "Wajib alasan dan konfirmasi di halaman resi", ikon: "alert", href: `/app/resi/${r.id}`, bahaya: true },
                ]} />
            </div>))} />
          <Link className="btn ghost" href="/app/cetak-gabungan">Cetak label beberapa resi sekaligus</Link>
          <small className="muted">Buka resi untuk mengubah data atau membatalkannya. Hapus permanen hanya oleh Super Admin.</small>
        </section>)}
    </main>
  );
}
