import type { Metadata } from "next";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import TugasKartu, { type Tugas } from "@/components/TugasKartu";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Tugas Jemput" };

export default async function TugasKurir() {
  await requireRole(["DRIVER"]);
  const q = await staffRpc<Tugas[]>("staff_my_pickups");
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <h1>Tugas jemput saya</h1>
      <p className="muted" style={{ marginTop: -6 }}>Jemputan yang diberikan Kasir atau Dispatcher, berurutan menurut tanggal. Setelah barang diambil, ketuk Sudah dijemput. Bila gagal, tulis alasannya agar jemputan kembali ke antrean.</p>
      {q.error && <div className="err" role="alert">{q.error}</div>}
      <div className="stagger fstack">
        {(q.data ?? []).map((t) => <TugasKartu key={t.id} t={t} />)}
        {(q.data ?? []).length === 0 && !q.error && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="truck" size={28} /></span><b>Belum ada tugas jemput</b><p className="muted" style={{ margin: "4px 0 0" }}>Tugas baru muncul di sini begitu ditugaskan.</p></div>}
      </div>
    </main>
  );
}
