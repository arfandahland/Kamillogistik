import GelombangField from "@/components/GelombangField";
import FotoDokumen from "@/components/FotoDokumen";
import BypassOffline from "@/components/BypassOffline";
import Daftar from "@/components/Daftar";
import type { Metadata } from "next";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import SubmitButton from "@/components/SubmitButton";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { catatBarangLangsung } from "../actions";
import CatatanDepoKartu, { type Catatan } from "@/components/CatatanDepoKartu";

export const metadata: Metadata = { title: "Barang Langsung ke Depo" };

/** Kondisi C (bypass): barang datang langsung ke depo. Admin depo hanya mencatat data awal; Kasir yang membuat resi dan harga. */
export default async function DepoLangsung({ searchParams }: { searchParams: Promise<{ ok?: string; e?: string; hal?: string }> }) {
  const me = await requireRole(["DEPO", "SUPER_ADMIN", "OWNER"]); const sp = await searchParams;
  const q = await staffRpc<{ counts: Record<string, number>; items: Catatan[] }>("depo_intake_list");
  const bisaCatat = me.role === "DEPO";
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <h1>Barang langsung ke depo</h1>
      <p className="muted" style={{ marginTop: -6 }}>Catat data awal barang yang diantar langsung. Catatan otomatis diteruskan ke Kasir untuk dibuatkan resi. Anda tidak membuat resi atau menentukan harga.</p>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}{(sp.e || q.error) && <div className="err" role="alert">{sp.e ?? q.error}</div>}
      {bisaCatat && (
        <details className="card admnew" open={!!sp.e || (q.data?.items ?? []).length === 0}>
          <summary><Icon name="plus" size={20} /> Catat barang yang datang</summary>
          <form action={catatBarangLangsung} className="stack">
            <BypassOffline />
            <div className="rbrow"><div className="rbf"><label className="f" htmlFor="d-pengirim">Nama pengirim</label><input id="d-pengirim" name="pengirim" required minLength={2} maxLength={80} autoComplete="off" /></div>
              <div className="rbf"><label className="f" htmlFor="d-hp">WhatsApp pengirim</label><input id="d-hp" name="hpPengirim" inputMode="tel" autoComplete="off" /></div></div>
            <div className="rbrow"><div className="rbf"><label className="f" htmlFor="d-penerima">Nama penerima</label><input id="d-penerima" name="penerima" maxLength={80} autoComplete="off" /></div>
              <div className="rbf"><label className="f" htmlFor="d-hpp">WhatsApp penerima</label><input id="d-hpp" name="hpPenerima" inputMode="tel" autoComplete="off" /></div></div>
            <div className="rbf"><label className="f" htmlFor="d-tujuan">Kota tujuan</label><input id="d-tujuan" name="tujuan" maxLength={120} autoComplete="off" /></div>
            <div className="rbf"><label className="f" htmlFor="d-barang">Barang</label><input id="d-barang" name="barang" required minLength={3} maxLength={300} autoComplete="off" placeholder="Contoh: 3 kardus sparepart motor" /></div>
            <div className="rbrow"><div className="rbf"><label className="f" htmlFor="d-qty">Jumlah koli</label><input id="d-qty" name="qty" type="number" inputMode="numeric" min={1} max={100000} defaultValue="1" required /></div>
              <div className="rbf"><label className="f" htmlFor="d-berat">Perkiraan berat kg</label><input id="d-berat" name="berat" inputMode="decimal" autoComplete="off" /></div></div>
            <GelombangField />
            <div className="rbrow"><div className="rbf"><label className="f" htmlFor="d-vol">Volume m³ (untuk Kasir)</label><input id="d-vol" name="volume" inputMode="decimal" autoComplete="off" /></div>
              <div className="rbf"><label className="f" htmlFor="d-bk">Berat kontainer kg (untuk Kasir)</label><input id="d-bk" name="beratKontainer" inputMode="decimal" autoComplete="off" /></div></div>
            <div className="rbf"><label className="f" htmlFor="d-kontainer">Nomor kontainer atau nama curah</label><input id="d-kontainer" name="kontainer" required minLength={2} maxLength={60} autoComplete="off" /></div>
            <div className="rbrow"><div className="rbf"><label className="f" htmlFor="d-pt">Kode atau nama PT pengirim</label><input id="d-pt" name="kodePt" maxLength={60} autoComplete="off" placeholder="Contoh: CBN (wajib untuk PIC Kontainer)" /></div>
              <div className="rbf"><label className="kchip" style={{ alignSelf: "end" }}><input type="checkbox" name="berbahaya" value="true" /> Barang berbahaya</label></div></div>
            <FotoDokumen bolehUnggah wajib label="Foto fisik barang di kontainer atau curah" />
            <div className="rbf"><label className="f" htmlFor="d-cat">Catatan</label><input id="d-cat" name="catatan" maxLength={300} autoComplete="off" /></div>
            <SubmitButton className="btn green" steps={["Memeriksa data…", "Meneruskan ke Kasir…"]}>Simpan dan teruskan ke Kasir</SubmitButton>
          </form>
        </details>)}
      <div className="stagger fstack">
        {(q.data?.items ?? []).length > 0 && <Daftar p={sp.hal} path="/app/depo/langsung" satuan="catatan" kelas="stagger fstack" ukuran={8} items={(q.data?.items ?? []).map((c) => <CatatanDepoKartu key={c.id} c={c} peran={me.role} />)} />}
        {(q.data?.items ?? []).length === 0 && !q.error && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="box" size={28} /></span><b>Belum ada catatan</b></div>}
      </div>
    </main>
  );
}
