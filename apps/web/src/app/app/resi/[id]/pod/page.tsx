import type { Metadata } from "next";
import { MODA_LABEL } from "@kamil/core";
import PrintButton from "@/components/PrintButton";
import BackLink from "@/components/BackLink";
import { barcodeSvg, qrSvg } from "@/lib/barcode";
import { tanggalWaktu, rupiah } from "@/lib/brand";
import { getMe, staffRpc } from "@/lib/supabase/server";
import { BATAS_GANTI_RUGI_TANPA_ASURANSI, ketentuanVer, LABEL_PACKING } from "@/lib/ketentuan";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Cetak POD" };
export const dynamic = "force-dynamic";

type Doc = {
  id: string; resiNo: string; dibuat: string; status: string; mode: "LAUT" | "DARAT" | "UDARA";
  asal: { kode: string; nama: string; kota: string }; tujuan: { kode: string; nama: string; kota: string };
  pengirim: { nama: string; telp: string | null }; penerima: { nama: string; telp: string | null; alamat: string | null; wilayah: string | null };
  koli: number; isi: string | null; nilai: number | null; kemasan: string | null; rapuh: boolean | null;
  rincian: { nama: string; qty: number }[]; biayaLain: { ket: string; jumlah: number }[];
  pilihan: { packingKayu: string | null; asuransi: boolean | null; ketentuanVer: number | null; ketentuanSetuju: boolean | null; ketentuanAt: string | null };
  jadwal: { kapal: string | null; voyage: string | null; berangkat: string | null; tiba: string | null; muat: string | null; bongkar: string | null; manifest: string | null } | null;
  kasir: string | null;
};

const Kotak = ({ on }: { on: boolean }) => <span className="podkotak" aria-hidden="true">{on ? "☒" : "☐"}</span>;

export default async function PodCetak({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = (await getMe()).data;
  if (!me || !["MITRA_POS", "SUPER_ADMIN"].includes(me.role as string)) redirect(`/app/resi/${id}?e=${encodeURIComponent("POD dicetak oleh Kasir cabang asal.")}`);
  const r = await staffRpc<Doc>("pod_dokumen", { p_id: id });
  if (r.error || !r.data) return <main className="wrap section stack"><BackLink href={`/app/resi/${id}`} ke="detail resi" /><div className="err">{r.error ?? "Resi tidak ditemukan."}</div></main>;
  const d = r.data, p = d.pilihan, k = ketentuanVer(p.ketentuanVer);
  const lengkap = !!p.packingKayu && p.asuransi != null && !!p.ketentuanSetuju;
  return (
    <main className="wrap section stack">
      <BackLink href={`/app/resi/${id}`} ke="detail resi" />
      {!lengkap && <div className="err" role="alert">Pilihan packing kayu dan asuransi belum tercatat di resi ini. Lengkapi dulu di halaman detail resi, supaya POD memuat pilihan pelanggan.</div>}
      <div className="noprint resiact"><PrintButton label="Cetak POD" /></div>
      <article className="docprint podcetak">
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "start" }}>
          <div>
            <h1>PROOF OF DELIVERY · SURAT SERAH TERIMA BARANG</h1>
            <b style={{ fontFamily: "ui-monospace, Menlo, monospace", wordBreak: "break-all" }}>{d.resiNo}</b>
            <div style={{ marginTop: 4, fontSize: 13 }}>Kamil Logistik Express · {MODA_LABEL[d.mode]} · dibuat {tanggalWaktu(d.dibuat)}</div>
          </div>
          <div style={{ width: 84 }} dangerouslySetInnerHTML={{ __html: qrSvg(d.resiNo) }} />
        </div>
        <div style={{ margin: "6px 0" }} dangerouslySetInnerHTML={{ __html: barcodeSvg(d.resiNo).replace("<svg ", '<svg style="width:100%;height:40px" preserveAspectRatio="none" ') }} />

        <table><tbody>
          <tr><th>Asal</th><td>{d.asal.nama} ({d.asal.kota})</td><th>Tujuan</th><td>{d.tujuan.nama} ({d.tujuan.kota})</td></tr>
          <tr><th>Pengirim</th><td>{d.pengirim.nama}{d.pengirim.telp ? ` · ${d.pengirim.telp}` : ""}</td><th>Penerima</th><td>{d.penerima.nama}{d.penerima.telp ? ` · ${d.penerima.telp}` : ""}</td></tr>
          <tr><th>Alamat tujuan</th><td colSpan={3}>{[d.penerima.alamat, d.penerima.wilayah].filter(Boolean).join(", ") || "-"}</td></tr>
          <tr><th>Isi barang</th><td>{d.isi ?? "-"}{d.rapuh ? " (RAPUH)" : ""}</td><th>Jumlah koli</th><td>{d.koli}</td></tr>
          <tr><th>Kemasan</th><td>{d.kemasan || "-"}</td><th>Nilai barang</th><td>{d.nilai != null ? rupiah(d.nilai) : "Tidak dideklarasikan"}</td></tr>
          {d.rincian.length > 0 && <tr><th>Rincian</th><td colSpan={3}>{d.rincian.map((x) => `${x.nama} ×${x.qty}`).join(", ")}</td></tr>}
          {d.biayaLain.length > 0 && <tr><th>Biaya lain-lain</th><td colSpan={3}>{d.biayaLain.map((b) => `${b.ket} ${rupiah(b.jumlah)}`).join(" · ")}</td></tr>}
          {d.jadwal && <tr><th>Kapal / voyage</th><td>{d.jadwal.kapal ?? "-"}{d.jadwal.voyage ? ` · ${d.jadwal.voyage}` : ""}</td><th>Berangkat → tiba (estimasi)</th><td>{d.jadwal.berangkat ? tanggalWaktu(d.jadwal.berangkat) : "-"} → {d.jadwal.tiba ? tanggalWaktu(d.jadwal.tiba) : "-"}</td></tr>}
        </tbody></table>

        <h2 className="podh">Pilihan layanan yang disepakati pengirim</h2>
        <table><tbody>
          <tr><th>Packing kayu</th><td>
            <Kotak on={p.packingKayu === "YA"} /> Pakai packing kayu &nbsp; <Kotak on={p.packingKayu === "TOLAK"} /> Ditawarkan, <b>ditolak pelanggan</b> &nbsp; <Kotak on={p.packingKayu === "TIDAK_PERLU"} /> Tidak diperlukan
            {p.packingKayu && <div className="podcatat">Tercatat: {LABEL_PACKING[p.packingKayu]}</div>}
          </td></tr>
          <tr><th>Asuransi</th><td>
            <Kotak on={p.asuransi === true} /> Pakai asuransi &nbsp; <Kotak on={p.asuransi === false} /> Ditawarkan, <b>ditolak pelanggan</b>
            {p.asuransi === false && <div className="podcatat">Tanpa asuransi: penggantian {BATAS_GANTI_RUGI_TANPA_ASURANSI ?? "mengikuti kebijakan perusahaan yang berlaku"}, bukan sebesar nilai barang.</div>}
            {p.asuransi === true && <div className="podcatat">Penggantian berdasarkan nilai barang yang dideklarasikan di atas dan syarat polis.</div>}
          </td></tr>
        </tbody></table>

        <h2 className="podh">{k.judul}</h2>
        <ol className="podklausul">
          {k.klausul.map((c) => <li key={c.k}><b>{c.k}.</b> {c.t}</li>)}
        </ol>

        <h2 className="podh">Kondisi barang saat diterima</h2>
        <p style={{ margin: "4px 0" }}><Kotak on={false} /> Baik dan lengkap &nbsp;&nbsp; <Kotak on={false} /> Ada catatan: ______________________________________________</p>
        <div className="podttd">
          <div><span>Pengirim</span><i /><small>{d.pengirim.nama}</small></div>
          <div><span>Driver / kurir</span><i /><small>Nama &amp; tanda tangan</small></div>
          <div><span>Penerima</span><i /><small>{d.penerima.nama}<br />Tanggal: ____ / ____ / ________</small></div>
        </div>
        <p className="podfoot">Dicetak oleh {d.kasir ?? me.name ?? "Kasir"} · ketentuan versi {p.ketentuanVer ?? "-"}{p.ketentuanAt ? ` disetujui ${tanggalWaktu(p.ketentuanAt)}` : ""} · Simpan lembar bertanda tangan sebagai arsip.</p>
      </article>
    </main>
  );
}
