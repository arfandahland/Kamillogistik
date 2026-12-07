import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import StatRow from "@/components/StatRow";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import type { OwnerInsight } from "@/components/PeranDashboard";

export const metadata: Metadata = { title: "Perlu Keputusan Hari Ini" };

type Butir = { n: number; judul: string; ket: string; href: string; ikon: string };

/** Satu layar untuk Pemilik: hal yang menunggu keputusan atau tindak lanjut, dari data yang sama dengan pantauan. Hanya menampilkan yang angkanya lebih dari nol. */
export default async function Keputusan() {
  await requireRole(["SUPER_ADMIN", "OWNER"]);
  const [ins, kn] = await Promise.all([staffRpc<OwnerInsight>("owner_insights"), staffRpc<number>("issue_count")]);
  const p = ins.data?.peringatan;
  const butir: Butir[] = p ? [
    { n: p.piutangLewat, judul: "Piutang lewat tempo", ket: "Tagihan yang sudah lewat jatuh tempo dan belum lunas.", href: "/app/keuangan", ikon: "cash" },
    { n: p.tagihanLewat, judul: "Tagihan lewat batas", ket: "Invoice yang perlu ditagih ulang.", href: "/app/tagihan", ikon: "file" },
    { n: Number(kn.data ?? 0), judul: "Kendala pengiriman terbuka", ket: "Salah sortir, rusak, gagal kirim, retur, atau barang ditahan.", href: "/app/kendala", ikon: "alert" },
    { n: p.klaimTerbuka, judul: "Klaim menunggu keputusan", ket: "Klaim ganti rugi yang belum disetujui, ditolak, atau dibayar Finance.", href: "/app/klaim", ikon: "shield" },
    { n: p.mengendap, judul: "Resi mengendap", ket: "Resi yang lama tidak berpindah tahap.", href: "/app/terlambat", ikon: "clock" },
    { n: p.serahMacet, judul: "Serah terima macet", ket: "Serah terima yang menunggu konfirmasi terlalu lama.", href: "/app/serah", ikon: "swap" },
    { n: p.selisih, judul: "Selisih muatan", ket: "Barang kurang atau tidak sesuai saat bongkar.", href: "/app/manifest", ikon: "layers" },
    { n: p.jemputBaru, judul: "Pesanan jemput belum diproses", ket: "Pesanan dari situs yang belum dihubungi atau ditugaskan.", href: "/app/jemput", ikon: "truck" },
    { n: p.lamaranBaru, judul: "Lamaran kerja baru", ket: "Pelamar yang belum dihubungi HRD.", href: "/app/lamaran", ikon: "users" },
    { n: p.calonMitra, judul: "Calon mitra baru", ket: "Pendaftar mitra yang belum dihubungi.", href: "/app/calon-mitra", ikon: "store" },
  ].filter((b) => b.n > 0) : [];
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <h1>Perlu keputusan hari ini</h1>
      <p className="muted" style={{ marginTop: -6 }}>Ringkasan hal yang menunggu perhatian Anda. Ketuk satu baris untuk membuka halamannya.</p>
      {(ins.error) && <div className="err" role="alert">{ins.error}</div>}
      <StatRow items={[{ ikon: "alert", n: butir.length, label: "Jenis masalah terbuka", warm: butir.length > 0 }, { ikon: "check", n: butir.reduce((a, b) => a + b.n, 0), label: "Total butir" }]} />
      <div className="stagger fstack">
        {butir.map((b) => (
          <Link key={b.href + b.judul} href={b.href} className="card rowlink" style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <span className="hi warm"><Icon name={b.ikon} size={20} /></span>
            <span style={{ flex: 1 }}><b>{b.judul}</b><br /><small className="muted">{b.ket}</small></span>
            <span className="pill wait">{b.n}</span>
          </Link>))}
        {butir.length === 0 && !ins.error && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="check" size={28} /></span><b>Tidak ada yang menunggu</b><p className="muted" style={{ margin: "4px 0 0" }}>Semua beres untuk saat ini.</p></div>}
      </div>
    </main>
  );
}
