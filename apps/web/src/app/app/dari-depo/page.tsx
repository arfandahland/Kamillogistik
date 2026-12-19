import type { Metadata } from "next";
import Icon from "@/components/Icon";
import Daftar from "@/components/Daftar";
import BackLink from "@/components/BackLink";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import CatatanDepoKartu, { type Catatan } from "@/components/CatatanDepoKartu";

export const metadata: Metadata = { title: "Barang dari Depo dan Sales" };

/** Antrean Kasir: catatan barang yang dicatat Admin depo (Kondisi C). Kasir mengambil, membuat resi, lalu menghubungkannya. */
export default async function DariDepo({ searchParams }: { searchParams: Promise<{ hal?: string }> }) {
  const sp = await searchParams;
  const me = await requireRole(["MITRA_POS", "SUPER_ADMIN", "OWNER"]);
  const q = await staffRpc<{ counts: Record<string, number>; items: Catatan[] }>("depo_intake_list");
  const baru = q.data?.counts?.BARU ?? 0;
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <h1>Barang dari depo dan Sales{baru > 0 && <span className="pill wait" style={{ marginLeft: 8 }}>{baru} baru</span>}</h1>
      <p className="muted" style={{ marginTop: -6 }}>Data awal dari Admin depo (barang langsung ke depo) dan dari Sales (pesanan pelanggan lengkap dengan nama, alamat, HP, dan jumlah koli). Jumlah koli menentukan berapa label resi yang Anda buat. Ambil catatannya, buat resi dan tentukan harganya, lalu hubungkan resinya.</p>
      {q.error && <div className="err" role="alert">{q.error}</div>}
      <Daftar p={sp.hal} path="/app/dari-depo" satuan="catatan" kelas="stagger fstack" items={(q.data?.items ?? []).map((c) => <CatatanDepoKartu key={c.id} c={c} peran={me.role} />)} />
      {(q.data?.items ?? []).length === 0 && !q.error && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="box" size={28} /></span><b>Tidak ada kiriman dari depo</b></div>}
    </main>
  );
}
