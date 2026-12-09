import PengirimLangganan from "@/components/PengirimLangganan";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CAN_CREATE_ORDER } from "@kamil/core";
import { staffRpc, getMe, type Staff } from "@/lib/supabase/server";
import SubmitButton from "@/components/SubmitButton";
import CaraMasukField from "@/components/CaraMasukField";
import ModaField from "@/components/ModaField";
import PelangganField from "@/components/PelangganField";
import WilayahField from "@/components/WilayahField";
import JenisKiriman from "@/components/JenisKiriman";
import MetodeBayar from "@/components/MetodeBayar";
import RincianBarang from "@/components/RincianBarang";
import SuratJalanField from "@/components/SuratJalanField";
import MarketingField from "@/components/MarketingField";
import { randomUUID } from "node:crypto";
import { buatResi } from "../actions";
import BackLink from "@/components/BackLink";
import StatRow from "@/components/StatRow";
import { rupiah } from "@/lib/brand";
import type { KasirData } from "@/components/PeranDashboard";

export const metadata: Metadata = { title: "Buat Resi Baru" };

export default async function Baru({ searchParams }: { searchParams: Promise<{ e?: string; jemput?: string; depo?: string }> }) {
  const { e, jemput, depo } = await searchParams;
  const me = (await getMe()).data;
  if (!me || !CAN_CREATE_ORDER.includes(me.role)) redirect("/app");
  const [tujuanR, pjR, perR, mktR, kasR] = await Promise.all([
    staffRpc<{ id: string; name: string; city: string }[]>("staff_dest_hubs"),
    jemput && /^[0-9a-f-]{36}$/i.test(jemput) ? staffRpc<{ id: string; code: string; name: string; phone: string; address: string; itemDesc: string; status: string; shipmentId: string | null }>("staff_pickup_get", { p_id: jemput }) : Promise.resolve({ data: null }),
    staffRpc<{ id: string; name: string; top: number }[]>("staff_list_customers"),
    staffRpc<{ id: string; nama: string }[]>("marketing_list"),
    me.role === "MITRA_POS" ? staffRpc<KasirData>("kasir_dashboard") : Promise.resolve(null),
  ]);
  const kd = kasR?.data ?? null;
  const tujuan = tujuanR.data ?? [], pj = pjR.data, perusahaan = perR.data ?? [];
  const depoId = depo && /^[0-9a-f-]{36}$/i.test(depo) ? depo : null;
  const dep = depoId ? (await staffRpc<{ items: { id: string; code: string; pengirim: string; hpPengirim: string | null; penerima: string | null; hpPenerima: string | null; tujuan: string | null; barang: string; qty: number; beratKg: number | null; kontainer: string | null; catatan: string | null }[] }>("depo_intake_list")).data?.items.find((x) => x.id === depoId) : null;

  const hariIni = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar" }).format(new Date());
  return (
    <main className="wrap section stack rbpage">
      <BackLink />
      <header className="pghead">
        <div><h1>Buat resi baru</h1><p className="muted">Isi lima bagian di bawah dari atas ke bawah. Tombol Buat resi ada di paling bawah.</p></div>
      </header>
      {kd && <StatRow items={[
        { ikon: "box", n: kd.hariIni.resi, label: "Resi dibuat hari ini" },
        { ikon: "cash", n: rupiah(kd.hariIni.tunai + kd.hariIni.transfer).replace("Rp", ""), label: "Uang masuk hari ini (Rp)" },
        { ikon: "lock", n: kd.belumTutup.jumlah, label: "Pembayaran belum ditutup", href: "/app/kas", warm: kd.belumTutup.jumlah > 0 },
        { ikon: "truck", n: kd.jemputBaru, label: "Pesanan jemput baru", href: "/app/jemput", warm: kd.jemputBaru > 0 || kd.jemputTerlewat > 0 },
      ]} />}
      {pj && <div className="banner"><b>Dari pesanan jemput {pj.code}</b><p style={{ margin: "4px 0 0" }}>Barang sudah dijemput dan tiba di gudang. Resi dibuat sekarang dan langsung tercatat Di gudang asal. Alamat jemput: {pj.address}</p></div>}
      {dep && <div className="banner"><b>Dari catatan depo {dep.code}</b><p style={{ margin: "4px 0 0" }}>{dep.barang} · {dep.qty} koli{dep.beratKg != null ? ` · ± ${dep.beratKg} kg` : ""}. Pengirim: {dep.pengirim}{dep.hpPengirim ? ` (${dep.hpPengirim})` : ""}. Penerima: {dep.penerima ?? "belum diisi"}{dep.hpPenerima ? ` (${dep.hpPenerima})` : ""}{dep.tujuan ? `, tujuan ${dep.tujuan}` : ""}{dep.kontainer ? `, kontainer ${dep.kontainer}` : ""}.{dep.catatan ? ` Catatan: ${dep.catatan}` : ""} Setelah resi dibuat, catatan ini otomatis terhubung.</p></div>}
      {e && <div className="err" role="alert">{e}</div>}
      {tujuan.length === 0 ? <section className="card"><p className="muted" style={{ margin: 0 }}>Belum ada gudang tujuan yang aktif. Hubungi pemilik.</p></section> : (
        <form className="rbform" action={buatResi}>
          <nav className="rbnav" aria-label="Loncat ke bagian">{[["b1", "Rute"], ["b2", "Pengirim"], ["b3", "Penerima"], ["b4", "Barang"], ["b5", "Bayar"]].map(([h, t], i) => <a key={h} href={`#${h}`}><span>{i + 1}</span>{t}</a>)}</nav>
          <input type="hidden" name="ref" value={randomUUID()} />
          {pj && <input type="hidden" name="jemput" value={pj.id} />}
          {dep && <input type="hidden" name="depo" value={dep.id} />}
          {/* Dua kolom seimbang di komputer: kiri Rute + Penerima, kanan Pengirim + Barang + Pembayaran. Di HP urutan tetap 1 sampai 5 (CSS order). */}
          <div className="rbkol">
            <section className="card rbsek" id="b1">
              <h2 className="tbjudul"><span className="tbno">1</span> Rute dan cara masuk</h2>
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
              </div>
              {!pj && <CaraMasukField kotaAsal={me.branchName?.replace(/^Gudang /, "") ?? undefined} />}
              {pj && <p className="hint">Barang masuk lewat pesanan jemput, jadi cara masuk tidak perlu dipilih.</p>}
            </section>

            <section className="card rbsek" id="b3">
              <h2 className="tbjudul"><span className="tbno">3</span> Penerima dan alamat</h2>
              <div className="rbrow r23">
                <div className="rbf">
                  <label className="f" htmlFor="penerima">Nama penerima</label>
                  <input id="penerima" name="penerima" required autoComplete="off" />
                </div>
                <div className="rbf">
                  <label className="f" htmlFor="hp_penerima">Nomor WhatsApp penerima</label>
                  <input id="hp_penerima" name="hp_penerima" inputMode="tel" placeholder="Contoh: 0812 3456 7890" required />
                </div>
              </div>
              <p className="hint">Wajib diisi dan benar. Dipakai kurir dan tim untuk menghubungi penerima.</p>
              <div className="rbf">
                <label className="f" htmlFor="alamat">Alamat lengkap penerima (jalan, nomor, patokan)</label>
                <textarea id="alamat" name="alamat" required minLength={5} />
              </div>
              <WilayahField />
            </section>
          </div>

          <div className="rbkol">
            <section className="card rbsek" id="b2">
              <h2 className="tbjudul"><span className="tbno">2</span> Pengirim</h2>
              <PelangganField perusahaan={perusahaan} />
              <PengirimLangganan nama={pj?.name ?? ""} hp={pj?.phone ?? ""} />
              <p className="hint">Wajib diisi dan benar. Dipakai untuk kabar jemput dan tagihan lewat WhatsApp.</p>
            </section>

            <section className="card rbsek" id="b4">
              <h2 className="tbjudul"><span className="tbno">4</span> Barang</h2>
              <JenisKiriman umum={<>
              <div className="rbf">
                <label className="f" htmlFor="isi">Isi barang</label>
                <input id="isi" name="isi" required minLength={2} maxLength={200} placeholder="Contoh: pakaian, spare part motor, sepeda motor" autoComplete="off" />
              </div>
              <div className="rbrow">
                <div className="rbf">
                  <label className="f" htmlFor="jumlah">Jumlah barang (koli/dus)</label>
                  <input id="jumlah" name="jumlah" type="number" inputMode="numeric" min={1} max={100} defaultValue={1} required />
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
              <p className="hint">Berat dan ukuran bukan tugas Kasir: untuk barang umum, petugas gudang mencatatnya dengan memindai barcode tiap barang. Harga diisi Kasir saat membuat invoice. Data ini ikut terbaca semua petugas yang memproses resi.</p>
            </section>

            <section className="card rbsek" id="b5">
              <h2 className="tbjudul"><span className="tbno">5</span> Jadwal dan pembayaran</h2>
              <div className="rbrow">
                <div className="rbf">
                  <label className="f" htmlFor="tgl_resi">Tanggal resi (kosongkan = hari ini)</label>
                  <input id="tgl_resi" name="tgl_resi" type="date" max={hariIni} />
                  <p className="hint">Isi hanya bila resi ini menyusul atau harus mengikuti tanggal sebelumnya. Tanggal tidak boleh di masa depan.</p>
                </div>
              </div>
              <div className="rbrow">
                <div className="rbf">
                  <label className="f" htmlFor="jadwal">Tanggal jemput (bila dijemput kurir)</label>
                  <input id="jadwal" name="jadwal" type="date" />
                </div>
                <fieldset className="kchips rbf" aria-label="Waktu jemput">
                  <legend className="f">Waktu jemput</legend>
                  <label className="kchip"><input type="radio" name="waktu" value="" defaultChecked /> Bebas</label>
                  <label className="kchip"><input type="radio" name="waktu" value="PAGI" /> Pagi</label>
                  <label className="kchip"><input type="radio" name="waktu" value="SIANG" /> Siang</label>
                  <label className="kchip"><input type="radio" name="waktu" value="SORE" /> Sore</label>
                </fieldset>
              </div>
              <MetodeBayar />
              <SuratJalanField />
              <MarketingField daftar={mktR.data ?? []} />
              <div className="rbf">
                <label className="f" htmlFor="refpel">Nomor referensi pelanggan, misalnya PO (boleh kosong)</label>
                <input id="refpel" name="refpel" maxLength={60} autoComplete="off" />
              </div>
              <p className="hint">Semua isian di atas ikut terbaca petugas gudang, kurir, dan Finance pada resi ini.</p>
            </section>
          </div>

          <div className="tbaksi rbaksi">
            <SubmitButton steps={["Memeriksa data…", "Membuat nomor resi…", "Menyiapkan barang…", "Menyimpan resi…"]}>Buat resi</SubmitButton>
          </div>
        </form>
      )}
    </main>
  );
}
