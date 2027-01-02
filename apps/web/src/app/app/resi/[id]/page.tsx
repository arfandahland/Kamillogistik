import { teksJatuhTempo } from "@/lib/tagih";
import Link from "next/link";
import { CAN_PRINT_LABEL, chatLink, isProblem, KEMASAN_LABEL, KONDISI_LABEL, STAGE_LABEL, type Inspection, MASUK_LABEL, MODA_LABEL, nextAction, normalizePhone, telLink, OWNER_ROLE, ROLE_LABEL, SEES_MONEY, statusLabel, type Actor, type AnyStatus } from "@kamil/core";
import { staffRpc, getMe } from "@/lib/supabase/server";
import { penerimaDisarankan } from "@/lib/penerimaSerah";
import { rupiah, tanggalWaktu } from "@/lib/brand";
import { SITE_URL } from "@/lib/site";
import SubmitButton from "@/components/SubmitButton";
import { ubahTimbangKoli } from "@/app/app/revisi/actions";
import MenuAksi from "@/components/ui/MenuAksi";
import Icon from "@/components/Icon";
import ResiStepper from "@/components/ResiStepper";
import KodeResi from "@/components/KodeResi";
import PodForm from "@/components/PodForm";
import KondisiForm from "@/components/KondisiForm";
import KendalaPanel from "@/components/KendalaPanel";
import InvoiceForm from "@/components/InvoiceForm";
import { perluTopeng, topengHp } from "@/lib/topeng";
import { labelSkema, labelMuatan, labelKontainer, komponenHarga } from "@/lib/logistik";
import Ringkas from "@/components/Ringkas";
import RevisiPanel from "@/components/RevisiPanel";
import KoreksiKoliPanel from "@/components/KoreksiKoliPanel";
import UbahCepat from "@/components/UbahCepat";
import LipatHP from "@/components/LipatHP";
import TutupResiPanel from "@/components/TutupResiPanel";
import TeruskanPanel from "@/components/TeruskanPanel";
import { LABEL_PACKING } from "@/lib/ketentuan";
import { catatTerima, lanjut, periksa, serahkan, terima } from "../../actions";
import { simpanKetentuan, simpanTagihanKasir, simpanTagihanUnit } from "../../actions";
import FotoBarangKartu from "@/components/FotoBarangKartu";
import TombolKonfirmasi from "@/components/ui/Konfirmasi";
import { kasirCatatBayar, lepasBarang } from "../../bayar-tujuan/actions";
import BackLink from "@/components/BackLink";

type Detail = {
  id: string; resiNo: string; status: AnyStatus; next: string | null;
  inspections: Inspection[]; pickupType: "PICKUP" | "DROPOFF"; pickupAddress: string | null; mode: "LAUT" | "DARAT" | "UDARA"; segment: string; finalDest?: { id: string; name: string; city: string } | null; companyBasis?: "KG" | "M3" | null; company: string | null; manifest: { id: string; code: string; status: string } | null;
  origin: { code: string; city: string; name: string }; dest: { code: string; city: string; name: string };
  senderName: string; senderPhone: string | null; receiverName: string; receiverPhone: string | null; receiverAddress: string | null; area?: { province: string; regency: string; district: string; village: string; code: string } | null; vehicle?: Record<string, string> | null;
  holder: { id: string; name: string } | null; iAmHolder: boolean;
  items: { barcode: string; weightKg: number | null; lCm: number | null; wCm: number | null; hCm: number | null; note: string | null }[];
  events: { status: AnyStatus; at: string; location: string | null; by: string | null }[];
  handovers: { id: string; state: string; fromName: string; toName: string; toMe: boolean; at: string }[];
  legs?: { seq: number; from: string; to: string; mode: string; note: string | null; at: string }[];
  at?: string | null;
  details?: { contents: string | null; declaredValue: number | null; estWeightKg: number | null; packaging: string | null; fragile: boolean; extra?: { jenisBarang?: string; kodePt?: string; berbahaya?: boolean; skema?: string; muatan?: string; kontainer?: string; suratJalanKembali?: boolean; rincian?: { nama: string; qty: number }[]; jadwalJemput?: string; waktuJemput?: string; asuransi?: boolean; packingKayu?: string; ketentuanVer?: number; ketentuanSetuju?: boolean; caraBayar?: string; refPelanggan?: string; biayaLain?: { ket: string; jumlah: number }[]; tagihanKasir?: { terbesarKg?: number; aktualKg?: number; volumeKg?: number; dasar?: string; satuan?: string; tarif?: number; ppnAktif?: boolean; lines?: { label: string; amount: number }[]; total?: number } } } | null;
  closed?: { at: string; byName: string | null; note: string | null; proofUrl: string | null; senderPhone: string | null } | null;
  invoice: { invoiceNo: string; total: number; status: string; dueDate: string | null; billingRule?: string | null; tempoDays?: number | null; hardcopyAt?: string | null; calc: any } | null;
};

type PayInfo = { gerbang: boolean; tidakPerlu: string | null; sudahBayar: boolean; konfirmasi: { metode: string; jumlah: number | null; at: string; oleh: string | null; catatan: string | null } | null; loket: { metode: string; jumlah: number; referensi: string | null; at: string; oleh: string | null; jenis: string }[] | null; darurat?: { at: string; alasan: string; oleh: string | null } | null };
const METODE_BAYAR: Record<string, string> = { TUNAI: "Tunai", TRANSFER: "Transfer", SUDAH_DI_ASAL: "Sudah dibayar di asal" };

type Pod = { source?: string; receiverName: string; photo: string; signature: string; signedAt: string; lat: number | null; lng: number | null; by: string | null; condition?: string | null; conditionNote?: string | null; paperSigned?: boolean };

export default async function ResiDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ e?: string; ok?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const [me, d] = await Promise.all([getMe(), staffRpc<Detail>("staff_get_shipment", { p_id: id })]);
  if (d.error || !d.data || !me.data) {
    return <main className="wrap section stack"><BackLink href="/app" /><div className="err">{d.error ?? "Resi tidak ditemukan."}</div></main>;
  }
  const s = d.data;
  const role = me.data.role as Actor;
  const geraiTimbang = role === "MITRA_POS" ? !!(await staffRpc<boolean>("gerai_timbang_sendiri")).data : false;
  const invId = s.invoice && SEES_MONEY.includes(role) ? (await staffRpc<{ id: string }[]>("staff_list_invoices", { p_q: s.resiNo, p_limit: 1 })).data?.[0]?.id : undefined;
  const uangRole = ["MITRA_POS", "FINANCE_CABANG", "FINANCE", "SUPER_ADMIN", "OWNER", "HUB_MANAGER", "DRIVER", "CS_SALES", "DEPO"].includes(role as string);
  const minKg = ["FINANCE", "MITRA_POS", "SUPER_ADMIN"].includes(role as string) ? (await staffRpc<number>("resi_berat_min", { p_id: id })).data ?? 50 : 50;
  const bayar = uangRole ? (await staffRpc<PayInfo>("shipment_pay_info", { p_id: id })).data : null;
  const klaimResi = ["MITRA_POS", "FINANCE", "SUPER_ADMIN", "OWNER", "CS_SALES"].includes(role as string) ? (await staffRpc<{ kode: string; jenis: string; status: string; at: string }[]>("shipment_claims", { p_id: id })).data ?? [] : [];
  const mktNama = (await staffRpc<Record<string, string>>("marketing_nama_resi", { p_ids: [id] })).data?.[id] ?? null;
  // Jejak pindai (siapa, gudang mana, seberapa jauh HP dari gudang) untuk menelusuri barang.
  const pindai = ["SUPER_ADMIN", "OWNER", "HUB_MANAGER", "KEPALA_OPS"].includes(role as string) ? (await staffRpc<{ at: string; nama: string; kota: string | null; jarakM: number | null; lat: number | null; lng: number | null }[]>("pindai_riwayat", { p_id: id })).data ?? [] : [];
  const pod = s.status === "DELIVERED" ? (await staffRpc<Pod>("get_pod", { p_id: id })).data : null;
  const viewOnly = (role as string) === "OWNER" || role === OWNER_ROLE || (role as string) === "MV" || (role as string) === "MV_MASTER"; // Pemilik hanya memantau (Super Admin mengoreksi lewat konsol)
  const here = me.data.branchName ?? null;
  // Langkah hanya muncul bagi petugas cabang tempat resi SEDANG berada (atau pemegang barang). Sopir kontainer bekerja lewat manifest.
  const atMine = !viewOnly && (role === "CONTAINER_DRIVER" || s.iAmHolder || (here !== null && here === (s.at ?? s.origin.name)));
  const isOrigin = here !== null && here === s.origin.name;
  const unitResi = !!s.vehicle || s.details?.extra?.jenisBarang === "UNIT"; // kendaraan, alat berat, dan barang besar ditagih per unit: tanpa kartu tagihan berbasis berat
  const action = atMine ? nextAction(role, s.status, s.pickupType) : null;
  const pendingToMe = viewOnly ? undefined : s.handovers.find((h) => h.state === "PENDING_ACK" && h.toMe);
  const pending = s.handovers.find((h) => h.state === "PENDING_ACK");
  const directory = !viewOnly && s.iAmHolder && !pending ? (await staffRpc<{ id: string; name: string; role: string; branchName: string | null }[]>("staff_directory")).data ?? [] : [];
  const saran = directory.length ? penerimaDisarankan(s.status, { id: me.data?.userId }, directory, s.origin.city, s.dest.city) : null;

  return (
    <main className="wrap section stack detail">
      <BackLink href={viewOnly ? "/app/semua" : "/app"} ke={viewOnly ? "semua resi" : "beranda"} />
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {sp.e && <div className="err" role="alert">{sp.e}</div>}

      <div className="dcols">
        <div className="dkol">
        <div className="card">
          <span className="muted">Nomor resi</span>
          <h1 className="resicode">{s.resiNo}</h1>
          <p><span className={`pill ${s.status === "DELIVERED" ? "done" : ""}`}>{statusLabel(s.status, s.mode)}</span>{" "}
            <span className="muted">{s.origin.city} → {s.dest.city}</span></p>
          <p className="chipsrow">
            <span className="tag moda"><Icon name={s.mode === "UDARA" ? "plane" : s.mode === "DARAT" ? "truck" : "ship"} size={14} /> {MODA_LABEL[s.mode]}</span>
            <span className="tag"><Icon name={s.pickupType === "PICKUP" ? "truck" : "home"} size={14} /> {MASUK_LABEL[s.pickupType]}</span>
            {s.segment === "B2B" && <span className="tag corp"><Icon name="building" size={14} /> {s.company ?? "Korporat"}</span>}
          </p>
          <KodeResi kode={s.resiNo} kota={{ [s.origin.code]: s.origin.city, [s.dest.code]: s.dest.city }} />
          <ResiStepper status={s.status} masuk={s.pickupType} mode={s.mode} />
          <dl className="kv">
            {s.receiverAddress && (<><dt>Alamat</dt><dd>{perluTopeng(role) ? "Disembunyikan (jalan dan nomor rumah), lihat wilayah tujuan di bawah" : s.receiverAddress}</dd></>)}
            {s.area && (<><dt>Wilayah tujuan</dt><dd>{s.area.village}, {s.area.district}, {s.area.regency}, {s.area.province}</dd></>)}
            {s.vehicle && (<><dt>{s.vehicle.kategori === "ALAT_BERAT" ? "Alat berat" : "Kendaraan"}</dt><dd>{[s.vehicle.jenis, s.vehicle.merek, s.vehicle.nopol].filter(Boolean).join(" · ")}{s.vehicle.stnk ? ` · STNK: ${s.vehicle.stnk}` : ""}{s.vehicle.bpkb ? ` · BPKB: ${s.vehicle.bpkb}` : ""}</dd></>)}
            {s.pickupType === "PICKUP" && s.pickupAddress && (<><dt>Alamat jemput</dt><dd>{s.pickupAddress}</dd></>)}
            {mktNama && (<><dt>Marketing</dt><dd>{mktNama}</dd></>)}
            <dt>Barang dipegang</dt><dd>{s.iAmHolder ? "Anda" : s.holder?.name ?? (s.pickupType === "PICKUP" ? "Belum ada (menunggu dijemput)" : "Belum ada (menunggu diantar pelanggan)")}</dd>
          </dl>
          <div className="followup" aria-label="Hubungi pelanggan">
            {([["Pengirim", s.senderName, s.senderPhone, "pengirim"], ["Penerima", s.receiverName, s.receiverPhone, "penerima"]] as const).map(([peran, nama, hp, kind]) => {
              const n = hp ? normalizePhone(hp) : null;
              if (perluTopeng(role)) return <div key={peran} className="fu"><span><b>{peran}</b><small>{nama} · {topengHp(hp)} (nomor disembunyikan untuk peran Anda)</small></span></div>;
              if (!n || !n.ok) return <div key={peran} className="fu none"><b>{peran}</b><small>Nomor HP belum ada atau tidak valid. Minta kasir melengkapi.</small></div>;
              const pesan = `Halo ${nama}, kami dari Kamil Logistik. Kabar paket ${s.resiNo} (${s.origin.city} → ${s.dest.city}): ${statusLabel(s.status, s.mode)}. ${kind === "penerima" && s.status === "OUT_FOR_DELIVERY" ? "Driver kami sedang menuju alamat Anda, mohon siap menerima. " : ""}Pantau di ${SITE_URL}/lacak/${s.resiNo}`;
              return (
                <div key={peran} className="fu"><span><b>{peran}</b><small>{nama} · {n.display}</small></span>
                  <a className="btn sm wabtn" href={chatLink(n.wa, pesan)} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={18} /> Chat</a>
                  <a className="btn sm ghost" href={telLink(n.wa)} aria-label={`Telepon ${peran.toLowerCase()}`}><Icon name="phone" size={18} /> Telepon</a>
                </div>
              );
            })}
          </div>
          {CAN_PRINT_LABEL.includes(role) && (isOrigin || (here !== null && here === s.at)) && (
          <div className="resiact">
            <Link className="btn" href={`/app/resi/${s.id}/cetak`}><Icon name="print" size={20} /> Cetak label</Link>
            <MenuAksi judul={`Aksi untuk ${s.resiNo}`} aksi={[
              { t: "Cetak ulang label", d: "Buka halaman cetak label", ikon: "print", href: `/app/resi/${s.id}/cetak` },
              ...(role === "MITRA_POS" || (role as string) === "SUPER_ADMIN" ? [{ t: "Cetak POD", d: "Surat serah terima", ikon: "file", href: `/app/resi/${s.id}/pod` }] : []),
              ...(role === "MITRA_POS" || (role as string) === "SUPER_ADMIN" ? [{ t: "Bukti Serah Terima", d: "Lunas, metode bayar, cap", ikon: "file", href: `/app/resi/${s.id}/serah-terima` }] : []),
              { t: "Salin nomor resi", d: s.resiNo, salin: s.resiNo },
              { t: "Bagikan lacak ke WhatsApp", d: "Hanya nomor resi dan tautan lacak", wa: `Resi Kamil Logistik Express ${s.resiNo}. Lacak posisi barang: https://kamillogistik.com/lacak/${s.resiNo}` },
            ]} />
          </div>
          )}
          {(role === "MITRA_POS" && isOrigin || (role as string) === "SUPER_ADMIN") && s.status !== "CANCELLED" && (
          <div className="resiact">
            <Link className="btn ghost" href={`/app/resi/${s.id}/pod`}><Icon name="print" size={20} /> Cetak POD (surat serah terima)</Link>
            <Link className="btn" href={`/app/resi/${s.id}/serah-terima`}><Icon name="file" size={20} /> Bukti Serah Terima Barang</Link>
          </div>
          )}
        </div>

        {pendingToMe && (
          <form action={terima} className="card banner">
            <b>{pendingToMe.fromName} menyerahkan barang ini kepada Anda.</b>
            <p className="muted" style={{ margin: "6px 0 10px" }}>Periksa barangnya dulu, baru tekan tombol di bawah.</p>
            <input type="hidden" name="id" value={s.id} /><input type="hidden" name="hid" value={pendingToMe.id} />
            <SubmitButton className="btn green" steps={["Memeriksa serah terima…", "Memindahkan tanggung jawab…", "Mencatat riwayat…"]}>Ya, barang sudah saya terima</SubmitButton>
          </form>
        )}

        {action?.kind === "advance" && (action.to === "PICKED_UP" || action.to === "AT_ORIGIN_HUB") && (s.status === "CREATED" || s.iAmHolder || role === "SUPER_ADMIN" || role === "HUB_MANAGER") && role !== "SUPER_ADMIN" && (
          <KondisiForm id={s.id} stage={action.to === "PICKED_UP" ? "PICKUP" : "ORIGIN_HUB"} to={action.to} done={action.done} action={periksa} pieces={s.items.length}
            title={action.to === "PICKED_UP" ? "Periksa dan foto barang" : "Periksa barang yang diterima"}
            hint={action.to === "PICKED_UP" ? "Sebelum dibawa, foto barangnya dan catat kondisinya. Ini melindungi Anda dan pelanggan kalau ada sengketa." : "Cocokkan jumlah dengan resi, foto barangnya, dan catat kondisinya sebelum ditimbang."}
            button={action.label} />
        )}
        {action?.kind === "advance" && !((action.to === "PICKED_UP" || action.to === "AT_ORIGIN_HUB") && role !== "SUPER_ADMIN") && (
          s.status === "CREATED" || s.iAmHolder || role === "SUPER_ADMIN" || role === "HUB_MANAGER" ? (
            <form action={lanjut} className="card">
              <h2>Langkah berikutnya</h2>
              <input type="hidden" name="id" value={s.id} /><input type="hidden" name="to" value={action.to} /><input type="hidden" name="done" value={action.done} />
              <SubmitButton steps={["Menyimpan langkah…", "Memperbarui status…", "Mencatat riwayat…"]}>{action.label}</SubmitButton>
            </form>
          ) : (
            <div className="card"><h2>Langkah berikutnya</h2>
              <p className="muted" style={{ margin: 0 }}>Barang belum diserahkan kepada Anda. Minta {s.holder?.name ?? "pemegang barang"} menyerahkannya lewat aplikasi ini, lalu Anda tekan terima.</p></div>
          )
        )}

        {atMine && ["AT_ORIGIN_HUB", "SORTED_INVOICED"].includes(s.status) && !s.manifest && (role === "HUB_MANAGER" || geraiTimbang) && (() => {
          const sudah = s.items.filter((x) => x.weightKg != null).length;
          const belum = s.items.find((x) => x.weightKg == null) ?? s.items[0];
          return (
            <div className="card">
              <h2>{s.status === "SORTED_INVOICED" ? "Perbaiki data timbang" : "Timbang barang"}</h2>
              <p className="muted" style={{ marginTop: 0 }}>{sudah} dari {s.items.length} barang sudah ditimbang. Pindai barcode tiap barang, isi berat dan ukurannya. Resi otomatis Sudah ditimbang bila semua barang tercatat.</p>
              {(role === "HUB_MANAGER" || geraiTimbang) && belum
                ? <Link className="btn" href={`/app/timbang?kode=${encodeURIComponent(belum.barcode)}`}><Icon name="scan" size={20} /> {sudah === 0 ? "Mulai menimbang" : s.status === "SORTED_INVOICED" ? "Perbaiki data timbang" : "Lanjut menimbang"}</Link>
                : <p className="hint" style={{ margin: 0 }}>Penimbangan dilakukan Kepala gudang dengan memindai barcode barang.</p>}
            </div>
          );
        })()}


        {(role as string) === "MITRA_POS" && isOrigin && ["AT_ORIGIN_HUB", "SORTED_INVOICED"].includes(s.status) && !s.manifest && !(s.invoice && s.invoice.status === "PAID") && (() => {
          const tu = s.details?.extra?.tagihanKasir;
          const unit = unitResi;
          return <details className="card" open={unit || !tu}><summary><b>{unit ? (tu?.total ? `Tagihan per unit · Rp${Number(tu.total).toLocaleString("id-ID")}` : "Tagihan per unit (belum ditetapkan)") : "Kendaraan atau alat berat? Tagih per unit tanpa timbang"}</b></summary>
            <p className="muted" style={{ marginTop: 0 }}>Untuk kendaraan, alat berat, dan barang besar yang dihargai per unit. Tidak perlu berat, ukuran, atau hitung volume. Jumlah unit mengikuti jumlah barang pada resi ({s.items.length} unit).</p>
            <InvoiceForm mode="kasir" aksi={simpanTagihanUnit} id={s.id} aktualKg={0} volumeKg={0} volumeM3={0} ada={false} judul="Tagihan per unit" awal={unit ? tu : { satuan: "UNIT", qty: s.items.length }} />
          </details>;
        })()}
        {(role as string) === "MITRA_POS" && isOrigin && !unitResi && !["CREATED", "PICKED_UP", "AT_ORIGIN_HUB", "CANCELLED", "EXCEPTION", "DELIVERED"].includes(s.status) && !(s.invoice && s.invoice.status === "PAID") && (() => {
          const aktual = s.items.reduce((a, x) => a + Number(x.weightKg ?? 0), 0), cm3 = s.items.reduce((a, x) => a + Number(x.lCm ?? 0) * Number(x.wCm ?? 0) * Number(x.hCm ?? 0), 0);
          const div = s.mode === "UDARA" ? 6000 : 4000;
          const terbesar = s.items.reduce((a, x) => a + Math.max(Number(x.weightKg ?? 0), (Number(x.lCm ?? 0) * Number(x.wCm ?? 0) * Number(x.hCm ?? 0)) / div), 0);
          const tk = s.details?.extra?.tagihanKasir;
          const basi = !!tk && (Math.abs(Number(tk.terbesarKg ?? -1) - Math.round(terbesar * 100) / 100) > 0.01 || Math.abs(Number(tk.aktualKg ?? 0) - aktual) > 0.001 || Math.abs(Number(tk.volumeKg ?? 0) - Math.round((cm3 / div) * 100) / 100) > 0.01);
          return <details className="card" open={!tk || basi}><summary><b>Tagihan dari timbang gudang{tk?.total ? ` · Rp${Number(tk.total).toLocaleString("id-ID")}` : " (belum ditetapkan)"}</b>{basi && <span className="pill bad" style={{ marginLeft: 6 }}>Berat berubah, perlu update</span>}</summary>
            {basi && <div className="err" role="alert">Berat atau ukuran resi berubah setelah tagihan ini disimpan (dulu {Number(tk?.aktualKg ?? 0).toLocaleString("id-ID")} kg, sekarang {aktual.toLocaleString("id-ID")} kg). Cek harga lalu simpan ulang agar Finance memakai angka yang benar.</div>}
            <InvoiceForm mode="kasir" aksi={simpanTagihanKasir} minKg={minKg} id={s.id} aktualKg={aktual} terbesarKg={Math.round(terbesar * 100) / 100} volumeKg={Math.round((cm3 / div) * 100) / 100} volumeM3={Math.round((cm3 / 1e6) * 10000) / 10000} ada={false} judul="Tetapkan tagihan (berat gudang jadi dasar)" basisKunci={s.companyBasis ?? null} udara={s.mode === "UDARA"} awal={tk} biayaAwal={Array.isArray(s.details?.extra?.biayaLain) ? s.details.extra.biayaLain : []} komponen={komponenHarga(s.details?.extra?.skema, s.details?.extra?.muatan, s.details?.extra?.kontainer)} />
          </details>;
        })()}
        {(role as string) === "FINANCE" && !["CREATED", "PICKED_UP", "AT_ORIGIN_HUB", "CANCELLED", "EXCEPTION"].includes(s.status) && (!s.invoice || s.invoice.status !== "PAID") && (() => {
          const aktual = s.items.reduce((a, x) => a + Number(x.weightKg ?? 0), 0), cm3 = s.items.reduce((a, x) => a + Number(x.lCm ?? 0) * Number(x.wCm ?? 0) * Number(x.hCm ?? 0), 0);
          const div = s.mode === "UDARA" ? 6000 : 4000;
          const terbesar = s.items.reduce((a, x) => a + Math.max(Number(x.weightKg ?? 0), (Number(x.lCm ?? 0) * Number(x.wCm ?? 0) * Number(x.hCm ?? 0)) / div), 0);
          const tkF = s.details?.extra?.tagihanKasir;
          const basiF = !!tkF && tkF.satuan !== "UNIT" && (Math.abs(Number(tkF.terbesarKg ?? -1) - Math.round(terbesar * 100) / 100) > 0.01 || Math.abs(Number(tkF.aktualKg ?? 0) - aktual) > 0.001 || Math.abs(Number(tkF.volumeKg ?? 0) - Math.round((cm3 / div) * 100) / 100) > 0.01);
          return <>{!tkF && !s.invoice && <p className="hint" role="status" style={{ margin: 0 }}>Kasir belum menetapkan tagihan untuk resi ini. Sebaiknya tunggu tagihan Kasir; harga ditentukan Kasir.</p>}
            {basiF && <div className="err" role="alert">Tagihan Kasir sudah basi: berat resi berubah dari {Number(tkF?.aktualKg ?? 0).toLocaleString("id-ID")} kg menjadi {aktual.toLocaleString("id-ID")} kg setelah tagihan disimpan. Minta Kasir memperbarui tagihan sebelum invoice diterbitkan.</div>}
            <InvoiceForm minKg={minKg} id={s.id} aktualKg={aktual} terbesarKg={Math.round(terbesar * 100) / 100} volumeKg={Math.round((cm3 / div) * 100) / 100} volumeM3={Math.round((cm3 / 1e6) * 10000) / 10000} ada={!!s.invoice} judul={s.invoice ? "Ubah invoice" : "Buat invoice"} basisKunci={s.companyBasis ?? null} udara={s.mode === "UDARA"} awal={s.details?.extra?.tagihanKasir} biayaAwal={Array.isArray(s.details?.extra?.biayaLain) ? s.details.extra.biayaLain : []} komponen={komponenHarga(s.details?.extra?.skema, s.details?.extra?.muatan, s.details?.extra?.kontainer)} dasar={[labelSkema(s.details?.extra?.skema), labelMuatan(s.details?.extra?.muatan), labelKontainer(s.details?.extra?.kontainer)].filter(Boolean).join(' · ')} /></>;
        })()}

        {bayar && !["CANCELLED", "EXCEPTION"].includes(s.status) && (
          <div className="card stack">
            <h2 style={{ margin: 0 }}>Pembayaran</h2>
            {bayar.tidakPerlu === "PKS" && <p className="muted small" style={{ margin: 0 }}>Mitra PKS: tidak ada gerbang bayar. Finance Pusat menagih lewat invoice dengan tempo 30 hari setelah Surat Jalan Kembali terkonfirmasi.</p>}
            {bayar.gerbang && (
              <div className="row" style={{ gap: 8, alignItems: "flex-start", flexDirection: "column" }}>
                <span className={`pill ${bayar.sudahBayar ? "ok" : "bad"}`}>{bayar.sudahBayar ? "Sudah lunas" : "BELUM LUNAS"}</span>
                <span className="muted small">{bayar.sudahBayar ? "Pembayaran sudah tercatat." : "Barang terkunci: tidak boleh keluar dari gudang tujuan sebelum lunas (Admin Keuangan cabang tujuan menandai Sudah Bayar, atau Kasir cabang asal mencatat pembayarannya)."}</span>
                {bayar.darurat && <span className="err">Dilepas darurat oleh {bayar.darurat.oleh ?? "Pemilik"} · {tanggalWaktu(bayar.darurat.at)} · {bayar.darurat.alasan}. Tagihan belum dibayar.</span>}
                {!bayar.sudahBayar && !bayar.darurat && ["OWNER", "SUPER_ADMIN"].includes(role as string) && s.status !== "DELIVERED" && (
                  <details><summary className="btn ghost sm" style={{ cursor: "pointer" }}>Lepas barang (darurat)</summary>
                    <form action={lepasBarang} className="stack" style={{ gap: 6, marginTop: 8 }}><input type="hidden" name="id" value={s.id} />
                      <label className="f" htmlFor="lepas-alasan">Alasan (wajib, tercatat di riwayat)</label>
                      <input id="lepas-alasan" name="alasan" required minLength={10} maxLength={300} autoComplete="off" />
                      <TombolKonfirmasi judul="Lepas barang yang belum lunas?" pesan="Barang boleh keluar walaupun belum dibayar. Tagihannya tetap harus ditagih." labelYa="Ya, lepas" steps={["Mencatat…"]}>Lepas barang ini</TombolKonfirmasi>
                    </form></details>)}
              </div>
            )}
            {bayar.konfirmasi && <p className="muted small" style={{ margin: 0 }}>Dikonfirmasi {bayar.konfirmasi.oleh ?? "Admin Keuangan"} · {METODE_BAYAR[bayar.konfirmasi.metode] ?? bayar.konfirmasi.metode}{bayar.konfirmasi.jumlah ? ` ${rupiah(bayar.konfirmasi.jumlah)}` : ""} · {tanggalWaktu(bayar.konfirmasi.at)}{bayar.konfirmasi.catatan ? ` · ${bayar.konfirmasi.catatan}` : ""}</p>}
            {(bayar.loket ?? []).map((x, i) => <div key={i} className="row small" style={{ justifyContent: "space-between", gap: 8 }}><span>{x.jenis === "LOKET" ? "Loket asal" : "Cabang tujuan"} · {METODE_BAYAR[x.metode] ?? x.metode}{x.referensi ? ` · ${x.referensi}` : ""} · {x.oleh}</span><b className="mono">{rupiah(x.jumlah)}</b></div>)}
            {role === "MITRA_POS" && isOrigin && !bayar.tidakPerlu && s.status !== "DELIVERED" && (
              <form action={kasirCatatBayar} className="stack">
                <input type="hidden" name="id" value={s.id} />
                <div className="rbrow dua">
                  <div className="rbf"><label className="f" htmlFor="by-metode">Cara bayar di loket</label><select id="by-metode" name="metode" defaultValue="TUNAI"><option value="TUNAI">Tunai</option><option value="TRANSFER">Transfer</option></select></div>
                  <div className="rbf"><label className="f" htmlFor="by-jumlah">Jumlah diterima (Rp)</label><input id="by-jumlah" name="jumlah" inputMode="numeric" required /></div>
                </div>
                <div className="rbrow dua">
                  <div className="rbf"><label className="f" htmlFor="by-ref">Referensi transfer</label><input id="by-ref" name="referensi" maxLength={120} placeholder="Nama pengirim atau nomor referensi" /></div>
                  <div className="rbf"><label className="f" htmlFor="by-cat">Catatan</label><input id="by-cat" name="catatan" maxLength={300} /></div>
                </div>
                <SubmitButton className="btn">Catat pembayaran di loket</SubmitButton>
                <p className="hint" style={{ margin: 0 }}>Kasir hanya mencatat uang yang diterima. Invoice diterbitkan Finance Pusat dari data resi ini.</p>
              </form>
            )}
          </div>
        )}
        {klaimResi.length > 0 && (
          <div className="card stack"><h2 style={{ margin: 0 }}>Klaim untuk resi ini</h2>
            {klaimResi.map((k) => <div key={k.kode} className="row small" style={{ justifyContent: "space-between", gap: 8 }}><span><b>{k.kode}</b> · {k.jenis}</span><span className="muted">{k.status} · {tanggalWaktu(k.at)}</span></div>)}
          </div>
        )}
        {s.vehicle && ["SORTED_INVOICED"].includes(s.status) && !s.manifest && (
          <div className="card banner"><b>Jalur kendaraan dan alat berat</b><p className="muted" style={{ margin: "6px 0 0" }}>Unit ini tidak ditimbang dan diukur petugas gudang. Data sudah tercatat dari resi, dan unit langsung masuk daftar stok Kepala gudang sebagai siap kirim.</p></div>
        )}

        {s.manifest && (
          <Link href={`/app/manifest/${s.manifest.id}`} className="card lift manifestlink">
            <span className="ic"><Icon name="layers" size={22} /></span>
            <span><b>Ada di manifest</b><br /><code style={{ fontSize: 12.5, wordBreak: "break-all" }}>{s.manifest.code}</code></span>
            <Icon name="arrow" size={20} />
          </Link>
        )}
        {action?.kind === "manifest" && (
          <div className="card banner"><b>Langkah berikutnya lewat manifest</b>
            <p className="muted" style={{ margin: "6px 0 10px" }}>{action.hint}</p>
            <Link className="btn" href={s.manifest ? `/app/manifest/${s.manifest.id}` : "/app/manifest"}><Icon name="layers" size={20} /> {action.label}</Link></div>
        )}
        {role === "HUB_MANAGER" && s.status === "AT_DEST_HUB" && here !== null && here === s.dest.name && (s.area?.regency ?? "").toLowerCase().includes((s.dest.city ?? "~").toLowerCase()) && (
          <div id="ambil-gudang" className="card stack">
            <h2 className="cardh">Penerima mengambil sendiri di gudang</h2>
            <p className="muted" style={{ margin: 0 }}>Barang ini tujuan akhirnya kota ini. Isi nama orang yang mengambil, foto barang, dan tanda tangannya. Resi lalu selesai (diterima). Status Sudah Bayar hanya tanda: bila belum lunas, tagih pembayarannya.</p>
            <PodForm id={s.id} action={catatTerima} defaultName={s.receiverName} disclaimer={s.details?.extra?.asuransi === false || s.details?.extra?.packingKayu === "TOLAK"} />
          </div>)}
        {action?.kind === "pod" && <div id="bukti"><PodForm id={s.id} action={catatTerima} defaultName={s.receiverName} disclaimer={s.details?.extra?.asuransi === false || s.details?.extra?.packingKayu === "TOLAK"} /></div>}

        {atMine && ["ARRIVED_DEST_PORT", "AT_DEST_HUB", "OUT_FOR_DELIVERY"].includes(s.status) && ["HUB_MANAGER", "DRIVER"].includes(role ?? "") && !s.inspections.some((i) => i.stage === "DEST_HUB") && (
          <details className="card destlapor"><summary><Icon name="camera" size={20} /> Laporkan kondisi barang di sini</summary>
            <KondisiForm id={s.id} stage="DEST_HUB" action={periksa} pieces={s.items.length} title="Kondisi barang di kota tujuan" hint="Isi bila ada kerusakan, atau sebagai bukti barang tiba dengan baik. Foto boleh kosong kalau kondisinya baik." button="Simpan laporan kondisi" />
          </details>
        )}
        {role === "HUB_MANAGER" && s.status === "SORTED_INVOICED" && !s.manifest && (
          <div className="card banner" role="status"><b>Barang sudah jadi stok siap kirim</b>
            <p className="muted" style={{ margin: "6px 0 0" }}>Tidak perlu diserahkan manual. Barang otomatis masuk ke Kepala Operasional untuk diatur keberangkatan dan Drivernya.</p></div>
        )}
        {s.iAmHolder && directory.length > 0 && s.status !== "DELIVERED" && !(role === "HUB_MANAGER" && s.status === "SORTED_INVOICED" && !s.manifest) && (
          <form action={serahkan} className="card">
            <h2>Serahkan barang ke petugas lain</h2>
            <input type="hidden" name="id" value={s.id} />
            {saran ? (
              <>
                <input type="hidden" name="ke" value={saran.id} />
                <p className="hint" style={{ marginTop: 0 }}>Penerima berikutnya sudah ditentukan sistem menurut tahap resi ini.</p>
                <SubmitButton steps={["Memeriksa penerima…", "Mengirim permintaan serah terima…"]}>Serahkan barang ke {saran.name} ({ROLE_LABEL[saran.role] ?? saran.role})</SubmitButton>
                <details className="tbdetail"><summary>Pilih petugas lain</summary>
                  <label className="f" htmlFor="ke2">Diserahkan kepada</label>
                  <select id="ke2" name="ke_lain" defaultValue="">
                    <option value="">Tetap ke {saran.name}</option>
                    {directory.map((u) => <option key={u.id} value={u.id}>{u.name} — {ROLE_LABEL[u.role] ?? u.role}{u.branchName ? ` (${u.branchName})` : ""}</option>)}
                  </select>
                </details>
              </>
            ) : (
              <>
                <label className="f" htmlFor="ke">Diserahkan kepada</label>
                <select id="ke" name="ke" required defaultValue="">
                  <option value="" disabled>Pilih petugas…</option>
                  {directory.map((u) => <option key={u.id} value={u.id}>{u.name} — {ROLE_LABEL[u.role] ?? u.role}{u.branchName ? ` (${u.branchName})` : ""}</option>)}
                </select>
                <p className="hint">Penerima harus menekan tombol terima di HP-nya. Sebelum itu, barang masih tanggung jawab Anda.</p>
                <SubmitButton className="btn ghost" steps={["Memeriksa penerima…", "Mengirim permintaan serah terima…"]}>Serahkan barang</SubmitButton>
              </>
            )}
          </form>
        )}
        {pending && !pendingToMe && (
          <div className="banner">Menunggu {pending.toName} menekan tombol terima.</div>
        )}

        <KendalaPanel shipmentId={s.id} role={atMine ? role : "VIEW"} status={s.status} />
        <TeruskanPanel id={s.id} status={s.status} role={role} branchName={me.data.branchName ?? null} destName={s.dest.name} finalDest={s.finalDest ?? null} legs={s.legs ?? []}
          hubs={["MITRA_POS", "HUB_MANAGER"].includes(role) && s.status === "AT_DEST_HUB" ? (await staffRpc<{ id: string; name: string; city: string }[]>("staff_dest_hubs")).data ?? [] : []} />
        <TutupResiPanel s={s} role={role} branchName={me.data.branchName ?? null} />
        <KoreksiKoliPanel id={s.id} />
        <RevisiPanel s={s} role={isOrigin ? role : "VIEW"} />
        </div>
        <div className="dkol">
        {role === "MITRA_POS" && isOrigin && <UbahCepat id={s.id} status={s.status} caraBayar={s.details?.extra?.caraBayar ?? null} />}
        {role === "MITRA_POS" && isOrigin && !["DELIVERED", "CANCELLED"].includes(s.status) && (
          <details className="card ringkas-ket" open={!s.details?.extra?.ketentuanSetuju}>
            <summary><b>{s.details?.extra?.ketentuanSetuju ? "Ubah pilihan packing kayu dan asuransi" : "Pilihan packing kayu dan asuransi belum dicatat"}</b></summary>
            <form action={simpanKetentuan} className="stack" style={{ marginTop: 10 }}>
              <input type="hidden" name="id" value={s.id} />
              <div className="kchips" role="radiogroup" aria-label="Packing kayu">
                <span className="f">Packing kayu</span>
                {([["YA", "Pakai packing kayu"], ["TOLAK", "Pelanggan menolak"], ["TIDAK_PERLU", "Tidak perlu"]] as const).map(([v, l]) => (
                  <label className="kchip" key={v}><input type="radio" name="packing" value={v} required defaultChecked={s.details?.extra?.packingKayu === v} /> {l}</label>))}
              </div>
              <div className="kchips" role="radiogroup" aria-label="Asuransi">
                <span className="f">Asuransi</span>
                <label className="kchip"><input type="radio" name="asuransi" value="ya" required defaultChecked={s.details?.extra?.asuransi === true} /> Pakai asuransi</label>
                <label className="kchip"><input type="radio" name="asuransi" value="tidak" defaultChecked={s.details?.extra?.asuransi === false} /> Pelanggan menolak</label>
              </div>
              <label className="rbcek"><input type="checkbox" name="setuju" required /> Pelanggan sudah diberi tahu ketentuan pengiriman dan menyetujui pilihannya.</label>
              <p className="hint" style={{ margin: 0 }}>Bila memakai asuransi, nilai barang harus sudah terisi di resi.</p>
              <SubmitButton steps={["Menyimpan pilihan…"]}>Simpan pilihan</SubmitButton>
            </form>
          </details>
        )}
        {s.details && (s.details.contents || s.details.estWeightKg != null || (s.details.extra && Object.keys(s.details.extra).length > 0) || s.details.declaredValue != null || s.details.packaging || s.details.fragile) && (
          <LipatHP judul="Data awal dari Kasir">
            <dl className="kv" style={{ margin: 0 }}>
              {s.details.contents && (<><dt>Isi barang</dt><dd>{s.details.contents}{s.details.fragile ? " · rapuh" : ""}</dd></>)}
              {s.details.packaging && (<><dt>Kemasan</dt><dd>{s.details.packaging}</dd></>)}
              {s.details.extra?.kodePt && (<><dt>Kode PT</dt><dd><b>{s.details.extra.kodePt}</b></dd></>)}
              {s.details.extra?.berbahaya && (<><dt>Barang berbahaya</dt><dd><span className="pill bad">Ya, tangani sesuai aturan</span></dd></>)}
              {s.details.extra?.skema && (<><dt>Skema layanan</dt><dd><b>{labelSkema(s.details.extra.skema)}</b></dd></>)}
              {s.details.extra?.muatan && (<><dt>Jenis muatan</dt><dd><b>{labelMuatan(s.details.extra.muatan)}</b>{s.details.extra.kontainer ? ` · ${labelKontainer(s.details.extra.kontainer)}` : ""}</dd></>)}
              {s.details.extra?.asuransi != null && (<><dt>Asuransi</dt><dd>{s.details.extra.asuransi ? <b>Pakai asuransi</b> : "Ditolak pelanggan, tanpa asuransi"}</dd></>)}
              {s.details.extra?.packingKayu && (<><dt>Packing kayu</dt><dd>{LABEL_PACKING[s.details.extra.packingKayu] ?? s.details.extra.packingKayu}</dd></>)}
              {s.details.extra?.ketentuanSetuju && (<><dt>Ketentuan</dt><dd>Pelanggan sudah diberi tahu dan setuju (versi {s.details.extra.ketentuanVer ?? 1})</dd></>)}
              {s.details.extra?.jadwalJemput && (<><dt>Jadwal jemput</dt><dd>{new Date(s.details.extra.jadwalJemput + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}{s.details.extra.waktuJemput ? ` · ${({ PAGI: "pagi", SIANG: "siang", SORE: "sore" } as Record<string, string>)[s.details.extra.waktuJemput] ?? ""}` : ""}</dd></>)}
              {s.details.extra?.suratJalanKembali != null && (<><dt>Surat jalan kembali</dt><dd>{s.details.extra.suratJalanKembali ? <b>Ya, wajib kembali</b> : "Tidak perlu"}</dd></>)}
              {Array.isArray(s.details.extra?.biayaLain) && s.details.extra.biayaLain.length > 0 && (<><dt>Biaya lain-lain</dt><dd>{s.details.extra.biayaLain.map((b: { ket: string; jumlah: number }) => `${b.ket} Rp${Number(b.jumlah).toLocaleString("id-ID")}`).join(" · ")}</dd></>)}
              {Array.isArray(s.details.extra?.rincian) && s.details.extra.rincian.length > 0 && (<><dt>Rincian barang</dt><dd>{s.details.extra.rincian.map((r: { nama: string; qty: number }) => `${r.nama} ×${r.qty}`).join(", ")}</dd></>)}
              {s.details.extra?.caraBayar && SEES_MONEY.includes(role) && (<><dt>Metode pembayaran</dt><dd>{({ TUNAI: "Tunai", TRANSFER: "Transfer", COD: "COD (bayar di tujuan)", TAGIH: "Ditagih ke pelanggan" } as Record<string, string>)[s.details.extra.caraBayar] ?? s.details.extra.caraBayar}</dd></>)}
              {s.details.extra?.refPelanggan && (<><dt>Referensi pelanggan</dt><dd>{s.details.extra.refPelanggan}</dd></>)}
              {s.details.declaredValue != null && SEES_MONEY.includes(role) && (<><dt>Nilai barang</dt><dd>{rupiah(s.details.declaredValue)}</dd></>)}
            </dl>
          </LipatHP>
        )}


        {(() => {
          const sudah = s.items.filter((x) => x.weightKg != null).length;
          const kg = s.items.reduce((a, x) => a + Number(x.weightKg ?? 0), 0);
          const kubik = s.companyBasis === "M3"; // akun kubikasi: tanpa kolom kilogram
          const m3 = s.items.reduce((a, x) => a + (Number(x.lCm ?? 0) * Number(x.wCm ?? 0) * Number(x.hCm ?? 0)) / 1e6, 0);
          const ringkasan = kubik ? `${s.items.length} barang · total ${m3.toLocaleString("id-ID", { maximumFractionDigits: 4 })} m³ · ${sudah} sudah diukur` : `${s.items.length} barang · total ${kg.toLocaleString("id-ID")} kg · ${sudah} sudah ditimbang`;
          const baris = s.items.map((it, i) => (
            <div className="brs" key={it.barcode}>
              <span className="tbn">{i + 1}</span>
              <span className="bk"><b>…{it.barcode.slice(-6)}</b><small>{it.barcode}{it.note ? ` · ${it.note}` : ""}</small></span>
              <span className={`bst ${it.weightKg != null ? "sudah" : "tunda"}`}>{it.weightKg != null ? (s.companyBasis === "M3" ? `${((Number(it.lCm ?? 0) * Number(it.wCm ?? 0) * Number(it.hCm ?? 0)) / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 4 })} m³` : `${Number(it.weightKg).toLocaleString("id-ID")} kg`) : "belum ditimbang"}</span>
              {it.weightKg != null && <small className="muted" style={{ gridColumn: "1 / -1" }}>{s.companyBasis === "M3" ? "" : `Berat ${Number(it.weightKg).toLocaleString("id-ID")} kg · `}{it.lCm != null && it.wCm != null && it.hCm != null ? `Ukuran ${Number(it.lCm)} × ${Number(it.wCm)} × ${Number(it.hCm)} cm · Volume ${((Number(it.lCm) * Number(it.wCm) * Number(it.hCm)) / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 4 })} m³ · Berat volume ${((Number(it.lCm) * Number(it.wCm) * Number(it.hCm)) / (s.mode === "UDARA" ? 6000 : 4000)).toLocaleString("id-ID", { maximumFractionDigits: 2 })} kg` : "Ukuran belum diisi"}</small>}
            </div>
          ));
          return s.items.length > 3
            ? <Ringkas judul="Barang" lencana={s.items.length} ringkas={ringkasan}><div className="brs2">{baris}</div></Ringkas>
            : <div className="card"><h2>Barang ({s.items.length})</h2><p className="ringkasan1">{ringkasan}</p>{baris}</div>;
        })()}

        {(role as string) === "MITRA_POS" && isOrigin && ["AT_ORIGIN_HUB", "SORTED_INVOICED"].includes(s.status) && !s.manifest && (
          <details className="card revisi">
            <summary><b>Perbaiki berat / ukuran koli</b> <span className="muted">(bila data timbang gudang keliru)</span></summary>
            <form action={ubahTimbangKoli} className="stack" style={{ marginTop: 10 }}>
              <input type="hidden" name="id" value={s.id} /><input type="hidden" name="n" value={s.items.length} />
              <p className="hint" style={{ margin: 0 }}>Ubah angka koli yang keliru saja. Ukuran diisi lengkap (P, L, T dalam cm) atau dikosongkan semua. Perubahan tercatat di riwayat.</p>
              {s.items.map((it, i) => (
                <div key={it.barcode} className="rbf"><input type="hidden" name={`bc_${i}`} value={it.barcode} />
                  <b>Koli …{it.barcode.slice(-3)}</b>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8 }}>
                    <label className="f" htmlFor={`kg_${i}`}>Berat (kg)<input id={`kg_${i}`} name={`kg_${i}`} inputMode="decimal" defaultValue={it.weightKg ?? ""} /></label>
                    <label className="f" htmlFor={`l_${i}`}>P (cm)<input id={`l_${i}`} name={`l_${i}`} inputMode="decimal" defaultValue={it.lCm ?? ""} /></label>
                    <label className="f" htmlFor={`w_${i}`}>L (cm)<input id={`w_${i}`} name={`w_${i}`} inputMode="decimal" defaultValue={it.wCm ?? ""} /></label>
                    <label className="f" htmlFor={`h_${i}`}>T (cm)<input id={`h_${i}`} name={`h_${i}`} inputMode="decimal" defaultValue={it.hCm ?? ""} /></label>
                  </div>
                </div>))}
              <label className="f" htmlFor="tk-al">Catatan alasan (wajib)</label><input id="tk-al" name="alasan" required minLength={3} maxLength={300} autoComplete="off" placeholder="Contoh: sesuai surat jalan pengirim" />
              <SubmitButton steps={["Memeriksa angka…", "Menyimpan perbaikan…"]}>Simpan perbaikan</SubmitButton>
            </form>
          </details>
        )}

        <FotoBarangKartu resi={s.id} role={role as string} kembali={`/app/resi/${s.id}`} selesai={["DELIVERED", "CANCELLED"].includes(s.status)} />

        {s.invoice && SEES_MONEY.includes(role) && (
          <div className="card">
            <h2>Tagihan</h2>
            <div className="price">{rupiah(s.invoice.total)}</div>
            <p className="muted">{s.invoice.invoiceNo} · {s.invoice.status === "PAID" ? "Lunas" : "Belum dibayar"} · jatuh tempo: {teksJatuhTempo(s.invoice)}</p>
            {invId && <Link href={`/app/tagihan/${invId}`} className="btn ghost" style={{ marginBottom: 10 }}>Buka invoice, cetak, dan catat pembayaran</Link>}
            <p className="hint">Dihitung dari {Number(s.invoice.calc.chargeable).toLocaleString("id-ID")} {s.invoice.calc.unit === "kg" ? "kg" : "m³"} × {rupiah(s.invoice.calc.unitPrice)}
              {s.invoice.calc.surchargeTotal > 0 ? ` + biaya tambahan ${rupiah(s.invoice.calc.surchargeTotal)}` : ""}.</p>
          </div>
        )}

        {s.inspections.length > 0 && (
          <Ringkas className="inspview" judul="Pemeriksaan fisik barang" lencana={s.inspections.length} ringkas={s.inspections.some(isProblem) ? "Ada catatan masalah, buka untuk melihat" : "Semua barang dicatat dalam kondisi baik"} buka={s.inspections.length <= 2 || s.inspections.some(isProblem)}>
            {s.inspections.map((n) => (
              <div key={n.id} className={`insp ${isProblem(n) ? "bad" : ""}`}>
                <div className="insph"><b>{STAGE_LABEL[n.stage]}</b><span className={`pill ${isProblem(n) ? "warn" : "done"}`}>{n.conditions.map((c) => KONDISI_LABEL[c] ?? c).join(", ")}</span></div>
                <p className="muted" style={{ margin: "2px 0" }}>{n.contents} · {KEMASAN_LABEL[n.packaging] ?? n.packaging}{n.pieces ? ` · ${n.pieces} barang` : ""}</p>
                {n.note && <p style={{ margin: "2px 0" }}>Catatan: {n.note}</p>}
                <small className="muted">{n.by ?? "Petugas"} · {tanggalWaktu(n.at)}</small>
                {n.photos > 0 && <div className="inspfotos">{Array.from({ length: n.photos }, (_, i) => (
                  <a key={i} href={`/app/foto/${n.id}/${i + 1}`} target="_blank" rel="noopener noreferrer"><img src={`/app/foto/${n.id}/${i + 1}`} alt={`Foto ${i + 1} ${STAGE_LABEL[n.stage]}`} loading="lazy" width="96" height="96" /></a>
                ))}</div>}
              </div>
            ))}
          </Ringkas>
        )}

        {pod && (
          <Ringkas className="podview" judul="Bukti terima" ringkas={`Diterima oleh ${pod.receiverName} · ${tanggalWaktu(pod.signedAt)}`} buka>
            <dl className="kv">
              <dt>Diterima oleh</dt><dd>{pod.receiverName}</dd>
              <dt>Waktu</dt><dd>{tanggalWaktu(pod.signedAt)}</dd>
              {pod.by && (<><dt>Dicatat oleh</dt><dd>{pod.by}</dd></>)}
              {pod.condition && (<><dt>Kondisi saat diterima</dt><dd>{pod.condition === "BAIK" ? "Baik, lengkap" : <b>Ada catatan: {pod.conditionNote}</b>}</dd></>)}
              {pod.paperSigned && (<><dt>Lembar POD cetak</dt><dd>Sudah ditandatangani penerima</dd></>)}
              {pod.lat != null && pod.lng != null && (<><dt>Lokasi</dt><dd><a href={`https://www.google.com/maps?q=${pod.lat},${pod.lng}`} target="_blank" rel="noopener noreferrer">Lihat di peta</a></dd></>)}
            </dl>
            <div className="podgrid">
              <figure><img src={pod.photo} alt={`Foto barang diterima ${pod.receiverName}`} /><figcaption>Foto barang</figcaption></figure>
              {pod.source === "VENDOR" || pod.source === "MV" ? <p className="hint">{pod.source === "MV" ? "Diantar mitra vendor; foto penerima diunggah dan dikonfirmasi divisi MV." : "Dikonfirmasi pengangkut lewat link khusus, tanpa tanda tangan."}</p> : <figure><img className="sigimg" src={pod.signature} alt={`Tanda tangan ${pod.receiverName}`} /><figcaption>Tanda tangan</figcaption></figure>}
            </div>
          </Ringkas>
        )}

        {(() => {
          const li = (e: Detail["events"][number], i: number) => (
            <li key={i} className="done"><span className="dot" /><b>{statusLabel(e.status, s.mode) ?? e.status}</b>
              <small>{tanggalWaktu(e.at)}{e.location ? ` · ${e.location}` : ""}{e.by ? ` · oleh ${e.by}` : ""}</small></li>
          );
          const potong = s.events.length > 4, lama = potong ? s.events.slice(0, s.events.length - 3) : [], baru = potong ? s.events.slice(-3) : s.events;
          return (
            <LipatHP judul="Riwayat" catatan={`${s.events.length} langkah`}>
              {lama.length > 0 && (
                <details className="potong"><summary><span className="p-buka">Lihat semua riwayat ({s.events.length})</span><span className="p-tutup">Sembunyikan yang lama</span></summary>
                  <ol className="tl pendek">{lama.map(li)}</ol></details>
              )}
              <ol className="tl pendek">{baru.map((e, i) => li(e, i + lama.length))}</ol>
            </LipatHP>
          );
        })()}
        {pindai.length > 0 && (
          <LipatHP judul="Jejak pindai" catatan={`${pindai.length} pindaian`}>
            <ol className="tl pendek">{pindai.map((p, i) => (
              <li key={i} className="done"><span className="dot" /><b>{p.nama}{p.kota ? ` · gudang ${p.kota}` : ""}</b>
                <small>{tanggalWaktu(p.at)}{p.jarakM !== null ? ` · HP ${p.jarakM < 1000 ? `${p.jarakM} m` : `${(p.jarakM / 1000).toFixed(1)} km`} dari gudang` : p.lat === null ? " · tanpa lokasi" : ""}
                  {p.lat !== null && p.lng !== null && <> · <a href={`https://www.google.com/maps?q=${p.lat},${p.lng}`} target="_blank" rel="noopener noreferrer">peta</a></>}</small></li>
            ))}</ol>
          </LipatHP>
        )}
        </div>
      </div>
    </main>
  );
}
