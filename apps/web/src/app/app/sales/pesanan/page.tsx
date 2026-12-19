import type { Metadata } from "next";
import BackLink from "@/components/BackLink";
import Daftar from "@/components/Daftar";
import SubmitButton from "@/components/SubmitButton";
import CatatanDepoKartu, { type Catatan } from "@/components/CatatanDepoKartu";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { kirimPesananSales } from "./actions";

export const metadata: Metadata = { title: "Pesanan ke Kasir" };
export const dynamic = "force-dynamic";

/** Sales memasukkan data pelanggan yang lengkap; Kasir cabang langsung menerimanya di antrean dan membuat resinya. */
export default async function PesananSales({ searchParams }: { searchParams: Promise<{ ok?: string; e?: string; hal?: string }> }) {
  const me = await requireRole(["CS_SALES"]);
  const sp = await searchParams;
  const q = await staffRpc<{ items: Catatan[] }>("depo_intake_list");
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <header className="pghead"><div><h1>Pesanan ke Kasir</h1><p className="muted">Isi data pelanggan dengan lengkap. Semua kolom bertanda * wajib. Pesanan langsung muncul di antrean Kasir cabang Anda, jumlah koli menentukan berapa label resi yang dibuat.</p></div></header>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}{(sp.e || q.error) && <div className="err" role="alert">{sp.e ?? q.error}</div>}
      <form action={kirimPesananSales} className="card stack">
        <h2 className="cardh">Pengirim</h2>
        <div className="rbf"><label className="f" htmlFor="sp-n">Nama pengirim *</label><input id="sp-n" name="pengirim" required minLength={2} autoComplete="off" /></div>
        <div className="rbf"><label className="f" htmlFor="sp-h">Nomor HP/WhatsApp pengirim *</label><input id="sp-h" name="hpPengirim" required inputMode="tel" autoComplete="off" placeholder="0812 3456 7890" /></div>
        <div className="rbf"><label className="f" htmlFor="sp-a">Alamat pengirim *</label><input id="sp-a" name="alamatPengirim" required minLength={5} maxLength={300} autoComplete="off" /></div>
        <h2 className="cardh">Penerima</h2>
        <div className="rbf"><label className="f" htmlFor="sp-pn">Nama penerima *</label><input id="sp-pn" name="penerima" required minLength={2} autoComplete="off" /></div>
        <div className="rbf"><label className="f" htmlFor="sp-ph">Nomor HP/WhatsApp penerima *</label><input id="sp-ph" name="hpPenerima" required inputMode="tel" autoComplete="off" /></div>
        <div className="rbf"><label className="f" htmlFor="sp-pa">Alamat penerima *</label><input id="sp-pa" name="alamatPenerima" required minLength={5} maxLength={300} autoComplete="off" /></div>
        <div className="rbf"><label className="f" htmlFor="sp-t">Kota tujuan *</label><input id="sp-t" name="tujuan" required minLength={2} maxLength={160} autoComplete="off" placeholder="Contoh: Makassar" /></div>
        <h2 className="cardh">Barang</h2>
        <div className="rbf"><label className="f" htmlFor="sp-b">Isi barang *</label><input id="sp-b" name="barang" required minLength={3} maxLength={300} autoComplete="off" /></div>
        <div className="rbrow">
          <div className="rbf"><label className="f" htmlFor="sp-q">Jumlah koli *</label><input id="sp-q" name="qty" required inputMode="numeric" pattern="[0-9]*" autoComplete="off" /></div>
          <div className="rbf"><label className="f" htmlFor="sp-w">Perkiraan berat (kg, boleh kosong)</label><input id="sp-w" name="berat" inputMode="decimal" autoComplete="off" /></div>
        </div>
        <div className="rbf"><label className="f" htmlFor="sp-c">Catatan untuk Kasir (boleh kosong)</label><input id="sp-c" name="catatan" maxLength={500} autoComplete="off" /></div>
        <SubmitButton steps={["Memeriksa data…", "Mengirim ke Kasir…"]}>Kirim ke Kasir</SubmitButton>
      </form>
      <h2>Pesanan saya</h2>
      <Daftar p={sp.hal} path="/app/sales/pesanan" satuan="pesanan" kelas="stagger fstack" items={(q.data?.items ?? []).map((c) => <CatatanDepoKartu key={c.id} c={c} peran={me.role} />)} />
      {(q.data?.items ?? []).length === 0 && !q.error && <p className="muted">Belum ada pesanan.</p>}
    </main>
  );
}
