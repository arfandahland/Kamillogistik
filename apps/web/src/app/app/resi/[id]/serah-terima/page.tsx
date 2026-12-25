import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MODA_LABEL } from "@kamil/core";
import RincianToggle from "@/components/RincianToggle";
import KopDok from "@/components/KopDok";
import FootDok from "@/components/FootDok";
import BackLink from "@/components/BackLink";
import { BarDok, QrDok } from "@/components/KodeDok";
import StempelBayar from "@/components/StempelBayar";
import SerahTerimaBar from "@/components/SerahTerimaBar";
import FotoLembar from "@/components/FotoLembar";
import { unggahLembar } from "./actions";
import Callout from "@/components/ui/Callout";
import Popover from "@/components/ui/Popover";
import FlashToast from "@/components/FlashToast";
import { tanggalWaktu, rupiah } from "@/lib/brand";
import { getMe, staffRpc } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Bukti Serah Terima Barang" };
export const dynamic = "force-dynamic";

type Doc = {
  resiNo: string; dibuat: string; status: string; mode: "LAUT" | "DARAT" | "UDARA";
  asal: { nama: string; kota: string }; tujuan: { nama: string; kota: string };
  pengirim: { nama: string; telp: string | null }; penerima: { nama: string; telp: string | null; alamat: string | null; wilayah: string | null };
  koli: number; isi: string | null; rincian: { nama: string; qty: number }[]; biayaLain: { ket: string; jumlah: number }[]; kasir: string | null;
};
type Item = { weightKg: number | null; lCm: number | null; wCm: number | null; hCm: number | null };
type Detail = {
  id: string; status: string; items: Item[]; area?: { province: string } | null;
  invoice: { total: number; status: string } | null;
  details?: { extra?: { caraBayar?: string; tagihanKasir?: Kasir; tagihan?: { satuan: "KG" | "M3"; qty: number; tarif: number; ongkos: number } } } | null;
  events?: { status: string; at: string }[];
};
type Kasir = { satuan: "KG" | "M3" | "UNIT"; qty: number; tarif: number; ongkos?: number; lines?: { label: string; amount: number }[]; ppn?: number; total: number };
type Pay = { tidakPerlu: string | null; sudahBayar: boolean; konfirmasi: { metode: string; jumlah: number | null; at: string } | null; loket: { metode: string; jumlah: number; at: string }[] | null };

const NAMA_METODE: Record<string, string> = { TRANSFER: "TRANSFER (TF)", COD: "COD (BAYAR DI TEMPAT)", TUNAI: "TUNAI LANGSUNG DI KASIR", TAGIH: "DITAGIH (INVOICE)" };
const RINGKAS_METODE: Record<string, string> = { TRANSFER: "TF", COD: "COD", TUNAI: "Tunai di Kasir", TAGIH: "Ditagih (invoice)" };
const tgl = (iso: string) => new Date(iso).toLocaleDateString("id-ID", { timeZone: "Asia/Makassar", day: "2-digit", month: "long", year: "numeric" });

export default async function SerahTerima({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = (await getMe()).data;
  if (!me || !["MITRA_POS", "SUPER_ADMIN", "HUB_MANAGER"].includes(me.role as string)) redirect(`/app/resi/${id}?e=${encodeURIComponent("Bukti serah terima dibuka oleh Kasir atau Kepala Gudang.")}`);
  const [rd, rs, rp, rl] = await Promise.all([staffRpc<Doc>("pod_dokumen", { p_id: id }), staffRpc<Detail>("staff_get_shipment", { p_id: id }), staffRpc<Pay>("shipment_pay_info", { p_id: id }), staffRpc<{ ada: boolean; at: string | null }>("pod_lembar_info", { p_id: id })]);
  if (rd.error || !rd.data || !rs.data) return <main className="wrap section stack"><BackLink href={`/app/resi/${id}`} ke="detail resi" /><div className="err">{rd.error ?? rs.error ?? "Resi tidak ditemukan."}</div></main>;
  const d = rd.data, s = rs.data, pay = rp.data;
  const ex = s.details?.extra ?? {};
  const tk = ex.tagihanKasir, est = ex.tagihan;

  // Rincian tagihan: pakai tagihan Kasir dari timbang gudang; jika belum ada, perkiraan di resi + biaya lain bawaan resi.
  const ongkos = tk ? { satuan: tk.satuan, qty: tk.qty, tarif: tk.tarif, sub: tk.ongkos ?? tk.qty * tk.tarif } : est ? { satuan: est.satuan, qty: est.qty, tarif: est.tarif, sub: est.ongkos } : null;
  const lain = tk ? (tk.lines ?? []).map((l) => ({ ket: l.label, jumlah: l.amount })) : d.biayaLain;
  const ppn = tk?.ppn ?? 0;
  const hitung = (ongkos?.sub ?? 0) + lain.reduce((a, b) => a + b.jumlah, 0) + ppn;
  const total = s.invoice?.total ?? tk?.total ?? hitung;
  const selisih = total - hitung;

  const cara = ex.caraBayar ?? "";
  const loketTotal = (pay?.loket ?? []).reduce((a, b) => a + Number(b.jumlah || 0), 0);
  const lunas = !!(pay?.sudahBayar || s.invoice?.status === "PAID" || (total > 0 && loketTotal >= total));
  const lunasTgl = [...(pay?.loket ?? []).map((x) => x.at), pay?.konfirmasi?.at].filter(Boolean).sort().pop() ?? null;
  const namaMetode = NAMA_METODE[cara] ?? "BELUM DICATAT";
  const kg = s.items.reduce((a, x) => a + Number(x.weightKg ?? 0), 0);
  const m3 = s.items.reduce((a, x) => a + (Number(x.lCm ?? 0) * Number(x.wCm ?? 0) * Number(x.hCm ?? 0)) / 1e6, 0);
  const waktuSerah = s.events?.find((e) => e.status === "DELIVERED")?.at ?? new Date().toISOString();
  const bisaCatat = me.role === "MITRA_POS" || me.role === "SUPER_ADMIN";
  const codOk = true; // aturan armada Kamil dijaga di database

  const barang = d.rincian.length ? d.rincian : [{ nama: d.isi ?? "Barang kiriman", qty: d.koli }];
  const ringkasan = [
    `*BUKTI SERAH TERIMA BARANG*`, `No. Resi: ${d.resiNo}`, `Tanggal: ${tanggalWaktu(waktuSerah)}`, ``,
    `Pengirim: ${d.pengirim.nama} (${d.asal.kota})`, `Penerima: ${d.penerima.nama} (${d.tujuan.kota})`, ``,
    `Rincian barang:`, ...barang.map((b, i) => `${i + 1}. ${b.nama} x${b.qty}`),
    ...(ongkos
      ? [ongkos.satuan === "UNIT" ? `Ditagih per unit: ${ongkos.qty.toLocaleString("id-ID")} unit` : `${ongkos.satuan === "KG" ? "Berat tagihan" : "Volume tagihan"}: ${ongkos.qty.toLocaleString("id-ID")} ${ongkos.satuan === "KG" ? "kg" : "m³"} (dasar tagihan: yang terbesar antara berat aktual dan berat volume)`,
         `Berat aktual: ${kg ? `${kg.toLocaleString("id-ID")} kg` : "-"}${m3 ? ` · Volume: ${m3.toLocaleString("id-ID", { maximumFractionDigits: 3 })} m³` : ""}`]
      : [`Berat: ${kg ? `${kg.toLocaleString("id-ID")} kg` : "-"}${m3 ? ` / ${m3.toLocaleString("id-ID", { maximumFractionDigits: 3 })} m³` : ""}`]), ``,
    ...(ppn > 0 ? [`Subtotal (DPP): ${rupiah(total - ppn)}`, `PPN 1,1%: ${rupiah(ppn)}`] : []), `Total tagihan: ${rupiah(total)}`, `Status bayar: ${lunas ? "SUDAH DIBAYAR" : "BELUM DIBAYAR"}`, `Metode: ${RINGKAS_METODE[cara] ?? "Belum dicatat"}`,
  ].join("\n");

  let no = 0;
  return (
    <main className="wrap section stack sth-halaman">
      <FlashToast />
      <BackLink href={`/app/resi/${id}`} ke="detail resi" />
      <SerahTerimaBar id={id} resiNo={d.resiNo} lunas={lunas} metode={cara} total={total} bisaCatat={bisaCatat} bisaUbah={bisaCatat && s.status !== "DELIVERED"} codOk={codOk} ringkasan={ringkasan} />
      <RincianToggle />
      <article className="docprint sth-doc rinci-root" data-rinci="1">
        <KopDok />
        <div className="sth-judul">
          <div>
            <h1>BUKTI SERAH TERIMA BARANG</h1>
            <b className="sth-resi">{d.resiNo}</b>
            <div className="sth-meta">Kamil Logistik Express · {MODA_LABEL[d.mode]} · {tanggalWaktu(waktuSerah)}</div>
          </div>
          <QrDok kode={d.resiNo} />
        </div>
        <BarDok kode={d.resiNo} />

        <section className="sth-grid2" aria-label="Pengirim dan penerima">
          <div className="sth-kotak">
            <h2>Pengirim</h2>
            <p><b>{d.pengirim.nama}</b></p>
            <p>WhatsApp: {d.pengirim.telp ?? "-"}</p>
            <p>Cabang asal: {d.asal.nama} ({d.asal.kota})</p>
          </div>
          <div className="sth-kotak">
            <h2>Penerima</h2>
            <p><b>{d.penerima.nama}</b></p>
            <p>WhatsApp: {d.penerima.telp ?? "-"}</p>
            <p>Tujuan: {d.penerima.wilayah || d.tujuan.kota}</p>
          </div>
        </section>

        <table className="sth-tabel">
          <thead><tr><th>No</th><th>Nama / Deskripsi Barang</th><th className="r">Qty (Koli/Pcs)</th><th className="r">Berat (kg) / Volume</th><th className="r">Tarif</th><th className="r">Subtotal (Rp)</th></tr></thead>
          <tbody>
            {barang.map((b, i) => <tr key={`${i}-${b.nama}`}><td>{++no}</td><td>{b.nama}</td><td className="r">{b.qty}</td><td className="r">-</td><td className="r">-</td><td className="r">-</td></tr>)}
            {ongkos && <tr className="sth-biaya rinci-detail"><td>{++no}</td><td>Ongkos kirim ({d.asal.kota} → {d.tujuan.kota})</td><td className="r">{d.koli}</td>
              <td className="r">{ongkos.qty.toLocaleString("id-ID")} {ongkos.satuan === "KG" ? "kg" : ongkos.satuan === "UNIT" ? "unit" : "m³"}</td><td className="r">{rupiah(ongkos.tarif)}/{ongkos.satuan === "KG" ? "kg" : ongkos.satuan === "UNIT" ? "unit" : "m³"}</td><td className="r">{rupiah(ongkos.sub)}</td></tr>}
            {lain.map((b, i) => <tr key={i} className="sth-biaya rinci-detail"><td>{++no}</td><td>{b.ket}</td><td className="r">-</td><td className="r">-</td><td className="r">-</td><td className="r">{rupiah(b.jumlah)}</td></tr>)}
            
            {Math.abs(selisih) >= 1 && <tr className="sth-biaya rinci-detail"><td>{++no}</td><td>{selisih > 0 ? "Penyesuaian invoice" : "Potongan / diskon"}</td><td className="r">-</td><td className="r">-</td><td className="r">-</td><td className="r">{rupiah(selisih)}</td></tr>}
          </tbody>
          <tfoot>
            <tr className={`rinci-ppn${ppn > 0 ? " ada-ppn" : ""}`}><td colSpan={5} className="r">Subtotal sebelum PPN (DPP)</td><td className="r">{rupiah(total - ppn)}</td></tr>
            <tr className={`rinci-ppn${ppn > 0 ? " ada-ppn" : ""}`}><td colSpan={5} className="r">PPN 1,1%{ppn === 0 ? " (tidak dikenakan)" : ""}</td><td className="r">{rupiah(ppn)}</td></tr>
            <tr><td colSpan={5} className="r"><b>TOTAL TAGIHAN (Rp)</b> <span className="noprint"><Popover label="Rincian biaya" rata="kanan" pemicu={<span aria-hidden>ⓘ</span>}>{ongkos && <div className="pop-baris"><span>Ongkos kirim</span><b>{rupiah(ongkos.sub)}</b></div>}{lain.map((b, i) => <div key={i} className="pop-baris"><span>{b.ket}</span><b>{rupiah(b.jumlah)}</b></div>)}{ppn > 0 && <div className="pop-baris"><span>PPN 1,1%</span><b>{rupiah(ppn)}</b></div>}<div className="pop-baris"><span>Total</span><b>{rupiah(total)}</b></div></Popover></span></td><td className="r sth-total">{rupiah(total)}</td></tr>
          </tfoot>
        </table>
        {!ongkos && <p className="sth-catatan">Tagihan belum ditetapkan Kasir. Total memakai data yang ada di resi.</p>}

        {!lunas && <div className="noprint"><Callout nada="bad" judul="Belum lunas">Tagihan {rupiah(total)} belum tercatat dibayar. Catat pembayaran lewat tombol LUNAS di bar atas sebelum barang diserahkan.</Callout></div>}
        <section className="sth-bayar" aria-label="Status pembayaran">
          <div className="sth-lencana">
            <span className={`sth-badge ${lunas ? "ok" : "bad"}`}>[ ✓ ] {lunas ? "SUDAH DIBAYAR" : "BELUM DIBAYAR"}</span>
            <span className={`sth-badge metode ${cara === "TRANSFER" ? "tf" : cara === "COD" ? "cod" : cara === "TUNAI" ? "tunai" : ""}`}>{namaMetode}</span>
            {lunasTgl && lunas && <small>Dibayar {tgl(lunasTgl)}</small>}
          </div>
          <StempelBayar lunas={lunas} tanggal={lunas && lunasTgl ? tgl(lunasTgl) : null} metode={RINGKAS_METODE[cara]} />
        </section>

        <section className="sth-ttd" aria-label="Pengesahan">
          <div><span>Diserahkan Oleh<br />(Driver / Driver)</span><i /><small>Nama &amp; tanda tangan</small></div>
          <div><span>Kasir / Admin Gudang</span><i /><small>{d.kasir ?? me.name ?? ""}</small></div>
          <div><span>Diterima Oleh<br />(Penerima)</span><i /><small>{d.penerima.nama}</small></div>
        </section>
        <div className="sth-klausul"><Callout nada="info" judul="Kondisi barang">Penerima memeriksa jumlah dan kondisi barang saat diserahkan. Keberatan dicatat sebelum tanda tangan.</Callout></div>
        <p className="sth-foot">Barang telah diterima dalam kondisi baik dan lengkap.</p>
        <FootDok />
      </article>
      {s.status === "DELIVERED" && <FotoLembar id={id} action={unggahLembar} sudah={!!rl.data?.ada} tanggal={rl.data?.at ? tgl(rl.data.at) : null} />}
    </main>
  );
}
