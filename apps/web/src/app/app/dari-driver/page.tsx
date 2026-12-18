import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { tanggalWaktu } from "@/lib/brand";
import { batalCatatanDriver } from "../catat/actions";
import Daftar from "@/components/Daftar";
import TombolKonfirmasi from "@/components/ui/Konfirmasi";

export const metadata: Metadata = { title: "Kiriman Driver" };
type Item = { id: string; code: string; pengirim: string; hp: string | null; alamat: string | null; catatan: string | null; status: string; createdAt: string; driver: string | null; resiNo: string | null; foto: string; penerima: string | null; hpPenerima: string | null; alamatPenerima: string | null; ttd: string | null };

/** Antrean Kasir: data sekilas dari Driver (pengirim + foto). Tombol Proses membuka Resi Baru dengan data pengirim sudah terisi. */
export default async function DariDriver({ searchParams }: { searchParams: Promise<{ hal?: string }> }) {
  const sp = await searchParams;
  await requireRole(["MITRA_POS", "SUPER_ADMIN", "OWNER"]);
  const q = await staffRpc<{ counts: Record<string, number>; items: Item[] }>("driver_intake_list", { p_status: "BARU", p_photos: true });
  const items = q.data?.items ?? [];
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <h1>Kiriman driver{items.length > 0 && <span className="pill wait" style={{ marginLeft: 8 }}>{items.length} baru</span>}</h1>
      <p className="muted" style={{ marginTop: -6 }}>Data awal dari Driver saat jemput. Tekan Proses, lengkapi berat, ukuran, dan tarif, lalu cetak resi.</p>
      {q.error && <div className="err" role="alert">{q.error}</div>}
      <Daftar p={sp.hal} path="/app/dari-driver" satuan="kiriman" kelas="stack stagger" tanpaCari tanpaSaring items={items.map((c) => (
        <article key={c.id} className="card stack">
          <div style={{ display: "flex", gap: 10, justifyContent: "space-between", flexWrap: "wrap", alignItems: "start" }}>
            <div><b>{c.pengirim}</b>{c.hp && <> · <span className="mono">{c.hp}</span></>}<br /><small className="muted">{c.code} · {tanggalWaktu(c.createdAt)}{c.driver ? ` · driver ${c.driver}` : ""}</small></div>
            <span className="pill wait">PERLU DILENGKAPI</span>
          </div>
          {c.alamat && <small className="muted">Alamat jemput: {c.alamat}</small>}
          {(c.penerima || c.hpPenerima || c.alamatPenerima) && <small>Penerima: <b>{c.penerima ?? "-"}</b>{c.hpPenerima && <> · <span className="mono">{c.hpPenerima}</span></>}{c.alamatPenerima && <> · {c.alamatPenerima}</>}</small>}
          {c.catatan && <small>{c.catatan}</small>}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.foto} alt={`Foto barang dari ${c.pengirim}`} style={{ maxWidth: "100%", maxHeight: 220, objectFit: "cover", borderRadius: 10 }} loading="lazy" />
          {c.ttd && /* eslint-disable-next-line @next/next/no-img-element */ <img src={c.ttd} alt={`Tanda tangan ${c.pengirim}`} style={{ maxWidth: 220, background: "#fff", borderRadius: 10, padding: 4 }} loading="lazy" />}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link className="btn green" href={`/app/baru?drv=${c.id}`}>Proses / Lengkapi data</Link>
            <form action={batalCatatanDriver}><input type="hidden" name="id" value={c.id} /><TombolKonfirmasi bahaya className="btn ghost danger-outline" judul={`Batalkan kiriman ${c.pengirim}?`} pesan="Catatan dari driver ini dibatalkan dan keluar dari antrean." labelYa="Ya, batalkan" steps={["Membatalkan…"]}>Batalkan</TombolKonfirmasi></form>
          </div>
        </article>))} />
      {items.length === 0 && !q.error && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="box" size={28} /></span><b>Tidak ada kiriman dari driver</b></div>}
    </main>
  );
}
